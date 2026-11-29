import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  register,
  login,
  getUserProfile,
  updateProfile,
  getWhoToFollow,
  getMe,
  logout,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/upload.js";

const router = Router();

router.route("/profile").put(
  verifyToken,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  updateProfile,
);
router.get("/me", verifyToken, getMe); // New route to get the authenticated user's profile
router.get("/followSuggestions", verifyToken, getWhoToFollow); // New route to get follow suggestions

router.post(
  "/register",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  register,
);
router.post("/login", upload.none(), login);
router.post("/logout", logout);
router.route("/:id").get(verifyToken, getUserProfile);

export default router;
