import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import AppError from "../utils/ApiError.js";

// Use memory storage (buffer kept in RAM)
const storage = multer.memoryStorage();

// File filter: ensure only valid images are accepted
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(
      AppError.createError(
        400,
        "Only image files (JPEG, PNG, WEBP) are allowed!",
        "bad_request",
      ) as any,
      false,
    );
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});
