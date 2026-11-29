// src/controllers/post.controller.ts
import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandeler.js";
import Post from "../models/post.model.js";
import { uploadBufferToCloudinary } from "../utils/uploadToCloudinary.js";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import { cache } from "../utils/cache.js";

import Comment from "../models/comment.model.js";
import Follow from "../models/follow.model.js";
import Bookmark from "../models/bookmark.model.js";

import { getOrSetCache } from "../utils/cache.js";
import Like from "../models/likes.model.js";

type UserPayload = {
  id: string;
};

export const createPost = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { content } = req.body;
    const userId = (req.user as { id: string }).id;

    // Extract hashtags: removes # and lowers case
    const hashtags = (content.match(/#[a-z0-9_]+/gi) || []).map((tag: string) =>
      tag.slice(1).toLowerCase(),
    );

    let imageUrl = "";
    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(
        req.file.buffer,
        "pulse/posts",
      );
      imageUrl = uploadResult.secure_url;
    }

    const post = await Post.create({
      user: userId,
      content,
      hashtags,
      image: imageUrl,
    });

    // Invalidate explore feed cache so the new post appears promptly
    cache.del("feed:explore");

    res.status(201).json({
      status: "success",
      data: { post },
    });
  },
);

export const editPost = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id;
    const userId = (req.user as { id: string }).id;
    const { content, removeImage } = req.body;

    const post = await Post.findById(postId);
    if (!post) {
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    if (post.user.toString() !== userId) {
      return next(
        AppError.createError(403, "Not authorized to edit this post", "fail"),
      );
    }

    if (content !== undefined) {
      post.content = content.trim();
    }

    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(
        req.file.buffer,
        "pulse/posts",
      );
      post.image = uploadResult.secure_url;
    } else if (removeImage === true || removeImage === "true") {
      post.image = "";
    }

    if (!post.content && !post.image) {
      return next(AppError.createError(400, "Post cannot be empty", "fail"));
    }

    await post.save();
    cache.del("feed:explore");
    await post.populate("user", "username fullName image");

    res.status(200).json({
      status: "success",
      data: { post },
    });
  },
);
export const getUserPosts = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const currentUser = req.user as UserPayload;
    const targetUserId = req.params.id || currentUser.id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId as string)) {
      return next(AppError.createError(400, "Invalid User ID format", "fail"));
    }

    const posts = await Post.find({ user: targetUserId })
      .sort({ createdAt: -1 })
      .populate("user", "username fullName image")
      .lean();

    const postIds = posts.map((p) => p._id);

    const [userLikes, userBookmarks] = await Promise.all([
      Like.find({ user: currentUser.id, post: { $in: postIds } })
        .select("post")
        .lean(),
      Bookmark.find({ user: currentUser.id, post: { $in: postIds } })
        .select("post")
        .lean(),
    ]);

    const likedSet = new Set(userLikes.map((l) => l.post.toString()));
    const bookmarkedSet = new Set(userBookmarks.map((b) => b.post.toString()));

    const formattedPosts = posts.map((post) => ({
      ...post,
      isLiked: likedSet.has(post._id.toString()),
      isBookmarked: bookmarkedSet.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
    });
  },
);
export const getLikedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );

    // 1. Fetch likes with populated post & author
    const likes = await Like.find({ user: currentUserId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate({
        path: "post",
        populate: {
          path: "user",
          select: "fullName username image",
        },
      })
      .lean();

    // 2. Filter out nulls in case referenced posts were deleted
    const validPosts = likes
      .map((like) => like.post)
      .filter((post): post is NonNullable<typeof post> => post !== null);

    // 3. Extract the post IDs to query bookmarks in one batch
    const postIds = validPosts.map((post: any) => post._id);

    // 4. Find all bookmarks for these posts by the current user
    const userBookmarks = await Bookmark.find({
      user: currentUserId,
      post: { $in: postIds },
    })
      .select("post")
      .lean();

    // 5. Store bookmarked post IDs in a Set for O(1) lookups
    const bookmarkedPostIds = new Set(
      userBookmarks.map((b) => b.post.toString()),
    );

    // 6. Attach both flags to each post
    const formattedPosts = validPosts.map((post: any) => ({
      ...post,
      isLiked: true, // Known to be true because of the query source
      isBookmarked: bookmarkedPostIds.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
    });
  },
);

export const getBookmarkedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );

    const posts = await Bookmark.aggregate([
      // 1. Find all bookmarks by this user
      { $match: { user: currentUserId } },
      // 2. Sort newest bookmarks first
      { $sort: { createdAt: -1 } },
      // 3. Limit to 20
      { $limit: 20 },
      // 4. Lookup the actual post details
      {
        $lookup: {
          from: "posts",
          localField: "post",
          foreignField: "_id",
          as: "post",
        },
      },
      { $unwind: "$post" },
      // 5. Lookup the author of the post
      {
        $lookup: {
          from: "users",
          localField: "post.user",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
      // 6. Shape the output
      {
        $project: {
          _id: "$post._id",
          content: "$post.content",
          image: "$post.image",
          likesCount: "$post.likesCount",
          commentsCount: "$post.commentsCount",
          createdAt: "$post.createdAt",
          isBookmarked: { $literal: true },
          user: {
            _id: "$author._id",
            fullName: "$author.fullName",
            username: "$author.username",
            image: "$author.image",
          },
        },
      },
    ]);

    // 7. Batch query likes for these 20 posts by current user
    const postIds = posts.map((p) => p._id);
    const userLikes = await Like.find({
      user: currentUserId,
      post: { $in: postIds },
    })
      .select("post")
      .lean();

    const likedPostIds = new Set(userLikes.map((l) => l.post.toString()));

    // 8. Attach isLiked flag
    const formattedPosts = posts.map((post) => ({
      ...post,
      isLiked: likedPostIds.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
    });
  },
);

export const getCommentedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );

    const posts = await Comment.aggregate([
      // 1. Find all comments by this user
      { $match: { user: currentUserId } },
      // 2. Sort newest comments first
      { $sort: { createdAt: -1 } },
      // 3. Group by post ID to deduplicate if user commented multiple times on one post
      {
        $group: {
          _id: "$post",
          lastCommentedAt: { $first: "$createdAt" },
        },
      },
      { $sort: { lastCommentedAt: -1 } },
      { $limit: 20 },
      // 4. Lookup the actual post details
      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "_id",
          as: "post",
        },
      },
      { $unwind: "$post" },
      // 5. Lookup the author of the post
      {
        $lookup: {
          from: "users",
          localField: "post.user",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
      // 6. Shape the output to match your standard Post object
      {
        $project: {
          _id: "$post._id",
          content: "$post.content",
          image: "$post.image",
          likesCount: "$post.likesCount",
          commentsCount: "$post.commentsCount",
          createdAt: "$post.createdAt",
          user: {
            _id: "$author._id",
            fullName: "$author.fullName",
            username: "$author.username",
            image: "$author.image",
          },
        },
      },
    ]);

    res.status(200).json({
      status: "success",
      results: posts.length,
      data: { posts },
    });
  },
);

