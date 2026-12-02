import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import { writeLimiter } from "../middlewares/rateLimiter.js";

import {
  followUser,
  unfollowUser,
  getMyFollowers,
  getMyFollowing,
} from "../controllers/follow.controll.js";

const router = Router();

router.route("/followers").get(verifyToken, getMyFollowers);
router.route("/following").get(verifyToken, getMyFollowing);
router
  .route("/:id")
  .post(verifyToken, writeLimiter, followUser)
  .delete(verifyToken, writeLimiter, unfollowUser);

export default router;
