// src/middleware/error.middleware.ts
import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import dotenv from "dotenv";
dotenv.config();
export const globalErrorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  let statusCode = err.statusCode || 500;
  let status = err.status || "error";
  let message = err.message || "Internal Server Error";

  if (err.code === 11000) {
    statusCode = 400;
    status = "fail";
    const field = Object.keys(err.keyValue || {})[0] || "field";
    const value = err.keyValue ? err.keyValue[field] : "";
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} '${value}' is already taken.`;
  }

  // Hide internal stack traces in production
  if (process.env.NODE_ENV === "development") {
    res.status(statusCode).json({
      status,
      message,
      stack: err.stack,
      error: err,
    });
    return;
  }

  console.error("DEBUG ERROR:", err);

  // Production response (clean and leak-free)
  res.status(statusCode).json({
    status,
    message: err.isOperational ? message : "Something went wrong!",
  });
};
