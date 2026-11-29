import { Request, Response, NextFunction } from "express";
import AppError from "../utils/ApiError.js";
import mongoose from "mongoose";
import Notification from "../models/notification.model.js";
import { asyncHandler } from "../utils/asyncHandeler.js";

export const getAllNotifications = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as { id: string };

    const notifications = await Notification.find({ to: user.id })
      .sort({ createdAt: -1 })
      .populate("from", "username fullName image") // Populates sender details
      .populate("post", "content image") // Populates referenced post details
      .populate("comment", "content") // Populates referenced comment details
      .limit(20);

    res.status(200).json({
      status: "success",
      data: notifications,
    });
  },
);

export const readNotification = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const notificationId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(notificationId as string)) {
      return next(AppError.createError(400, "Invalid notification ID", "fail"));
    }

    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { read: true },
      { new: true },
    );

    if (!notification) {
      return next(AppError.createError(404, "Notification not found", "fail"));
    }

    res.status(200).json({
      status: "success",
      data: notification,
    });
  },
);

export const readAllNotifications = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const currentUserId = new mongoose.Types.ObjectId(
      (req.user as { id: string }).id,
    );

    // Update all unread notifications directed to the logged-in user
    const result = await Notification.updateMany(
      {
        to: currentUserId,
        read: false,
      },
      {
        $set: { read: true },
      },
    );

    res.status(200).json({
      status: "success",
      message: "All notifications marked as read",
      data: {
        modifiedCount: result.modifiedCount,
      },
    });
  },
);
