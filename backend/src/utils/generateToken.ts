import jwt from "jsonwebtoken";
import { Response } from "express";

export const sendTokenInCookie = (userId: string, res: Response): string => {
  const token = jwt.sign({ id: userId }, process.env.SECRET_KEY as string, {
    expiresIn: "15d",
  });

  res.cookie("jwt", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days in milliseconds
    httpOnly: true, // Prevents XSS (JavaScript cannot read this cookie)
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict", // Prevents CSRF attacks
    secure: process.env.NODE_ENV === "production", // Only HTTPS in production
  });

  return token;
};

export const clearTokenCookie = (res: Response): void => {
  res.cookie("jwt", "", {
    maxAge: 0,
    expires: new Date(0),
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
};
