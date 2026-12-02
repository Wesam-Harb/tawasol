// src/hooks/useUpdatePost.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePost, type UpdatePostPayload } from "../api/post.api";
import type { Post } from "../types";

const POST_FEED_KEYS = [
  ["posts"],
  ["post"],
  ["explore", "posts"],
  ["bookmarked", "posts"],
] as const;

const isPost = (value: unknown): value is Post =>
  typeof value === "object" &&
  value !== null &&
  "_id" in value &&
  typeof (value as Post)._id === "string";

const isPostArray = (value: unknown): value is Post[] =>
  Array.isArray(value) && value.every(isPost);

function mergeUpdatedPost(existing: Post, incoming: Partial<Post>): Post {
  return {
    ...existing,
    ...incoming,
    // Preserve populated author object if backend returned an unpopulated user ID string
    user:
      typeof incoming.user === "object" && incoming.user !== null
        ? incoming.user
        : existing.user,
    // Preserve user-specific flags if PATCH response doesn't compute them
    isLiked: incoming.isLiked ?? existing.isLiked,
    isBookmarked: incoming.isBookmarked ?? existing.isBookmarked,
  };
}

function updatePostInCache(
  old: unknown,
  postId: string,
  incoming: Partial<Post>,
): unknown {
  if (!old) return old;

  if (isPostArray(old)) {
    return old.map((p) =>
      p._id === postId ? mergeUpdatedPost(p, incoming) : p,
    );
  }

  if (isPost(old)) {
    return old._id === postId ? mergeUpdatedPost(old, incoming) : old;
  }

  if (typeof old === "object" && old !== null) {
    if ("pages" in old && Array.isArray(old.pages)) {
      return {
        ...old,
        pages: old.pages.map((page) =>
          updatePostInCache(page, postId, incoming),
        ),
      };
    }

    if ("data" in old && typeof old.data === "object" && old.data !== null) {
      if ("posts" in old.data && isPostArray(old.data.posts)) {
        return {
          ...old,
          data: {
            ...old.data,
            posts: old.data.posts.map((p) =>
              p._id === postId ? mergeUpdatedPost(p, incoming) : p,
            ),
          },
        };
      }
      if ("post" in old.data && isPost(old.data.post)) {
        return {
          ...old,
          data: {
            ...old.data,
            post:
              old.data.post._id === postId
                ? mergeUpdatedPost(old.data.post, incoming)
                : old.data.post,
          },
        };
      }
      if (isPost(old.data)) {
        return {
          ...old,
          data:
            old.data._id === postId
              ? mergeUpdatedPost(old.data, incoming)
              : old.data,
        };
      }
    }

    if ("posts" in old && isPostArray(old.posts)) {
      return {
        ...old,
        posts: old.posts.map((p) =>
          p._id === postId ? mergeUpdatedPost(p, incoming) : p,
        ),
      };
    }

    if ("post" in old && isPost(old.post)) {
      return {
        ...old,
        post:
          old.post._id === postId
            ? mergeUpdatedPost(old.post, incoming)
            : old.post,
      };
    }
  }

  return old;
}

export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePostPayload) => updatePost(payload),

    onSuccess: (updatedPost, variables) => {
      // Fallback to variables if backend returns 200 without the full post object
      const patchData: Partial<Post> =
        updatedPost && typeof updatedPost === "object"
          ? updatedPost
          : {
              content: variables.content,
              ...(variables.removeImage ? { image: "" } : {}),
            };

      POST_FEED_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updatePostInCache(old, variables.postId, patchData),
        );
      });

      queryClient.invalidateQueries({ queryKey: ["post", variables.postId] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["explore", "posts"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarked", "posts"] });
      queryClient.invalidateQueries({ queryKey: ["trends", "posts"] });
    },
  });
}
