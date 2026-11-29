import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";

import {
  getAllNotifications,
  readNotification,
  readAllNotifications,
} from "../controllers/notification.controller.js";

const router = Router();

router.route("/").get(verifyToken, getAllNotifications);
router.route("/read-all").put(verifyToken, readAllNotifications);
router.route("/:id").put(verifyToken, readNotification);

export default router;
