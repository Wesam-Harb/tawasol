import { Request, Response, NextFunction } from "express";
import AppError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandeler.js";
import User from "../models/user.model.js";
import { uploadBufferToCloudinary } from "../utils/uploadToCloudinary.js";
import { sendTokenInCookie, clearTokenCookie } from "../utils/generateToken.js";
import { getOrSetCache, cache } from "../utils/cache.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Follow from "../models/follow.model.js";

export const getUserProfile = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params as { id: string };
    const currentUserId = (req.user as { id: string })?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(AppError.createError(400, "Invalid User ID format", "fail"));
    }

    const cacheKey = `user:profile:${id}`;

    const user = await getOrSetCache(
      cacheKey,
      async () => {
        return User.findById(id).select("-password").lean();
      },
      600,
    );

    if (!user) {
      return next(AppError.createError(404, "User not found", "fail"));
    }

    const followExists =
      currentUserId && currentUserId !== id
        ? await Follow.exists({ follower: currentUserId, following: id })
        : null;

    res.status(200).json({
      status: "success",
      data: {
        user: {
          ...user,
          isFollowed: Boolean(followExists),
        },
      },
    });
  },
);

// Invalidate on edit:
export const updateProfile = asyncHandler(async (req, res) => {
  const userId = (req.user as { id: string }).id;

  const { username, bio } = req.body;
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;
  const avatarFile = files?.image?.[0];
  const coverFile = files?.coverImage?.[0];

  const [avatarUpload, coverUpload] = await Promise.all([
    avatarFile
      ? uploadBufferToCloudinary(avatarFile.buffer, "users/avatars")
      : Promise.resolve(null),
    coverFile
      ? uploadBufferToCloudinary(coverFile.buffer, "users/covers")
      : Promise.resolve(null),
  ]);

  const updateData: {
    username?: string;
    bio?: string;
    image?: string;
    coverImage?: string;
  } = { username, bio };
  if (avatarUpload) updateData.image = avatarUpload.secure_url;
  if (coverUpload) updateData.coverImage = coverUpload.secure_url;

  const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
    new: true,
  }).select("-password");

  if (updatedUser) {
    // Delete both the old cache key and the new one
    cache.del(`user:profile:${userId}`);
  }

  res.status(200).json({
    status: "success",
    data: { user: updatedUser },
  });
});

export const register = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { fullName, username, email, password, image, coverImage } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const isUserNameTaken = existingUser.username === username;
      return next(
        AppError.createError(
          400,
          `${isUserNameTaken ? "Username" : "Email"} already in use`,
          "fail",
        ),
      );
    }
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const avatarFile = files?.image?.[0];
    const coverFile = files?.coverImage?.[0];

    // 3. Upload both images concurrently (if provided)
    const [avatarUpload, coverUpload] = await Promise.all([
      avatarFile
        ? uploadBufferToCloudinary(avatarFile.buffer, "users/avatars")
        : Promise.resolve(null),
      coverFile
        ? uploadBufferToCloudinary(coverFile.buffer, "users/covers")
        : Promise.resolve(null),
    ]);

    const avatarUrl = avatarUpload?.secure_url ?? "";
    const coverImageUrl = coverUpload?.secure_url ?? "";

    // 4. Hash the password before saving the user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName,
      username,
      email,
      password: hashedPassword,
      image: avatarUrl,
      coverImage: coverImageUrl,
    });

    sendTokenInCookie(user._id.toString(), res);

    const userResponse = user.toObject();
    delete (userResponse as any).password;

    res.status(201).json({
      status: "success",
      data: {
        user: userResponse,
      },
    });
  },
);
export const login = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return next(AppError.createError(404, "User not found", "fail"));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(AppError.createError(401, "Invalid credentials", "fail"));
    }

    sendTokenInCookie(user._id.toString(), res);

    const userResponse = user.toObject();
    delete (userResponse as any).password;

    res.status(200).json({
      status: "success",
      data: {
        user: userResponse,
      },
    });
  },
);

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  clearTokenCookie(res);

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
});

export const getWhoToFollow = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );

    // 1. Find all accounts the current user directly follows
    // In your schema: follower = ME, following = THE ACCOUNT BEING FOLLOWED
    const directFollowDocs = await Follow.find({
      follower: currentUserId,
    }).select("following");
    const myFollowingIds: mongoose.Types.ObjectId[] = directFollowDocs.map(
      (doc) => doc.following,
    );
    // List of accounts we must NEVER recommend (myself + people I already follow)
    const excludedIds: mongoose.Types.ObjectId[] = [
      currentUserId,
      ...myFollowingIds,
    ];

    let recommendedUsers: any[] = [];

    // 2. Step 1: Mutual Connections (Friends-of-friends)
    // Only attempt if the user actually follows at least one account
    if (myFollowingIds.length > 0) {
      recommendedUsers = await Follow.aggregate([
        // Look at who the accounts I follow are following
        {
          $match: {
            follower: { $in: myFollowingIds },
            following: { $nin: excludedIds },
          },
        },
        // Group by the recommended account and count mutual connections
        {
          $group: {
            _id: "$following",
            mutualCount: { $sum: 1 },
          },
        },
        { $sort: { mutualCount: -1 } },
        { $limit: 4 },
        // Join with the User collection to get their profile details
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "profile",
          },
        },
        { $unwind: "$profile" },
        {
          $project: {
            _id: "$profile._id",
            fullName: "$profile.fullName",
            username: "$profile.username",
            image: "$profile.image",
            followersCount: "$profile.followersCount",
            mutualCount: 1,
          },
        },
      ]);
    }

    // 3. Step 2: Fallback / Fill remaining slots (Cold Start or Sparse Graph)
    const needed = 4 - recommendedUsers.length;

    if (needed > 0) {
      const existingRecommendedIds = recommendedUsers.map((u) => u._id);
      const allExcluded = [...excludedIds, ...existingRecommendedIds];

      const fallbackUsers = await User.aggregate([
        { $match: { _id: { $nin: allExcluded } } },
        // Sample random popular accounts from the eligible pool
        { $sample: { size: needed } },
        {
          $project: {
            _id: 1,
            fullName: 1,
            username: 1,
            image: 1,
            followersCount: 1,
          },
        },
      ]);

      recommendedUsers = [...recommendedUsers, ...fallbackUsers];
    }

    const formattedUsers = recommendedUsers.map((user) => ({
      ...user,
      isFollowed: false,
    }));

    res.status(200).json({
      status: "success",
      results: formattedUsers.length,
      data: { users: formattedUsers },
    });
  },
);

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req.user as { id: string }).id;
  const user = await User.findById(userId).select("-password");
  // req.user is populated by your 'protect' middleware
  res.status(200).json({
    status: "success",
    data: {
      user,
    },
  });
});
