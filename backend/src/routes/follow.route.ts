import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";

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
  .post(verifyToken, followUser)
  .delete(verifyToken, unfollowUser);

export default router;
