import { verifyToken } from "../middlewares/verifyToken.js";
import { validateRequest } from "../middlewares/validate.js";
import { Router } from "express";
import {
  bookmarkPost,
  unbookmarkPost,
} from "../controllers/bookmark.controller.js";

const router = Router();

router.post("/:id", verifyToken, bookmarkPost);
router.delete("/:id", verifyToken, unbookmarkPost);

export default router;
