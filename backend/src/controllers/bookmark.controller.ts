import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandeler.js";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import Post from "../models/post.model.js";
import Bookmark from "../models/bookmark.model.js";

export const bookmarkPost = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id as string;
    const currentUser = req.user as { id: string };

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return next(AppError.createError(400, "Invalid Post ID format", "fail"));
    }

    const post = await Post.findById(postId);
    if (!post) {
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    const bookmark = await Bookmark.findOne({
      user: currentUser.id,
      post: postId,
    });
    if (bookmark) {
      return next(AppError.createError(400, "Post already bookmarked", "fail"));
    }

    await Bookmark.create({ user: currentUser.id, post: postId });
    res.status(201).json({
      status: "success",
      message: "Post bookmarked successfully",
    });
  },
);

export const unbookmarkPost = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id as string;
    const currentUser = req.user as { id: string };

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return next(AppError.createError(400, "Invalid Post ID format", "fail"));
    }

    const post = await Post.findById(postId);
    if (!post) {
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    await Bookmark.deleteOne({ user: currentUser.id, post: postId });
    res.status(201).json({
      status: "success",
      message: "Post bookmarked successfully",
    });
  },
);
