import { z } from "zod";

const commentBodySchema = z.object({
  content: z
    .string({
      error: (issue) => {
        if (issue.input === undefined) {
          return { message: "Content is required" };
        }
        return { message: "Content must be text" };
      },
    })
    .trim()
    .min(1, "Content cannot be empty")
    .max(280, "Content cannot exceed 280 characters"),
});

export const createCommentSchema = z.object({
  body: commentBodySchema,
});

export const updateCommentSchema = z.object({
  body: commentBodySchema,
});
