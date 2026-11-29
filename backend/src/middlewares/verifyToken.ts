import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import AppError from "../utils/ApiError.js";

// src/types/express.d.ts
import { JwtPayload } from "jsonwebtoken";

// Define what your JWT payload contains
export interface UserPayload extends JwtPayload {
  id: string;
  username?: string;
  role?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload | string;
    }
  }
}

export const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  let token = req.cookies?.jwt;
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(
      AppError.createError(
        401,
        "You are not logged in. Please log in to get access.",
        "fail",
      ),
    );
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.SECRET_KEY as string,
    ) as UserPayload;

    req.user = decoded;
    next();
  } catch (error) {
    console.error("JWT Verification Error:", error);
    return next(AppError.createError(401, "Invalid or expired token.", "fail"));
  }
};
