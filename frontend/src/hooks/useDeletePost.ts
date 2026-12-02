import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePost } from "../api/post.api";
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
  typeof value._id === "string";

const isPostArray = (value: unknown): value is Post[] =>
  Array.isArray(value) && value.every(isPost);

function transformPostsInCache(
  old: unknown,
  transformList: (posts: Post[]) => Post[],
  transformSingle: (post: Post) => Post | null,
): unknown {
  if (!old) return old;

  if (isPostArray(old)) {
    return transformList(old);
  }

  if (isPost(old)) {
    return transformSingle(old);
  }

  if (typeof old === "object" && old !== null) {
    if ("pages" in old && Array.isArray(old.pages)) {
      return {
        ...old,
        pages: old.pages.map((page) =>
          transformPostsInCache(page, transformList, transformSingle),
        ),
      };
    }

    if ("data" in old && typeof old.data === "object" && old.data !== null) {
      if ("posts" in old.data && isPostArray(old.data.posts)) {
        return {
          ...old,
          data: {
            ...old.data,
            posts: transformList(old.data.posts),
          },
        };
      }
      if ("post" in old.data && isPost(old.data.post)) {
        return {
          ...old,
          data: {
            ...old.data,
            post: transformSingle(old.data.post),
          },
        };
      }
      if (isPost(old.data)) {
        return {
          ...old,
          data: transformSingle(old.data),
        };
      }
    }

    if ("posts" in old && isPostArray(old.posts)) {
      return {
        ...old,
        posts: transformList(old.posts),
      };
    }

    if ("post" in old && isPost(old.post)) {
      return {
        ...old,
        post: transformSingle(old.post),
      };
    }
  }

  return old;
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),

    onMutate: async (postId) => {
      // 1. Cancel outgoing refetches so they don't restore the deleted post
      await Promise.all(
        POST_FEED_KEYS.map((queryKey) =>
          queryClient.cancelQueries({ queryKey }),
        ),
      );

      // 2. Snapshot current caches for rollback
      const previousData = POST_FEED_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );

      // 3. Optimistically remove the post from every list cache
      POST_FEED_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          transformPostsInCache(
            old,
            (posts) => posts.filter((post) => post._id !== postId),
            (post) => (post._id === postId ? null : post),
          ),
        );
      });

      return { previousData };
    },

    onError: (_err, _postId, context) => {
      // Roll back caches if deletion fails
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: (_data, _error, postId) => {
      // Remove the deleted single-post query entry and refresh feeds
      queryClient.removeQueries({ queryKey: ["post", postId] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["explore", "posts"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarked", "posts"] });
      queryClient.invalidateQueries({ queryKey: ["trends", "posts"] });
    },
  });
}
