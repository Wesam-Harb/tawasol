import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandeler.js";
import Comment from "../models/comment.model.js";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import Notification from "../models/notification.model.js";
import Post from "../models/post.model.js";

type UserPayload = {
  id: string;
};

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { content, postId } = req.body;
  const currentUser = req.user as UserPayload;

  if (!mongoose.Types.ObjectId.isValid(postId as string)) {
    return next(AppError.createError(400, "Invalid Post ID format", "fail"));
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const comment = await Comment.create({
      user: currentUser.id,
      post: postId,
      content,
    });

    const post = await Post.findByIdAndUpdate(postId, {
      $inc: { commentsCount: 1 },
    });

    if (post?.user?.toString() !== currentUser.id)
      await Notification.create(
        [
          {
            from: currentUser.id,
            to: post?.user?.toString() as string,
            post: postId as string,
            type: "comment",
            comment: content as string,
          },
        ],
        { session },
      );

    await session.commitTransaction();

    res.status(201).json({
      status: "success",
      data: { comment },
    });
  } catch (error) {
    await session.abortTransaction();

    return next(
      AppError.createError(
        500,
        `Failed to create comment : ${error as Error}`,
        "error",
      ),
    );
  } finally {
    await session.endSession();
  }
};

export const deleteComment = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const commentId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(commentId as string)) {
    return next(AppError.createError(400, "Invalid Comment ID format", "fail"));
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const comment = await Comment.findByIdAndDelete(commentId);

    if (!comment) {
      return next(AppError.createError(404, "Comment not found", "fail"));
    }

    await Post.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -1 },
    });

    await Notification.deleteOne(
      {
        from: comment.user,
        to: comment.post,
        type: "comment",
      },
      { session },
    );

    res.status(200).json({
      status: "success",
      message: "Comment deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    return next(AppError.createError(500, "Failed to delete comment", "error"));
  } finally {
    await session.endSession();
  }
};

export const editComment = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const commentId = req.params.id;
    const { content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(commentId as string)) {
      return next(
        AppError.createError(400, "Invalid Comment ID format", "fail"),
      );
    }

    const comment = await Comment.findByIdAndUpdate(
      commentId,
      { content },
      { new: true },
    );

    if (!comment) {
      return next(AppError.createError(404, "Comment not found", "fail"));
    }

    res.status(200).json({
      status: "success",
      data: { comment },
    });
  },
);

export const getCommentsByPostId = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit as string, 10) || 15),
    );
    const skip = (page - 1) * limit;

    if (!mongoose.Types.ObjectId.isValid(postId as string)) {
      return next(AppError.createError(400, "Invalid Post ID format", "fail"));
    }

    const [comments, totalComments] = await Promise.all([
      Comment.find({ post: postId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "username image")
        .lean(),
      Comment.countDocuments({ post: postId }),
    ]);

    const totalPages = Math.ceil(totalComments / limit);

    res.status(200).json({
      status: "success",
      results: comments.length,
      data: { comments },
      pagination: {
        page,
        limit,
        total: totalComments,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  },
);
