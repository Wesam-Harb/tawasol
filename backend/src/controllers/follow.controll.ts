import { Request, Response, NextFunction } from "express";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import Follow from "../models/follow.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import { asyncHandler } from "../utils/asyncHandeler.js";
import { cache } from "../utils/cache.js";

export const followUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const targetUserId = req.params.id;
  const currentUser = req.user as { id: string };

  if (currentUser.id === targetUserId) {
    return next(
      AppError.createError(400, "You cannot follow yourself", "fail"),
    );
  }

  if (!mongoose.Types.ObjectId.isValid(targetUserId as string)) {
    return next(AppError.createError(400, "Invalid User ID format", "fail"));
  }
  const alreadyFollowed = await Follow.exists({
    follower: currentUser.id,
    following: targetUserId,
  });

  if (alreadyFollowed) {
    return res.status(200).json({
      status: "success",
      message: "Already following this user",
    });
  }
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await Follow.create(
      [{ follower: currentUser.id, following: targetUserId as string }],
      { session },
    );

    await User.findByIdAndUpdate(
      currentUser.id,
      { $inc: { followingCount: 1 } },
      { session },
    );
    await User.findByIdAndUpdate(
      targetUserId as string,
      { $inc: { followersCount: 1 } },
      { session },
    );

    await Notification.create(
      [
        {
          from: currentUser.id,
          to: targetUserId as string,
          type: "follow",
        },
      ],
      { session },
    );

    await session.commitTransaction();
    cache.del(`user:profile:${targetUserId}`);
    cache.del(`user:profile:${currentUser.id}`);

    return res.status(200).json({
      status: "success",
      message: "Successfully followed the user",
    });
  } catch (error) {
    await session.abortTransaction();
    return next(AppError.createError(500, "Failed to follow user", "error"));
  } finally {
    session.endSession();
  }
};

export const unfollowUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const targetUserId = req.params.id;
  const currentUser = req.user as { id: string };

  if (currentUser.id === targetUserId) {
    return next(
      AppError.createError(400, "You cannot unfollow yourself", "fail"),
    );
  }

  if (!mongoose.Types.ObjectId.isValid(targetUserId as string)) {
    return next(AppError.createError(400, "Invalid User ID format", "fail"));
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await Follow.deleteOne(
      { follower: currentUser.id, following: targetUserId as string },
      { session },
    );

    await User.findByIdAndUpdate(
      currentUser.id,
      { $inc: { followingCount: -1 } },
      { session },
    );
    await User.findByIdAndUpdate(
      targetUserId as string,
      { $inc: { followersCount: -1 } },
      { session },
    );

    await session.commitTransaction();

    cache.del(`user:profile:${targetUserId}`);
    cache.del(`user:profile:${currentUser.id}`);

    return res.status(200).json({
      status: "success",
      message: "Successfully unfollowed the user",
    });
  } catch (error) {
    await session.abortTransaction();
    return next(AppError.createError(500, "Failed to unfollow user", "error"));
  } finally {
    session.endSession();
  }
};

export const getMyFollowers = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const currentUserId = (req.user as { id: string }).id;

    // 1. Find all Follow docs where currentUser is being followed
    const followDocs = await Follow.find({ following: currentUserId })
      .sort({ createdAt: -1 })
      .populate("follower", "fullName username image")
      .lean();

    const followerUsers = followDocs
      .map((doc: any) => doc.follower)
      .filter(Boolean);

    // 2. Check which of these followers the current user follows back
    const followerIds = followerUsers.map((u: any) => u._id);
    const followingBackDocs = await Follow.find({
      follower: currentUserId,
      following: { $in: followerIds },
    })
      .select("following")
      .lean();

    const followingBackSet = new Set(
      followingBackDocs.map((doc: any) => doc.following.toString()),
    );

    const formattedFollowers = followerUsers.map((user: any) => ({
      ...user,
      isFollowed: followingBackSet.has(user._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedFollowers.length,
      data: {
        users: formattedFollowers,
      },
    });
  },
);

export const getMyFollowing = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const currentUserId = (req.user as { id: string }).id;

    // Find all Follow docs where currentUser is the follower
    const followDocs = await Follow.find({ follower: currentUserId })
      .sort({ createdAt: -1 })
      .populate("following", "fullName username image ")
      .lean();

    const formattedFollowing = followDocs
      .map((doc: any) => doc.following)
      .filter(Boolean)
      .map((user: any) => ({
        ...user,
        isFollowed: true,
      }));

    res.status(200).json({
      status: "success",
      results: formattedFollowing.length,
      data: {
        users: formattedFollowing,
      },
    });
  },
);
