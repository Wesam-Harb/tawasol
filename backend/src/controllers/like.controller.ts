import { Request, Response, NextFunction } from "express";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import Like from "../models/likes.model.js";
import Post from "../models/post.model.js";
import Notification from "../models/notification.model.js";

export const likePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const targetPostId = req.params.id;
  const user = req.user as { id: string };

  if (!mongoose.Types.ObjectId.isValid(targetPostId as string)) {
    return next(AppError.createError(400, "Invalid Post ID format", "fail"));
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await Like.create([{ user: user.id, post: targetPostId as string }], {
      session,
    });

    const post = await Post.findByIdAndUpdate(
      targetPostId as string,
      { $inc: { likesCount: 1 } },
      { session, new: true },
    );

    if (!post) {
      await session.abortTransaction();
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    if (post.user?.toString() !== user.id)
      await Notification.create(
        [
          {
            from: user.id,
            to: post.user.toString(),
            post: targetPostId as string,
            type: "like",
          },
        ],
        { session },
      );

    await session.commitTransaction();

    return res.status(200).json({
      status: "success",
      message: "Successfully liked the post",
    });
  } catch (error) {
    await session.abortTransaction();
    return next(AppError.createError(500, "Failed to like the post", "error"));
  } finally {
    session.endSession();
  }
};

export const unlikePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const targetPostId = req.params.id;
  const user = req.user as { id: string };

  if (!mongoose.Types.ObjectId.isValid(targetPostId as string)) {
    return next(AppError.createError(400, "Invalid Post ID format", "fail"));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Remove the like record
    await Like.deleteOne({ user: user.id, post: targetPostId }, { session });

    // 2. Decrement post likes counter
    const post = await Post.findByIdAndUpdate(
      targetPostId,
      { $inc: { likesCount: -1 } },
      { session, new: true },
    );

    if (!post) {
      await session.abortTransaction();
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    // 3. Delete notification inside the transaction session
    // Querying by (from, post, type) is unique and avoids relying on post.user resolution
    await Notification.findOneAndDelete(
      {
        from: user.id,
        post: targetPostId,
        type: "like",
      },
      { session },
    );

    await session.commitTransaction();

    return res.status(200).json({
      status: "success",
      message: "Successfully unliked the post",
    });
  } catch (error) {
    await session.abortTransaction();
    return next(
      AppError.createError(500, "Failed to unlike the post", "error"),
    );
  } finally {
    session.endSession();
  }
};
