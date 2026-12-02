// src/routes/post.routes.ts
import { Router } from "express";
import {
  createPost,
  getAllPosts,
  getPostById,
  getUserPosts,
  deletePost,
  editPost,
  getTrendingHashtags,
  getExploreFeed,
  getFollowingFeed,
  getLikedPosts,
  getCommentedPosts,
  getBookmarkedPosts,
} from "../controllers/post.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { upload } from "../middlewares/upload.js";
import { validateRequest } from "../middlewares/validate.js";
import { createPostSchema, updatePostSchema } from "../schemas/post.schema.js";
import { writeLimiter } from "../middlewares/rateLimiter.js";

const router = Router();

router.post(
  "/create",
  verifyToken,
  writeLimiter,
  upload.single("image"),
  validateRequest(createPostSchema),
  createPost,
);

router.get("/trends", verifyToken, getTrendingHashtags);
router.get("/explore", verifyToken, getExploreFeed);
router.get("/home", verifyToken, getFollowingFeed);

router.route("/liked").get(verifyToken, getLikedPosts);
router.route("/commented").get(verifyToken, getCommentedPosts);
router.route("/bookmarked").get(verifyToken, getBookmarkedPosts);
router.get("/all", verifyToken, getAllPosts);

router.route("/single/:id").get(verifyToken, getPostById);
router.route("{/:id}").get(verifyToken, getUserPosts);
router
  .route("/:id")
  .get(verifyToken, getPostById)
  .put(
    verifyToken,
    writeLimiter,
    upload.single("image"),
    validateRequest(updatePostSchema),
    editPost,
  )
  .delete(verifyToken, writeLimiter, deletePost);

export default router;
