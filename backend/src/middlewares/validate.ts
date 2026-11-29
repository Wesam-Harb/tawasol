import { Request, Response, NextFunction } from "express";
import { ZodError, ZodType } from "zod";
import AppError from "../utils/ApiError.js";

export const validateRequest = (schema: ZodType) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Validates body, query, and params against the schema
      await schema.parseAsync({
        body: req.body ?? {},
        query: req.query ?? {},
        params: req.params ?? {},
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Take the very first issue message so the response stays clean and short
        const firstIssue = error.issues[0];
        const message = firstIssue?.message || "Invalid input";

        return next(AppError.createError(400, message, "fail"));
      }
      next(error);
    }
  };
};
