import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import { writeLimiter } from "../middlewares/rateLimiter.js";

import { likePost, unlikePost } from "../controllers/like.controller.js";

const router = Router();

router
  .route("/:id")
  .post(verifyToken, writeLimiter, likePost)
  .delete(verifyToken, writeLimiter, unlikePost);

export default router;
