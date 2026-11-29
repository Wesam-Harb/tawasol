import { z } from "zod";

const postBodySchema = z.object({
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

export const createPostSchema = z.object({
  body: postBodySchema,
});

export const updatePostSchema = z.object({
  body: postBodySchema.partial(),
});

// Infer TypeScript types directly from schemas
export type CreatePostInput = z.infer<typeof createPostSchema>["body"];
