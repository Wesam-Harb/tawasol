import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";

import { likePost, unlikePost } from "../controllers/like.controller.js";

const router = Router();

router
  .route("/:id")
  .post(verifyToken, likePost)
  .delete(verifyToken, unlikePost);

export default router;
