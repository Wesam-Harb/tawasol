import { verifyToken } from "../middlewares/verifyToken.js";
import {
  createComment,
  deleteComment,
  editComment,
  getCommentsByPostId,
} from "../controllers/comment.controller.js";
import {
  createCommentSchema,
  updateCommentSchema,
} from "../schemas/comment.schema.js";
import { validateRequest } from "../middlewares/validate.js";
import { writeLimiter } from "../middlewares/rateLimiter.js";
import { Router } from "express";

const router = Router();

router.post(
  "/create",
  verifyToken,
  writeLimiter,
  validateRequest(createCommentSchema),
  createComment,
);
router
  .route("/:id")
  .get(verifyToken, getCommentsByPostId)
  .delete(verifyToken, writeLimiter, deleteComment)
  .put(
    verifyToken,
    writeLimiter,
    validateRequest(updateCommentSchema),
    editComment,
  );

export default router;
