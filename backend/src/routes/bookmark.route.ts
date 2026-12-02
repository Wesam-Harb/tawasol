import { verifyToken } from "../middlewares/verifyToken.js";
import { writeLimiter } from "../middlewares/rateLimiter.js";
import { Router } from "express";
import {
  bookmarkPost,
  unbookmarkPost,
} from "../controllers/bookmark.controller.js";

const router = Router();

router.post("/:id", verifyToken, writeLimiter, bookmarkPost);
router.delete("/:id", verifyToken, writeLimiter, unbookmarkPost);

export default router;
