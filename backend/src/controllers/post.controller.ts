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

const DEFAULT_PAGE_LIMIT = 15;

function parsePagination(
  query: Request["query"],
  defaultLimit = DEFAULT_PAGE_LIMIT,
) {
  const page = Math.max(1, parseInt(query.page as string, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(query.limit as string, 10) || defaultLimit),
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildPagination(page: number, limit: number, total: number) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}

function invalidateExploreCache() {
  cache
    .keys()
    .filter((key) => key.startsWith("feed:explore"))
    .forEach((key) => cache.del(key));
}

async function attachUserPostFlags<T extends { _id: mongoose.Types.ObjectId }>(
  posts: T[],
  currentUserId?: string,
) {
  if (!currentUserId || posts.length === 0) {
    return posts.map((post) => ({
      ...post,
      isLiked: false,
      isBookmarked: false,
    }));
  }

  const postIds = posts.map((p) => p._id);
  const [userLikes, userBookmarks] = await Promise.all([
    Like.find({ user: currentUserId, post: { $in: postIds } })
      .select("post")
      .lean(),
    Bookmark.find({ user: currentUserId, post: { $in: postIds } })
      .select("post")
      .lean(),
  ]);

  const likedSet = new Set(userLikes.map((l) => l.post.toString()));
  const bookmarkedSet = new Set(userBookmarks.map((b) => b.post.toString()));

  return posts.map((post) => ({
    ...post,
    isLiked: likedSet.has(post._id.toString()),
    isBookmarked: bookmarkedSet.has(post._id.toString()),
  }));
}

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
    invalidateExploreCache();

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
    invalidateExploreCache();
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
    const { page, limit, skip } = parsePagination(req.query);

    if (!mongoose.Types.ObjectId.isValid(targetUserId as string)) {
      return next(AppError.createError(400, "Invalid User ID format", "fail"));
    }

    const [posts, totalPosts] = await Promise.all([
      Post.find({ user: targetUserId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "username fullName image")
        .lean(),
      Post.countDocuments({ user: targetUserId }),
    ]);

    const formattedPosts = await attachUserPostFlags(posts, currentUser.id);

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
    });
  },
);
export const getLikedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );
    const { page, limit, skip } = parsePagination(req.query);

    const [result] = await Like.aggregate([
      { $match: { user: currentUserId } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "posts",
          localField: "post",
          foreignField: "_id",
          as: "post",
        },
      },
      { $unwind: "$post" },
      {
        $lookup: {
          from: "users",
          localField: "post.user",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
      {
        $project: {
          _id: "$post._id",
          content: "$post.content",
          image: "$post.image",
          likesCount: "$post.likesCount",
          commentsCount: "$post.commentsCount",
          createdAt: "$post.createdAt",
          isLiked: { $literal: true },
          user: {
            _id: "$author._id",
            fullName: "$author.fullName",
            username: "$author.username",
            image: "$author.image",
          },
        },
      },
      {
        $facet: {
          posts: [{ $skip: skip }, { $limit: limit }],
          meta: [{ $count: "total" }],
        },
      },
    ]);

    const validPosts = result?.posts ?? [];
    const totalPosts = result?.meta?.[0]?.total ?? 0;
    const postIds = validPosts.map((post: { _id: mongoose.Types.ObjectId }) => post._id);

    const userBookmarks =
      postIds.length > 0
        ? await Bookmark.find({
            user: currentUserId,
            post: { $in: postIds },
          })
            .select("post")
            .lean()
        : [];

    const bookmarkedPostIds = new Set(
      userBookmarks.map((b) => b.post.toString()),
    );

    const formattedPosts = validPosts.map((post: { _id: mongoose.Types.ObjectId }) => ({
      ...post,
      isLiked: true,
      isBookmarked: bookmarkedPostIds.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
    });
  },
);

export const getBookmarkedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );
    const { page, limit, skip } = parsePagination(req.query);

    const [result] = await Bookmark.aggregate([
      { $match: { user: currentUserId } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "posts",
          localField: "post",
          foreignField: "_id",
          as: "post",
        },
      },
      { $unwind: "$post" },
      {
        $lookup: {
          from: "users",
          localField: "post.user",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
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
      {
        $facet: {
          posts: [{ $skip: skip }, { $limit: limit }],
          meta: [{ $count: "total" }],
        },
      },
    ]);

    const posts = result?.posts ?? [];
    const totalPosts = result?.meta?.[0]?.total ?? 0;

    const postIds = posts.map((p: { _id: mongoose.Types.ObjectId }) => p._id);
    const userLikes =
      postIds.length > 0
        ? await Like.find({
            user: currentUserId,
            post: { $in: postIds },
          })
            .select("post")
            .lean()
        : [];

    const likedPostIds = new Set(userLikes.map((l) => l.post.toString()));

    const formattedPosts = posts.map((post: { _id: mongoose.Types.ObjectId }) => ({
      ...post,
      isLiked: likedPostIds.has(post._id.toString()),
    }));

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
    });
  },
);

export const getCommentedPosts = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserIdStr = (req.user as { id: string }).id;
    const currentUserId = new mongoose.Types.ObjectId(currentUserIdStr);
    const { page, limit, skip } = parsePagination(req.query);

    const [result] = await Comment.aggregate([
      { $match: { user: currentUserId } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$post",
          lastCommentedAt: { $first: "$createdAt" },
        },
      },
      { $sort: { lastCommentedAt: -1 } },
      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "_id",
          as: "post",
        },
      },
      { $unwind: "$post" },
      {
        $lookup: {
          from: "users",
          localField: "post.user",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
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
      {
        $facet: {
          posts: [{ $skip: skip }, { $limit: limit }],
          meta: [{ $count: "total" }],
        },
      },
    ]);

    const posts = result?.posts ?? [];
    const totalPosts = result?.meta?.[0]?.total ?? 0;
    const formattedPosts = await attachUserPostFlags(posts, currentUserIdStr);

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
    });
  },
);

export const getAllPosts = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { page, limit, skip } = parsePagination(req.query);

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
        ...buildPagination(page, limit, totalPosts),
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

    invalidateExploreCache();

    res.status(200).json({
      status: "success",
      data: { post },
    });
  },
);

export const getFollowingFeed = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = (req.user as { id: string }).id;
    const { page, limit, skip } = parsePagination(req.query);

    // 1. Get the list of IDs the current user follows
    const followingList = await Follow.find({
      follower: currentUserId,
    }).distinct("following");

    // 2. Fetch paginated posts authored by anyone in that list
    const filter = { user: { $in: followingList } };
    const [posts, totalPosts] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "fullName username image")
        .lean(),
      Post.countDocuments(filter),
    ]);

    const formattedPosts = await attachUserPostFlags(posts, currentUserId);

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { posts: formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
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
 * Caches each page of the public explore feed for 60 seconds
 */
export const getExploreFeed = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePagination(req.query);
    const cacheKey = `feed:explore:${page}:${limit}`;

    const { posts, totalPosts } = await getOrSetCache(
      cacheKey,
      async () => {
        const [items, total] = await Promise.all([
          Post.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "fullName username image")
            .lean(),
          Post.countDocuments(),
        ]);
        return { posts: items, totalPosts: total };
      },
      60,
    ); // 60 seconds TTL

    const currentUserId = req.user ? (req.user as UserPayload).id : undefined;
    const formattedPosts = await attachUserPostFlags(posts, currentUserId);

    res.status(200).json({
      status: "success",
      results: formattedPosts.length,
      data: { formattedPosts },
      pagination: buildPagination(page, limit, totalPosts),
    });
  },
);