export const getAllPosts = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "username image"),
      Post.countDocuments(),
    ]);

    res.status(200).json({
      status: "success",
      data: { posts },
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
      },
    });
  },
);

export const getPostById = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id;
    const currentUserId = (req.user as { id: string })?.id;

    if (!mongoose.Types.ObjectId.isValid(postId as string)) {
      return next(AppError.createError(400, "Invalid Post ID format", "fail"));
    }

    // 1. Fetch the post as a plain JS object and include fullName for the UI
    const post = await Post.findById(postId)
      .populate("user", "username fullName image")
      .lean();

    if (!post) {
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    // 2. Check Like and Bookmark status in parallel using .exists()
    const [likeExists, bookmarkExists] = currentUserId
      ? await Promise.all([
          Like.exists({ user: currentUserId, post: postId }),
          Bookmark.exists({ user: currentUserId, post: postId }),
        ])
      : [null, null];

    // 3. Merge the boolean flags into the post object
    const formattedPost = {
      ...post,
      isLiked: Boolean(likeExists),
      isBookmarked: Boolean(bookmarkExists),
    };

    res.status(200).json({
      status: "success",
      data: { post: formattedPost },
    });
  },
);

export const deletePost = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const postId = req.params.id;

    console.log("asd");
    if (!mongoose.Types.ObjectId.isValid(postId as string)) {
      return next(AppError.createError(400, "Invalid Post ID format", "fail"));
    }

    const post = await Post.findByIdAndDelete(postId);

    if (!post) {
      return next(AppError.createError(404, "Post not found", "fail"));
    }

    res.status(200).json({
      status: "success",
      data: { post },
    });
  },
);

export const getFollowingFeed = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = (req.user as { id: string }).id;

    // 1. Get the list of IDs the current user follows
    const followingList = await Follow.find({
      follower: currentUserId,
    }).distinct("following");

    // 2. Fetch posts authored by anyone in that list
    const posts = await Post.find({
      user: { $in: followingList },
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("user", "fullName username image");

    res.status(200).json({
      status: "success",
      results: posts.length,
      data: { posts },
    });
  },
);

export const getTrendingHashtags = asyncHandler(
  async (_req: Request, res: Response) => {
    const trends = await getOrSetCache(
      "trends:global",
      async () => {
        // Only aggregate posts from the last 48 hours
        const recentThreshold = new Date(Date.now() - 48 * 60 * 60 * 1000);

        return Post.aggregate([
          { $match: { createdAt: { $gte: recentThreshold } } },
          { $unwind: "$hashtags" },
          {
            $group: {
              _id: "$hashtags",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 0,
              tag: "$_id",
              count: 1,
            },
          },
        ]);
      },
      300,
    ); // 5 minutes TTL

    res.status(200).json({
      status: "success",
      data: { trends },
    });
  },
);

/**
 * GET /api/posts/explore
 * Caches the first page of the public explore feed for 60 seconds
 */
export const getExploreFeed = asyncHandler(
  async (req: Request, res: Response) => {
    const posts = await getOrSetCache(
      "feed:explore",
      async () => {
        return Post.find()
          .sort({ createdAt: -1 })
          .limit(20)
          .populate("user", "fullName username image")
          .lean();
      },
      60,
    ); // 60 seconds TTL

    let likedPostIds = new Set<string>();
    let bookmarkedPostIds = new Set<string>();
    if (req.user) {
      const currentUser = req.user as UserPayload;
      const postIds = posts.map((p) => p._id);

      const userLikes = await Like.find({
        user: currentUser.id,
        post: { $in: postIds },
      }).select("post");

      const userBookmarks = await Bookmark.find({
        user: currentUser.id,
        post: { $in: postIds },
      }).select("post");

      likedPostIds = new Set(userLikes.map((l) => l.post.toString()));
      bookmarkedPostIds = new Set(userBookmarks.map((b) => b.post.toString()));
    }

    // Attach isLiked to each post object
    const formattedPosts = posts.map((post) => ({
      ...post,
      isLiked: likedPostIds.has(post._id.toString()),
      isBookmarked: bookmarkedPostIds.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: posts.length,
      data: { formattedPosts },
    });
  },
);
