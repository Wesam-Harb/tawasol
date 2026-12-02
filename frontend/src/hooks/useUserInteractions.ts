// src/hooks/useUserInteractions.ts
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getUserCommentedPosts,
  getUserLikedPosts,
  POSTS_PAGE_SIZE,
} from "../api/post.api";
import { getNextPageParam } from "../lib/pagination";
import {
  toggleLikePost,
  toggleBookmarkPost,
  CreateComment,
  updateComment,
  deleteComment,
} from "../api/interactions.api";
import type { Comment, Post } from "../types";

const POST_QUERY_KEYS = [
  ["posts"],
  ["post"], // <-- Matches useGetPostById(["post", id])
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

/**
 * Shared helper that updates a target post whether the cache entry is:
 * - { data: { posts: Post[] } }
 * - { data: { post: Post } }
 * - { posts: Post[] }
 * - { post: Post }
 * - Post[]
 * - Post (single post object)
 */
function updatePostInCache(
  old: unknown,
  updatePostItem: (post: Post) => Post,
): unknown {
  if (!old) return old;

  // 1. Direct Post[] array
  if (isPostArray(old)) {
    return old.map(updatePostItem);
  }

  // 2. Direct single Post object
  if (isPost(old)) {
    return updatePostItem(old);
  }

  if (typeof old === "object" && old !== null) {
    if ("pages" in old && Array.isArray(old.pages)) {
      return {
        ...old,
        pages: old.pages.map((page) => updatePostInCache(page, updatePostItem)),
      };
    }

    // 3. { data: ... } wrapper
    if ("data" in old && typeof old.data === "object" && old.data !== null) {
      // 3a. { data: { posts: Post[] } }
      if ("posts" in old.data && isPostArray(old.data.posts)) {
        return {
          ...old,
          data: {
            ...old.data,
            posts: old.data.posts.map(updatePostItem),
          },
        };
      }
      // 3b. { data: { post: Post } }
      if ("post" in old.data && isPost(old.data.post)) {
        return {
          ...old,
          data: {
            ...old.data,
            post: updatePostItem(old.data.post),
          },
        };
      }
      // 3c. { data: Post }
      if (isPost(old.data)) {
        return {
          ...old,
          data: updatePostItem(old.data),
        };
      }
    }

    // 4. { posts: Post[] }
    if ("posts" in old && isPostArray(old.posts)) {
      return {
        ...old,
        posts: old.posts.map(updatePostItem),
      };
    }

    // 5. { post: Post }
    if ("post" in old && isPost(old.post)) {
      return {
        ...old,
        post: updatePostItem(old.post),
      };
    }
  }

  return old;
}

export function useLikedPosts() {
  return useInfiniteQuery({
    queryKey: ["posts", "liked"],
    queryFn: ({ pageParam }) => getUserLikedPosts(pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    staleTime: 60 * 1000,
  });
}

export function useCommentedPosts() {
  return useInfiniteQuery({
    queryKey: ["posts", "commented"],
    queryFn: ({ pageParam }) =>
      getUserCommentedPosts(pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    staleTime: 60 * 1000,
  });
}

export function useBookmarkPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { postId: string; IsBookmarked: boolean }) =>
      toggleBookmarkPost(params),

    onMutate: async ({ postId, IsBookmarked }) => {
      await Promise.all(
        POST_QUERY_KEYS.map((queryKey) =>
          queryClient.cancelQueries({ queryKey }),
        ),
      );

      const previousData = POST_QUERY_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );

      const updatePostItem = (post: Post): Post =>
        post._id === postId ? { ...post, isBookmarked: !IsBookmarked } : post;

      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updatePostInCache(old, updatePostItem),
        );
      });

      return { previousData };
    },

    onError: (_err, _vars, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
  });
}

export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { postId: string; isLiked: boolean }) =>
      toggleLikePost(params),

    onMutate: async ({ postId, isLiked }) => {
      await Promise.all(
        POST_QUERY_KEYS.map((queryKey) =>
          queryClient.cancelQueries({ queryKey }),
        ),
      );

      const previousData = POST_QUERY_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );

      const updatePostItem = (post: Post): Post =>
        post._id === postId
          ? {
              ...post,
              isLiked: !isLiked,
              likesCount: isLiked
                ? Math.max(0, (post.likesCount || 1) - 1)
                : (post.likesCount || 0) + 1,
            }
          : post;

      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updatePostInCache(old, updatePostItem),
        );
      });

      return { previousData };
    },

    onError: (_err, _vars, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { postId: string; content: string }) =>
      CreateComment(params),

    onMutate: async ({ postId }) => {
      await Promise.all(
        POST_QUERY_KEYS.map((queryKey) =>
          queryClient.cancelQueries({ queryKey }),
        ),
      );

      const previousData = POST_QUERY_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );

      const incrementCount = (post: Post): Post =>
        post._id === postId
          ? { ...post, commentsCount: (post.commentsCount || 0) + 1 }
          : post;

      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updatePostInCache(old, incrementCount),
        );
      });

      return { previousData };
    },

    onError: (_err, _vars, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: (_data, _error, { postId }) => {
      // Refreshes the single post view (useGetPostById) AND its comments
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["postComments", postId] });
      // Refreshes all feeds (home, profile, liked, commented, explore, bookmarked)
      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
  });
}

export function useUpdateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { commentId: string; content: string }) =>
      updateComment(params),

    onMutate: async ({ commentId, content }) => {
      await Promise.all(
        [
          ...POST_QUERY_KEYS.map((queryKey) => ({ queryKey })),
          { queryKey: ["postComments"] },
        ].map(({ queryKey }) => queryClient.cancelQueries({ queryKey })),
      );

      const previousData = POST_QUERY_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );
      previousData.push(
        ...queryClient.getQueriesData({ queryKey: ["postComments"] }),
      );

      const updateCommentInCache = (
        old: unknown,
        updateFn: (comment: Comment) => Comment,
      ): unknown => {
        if (Array.isArray(old)) {
          return old.map((comment) =>
            typeof comment === "object" && comment !== null && "_id" in comment
              ? updateFn(comment as Comment)
              : comment,
          );
        }

        if (typeof old === "object" && old !== null) {
          if ("pages" in old && Array.isArray(old.pages)) {
            return {
              ...old,
              pages: old.pages.map((page) =>
                updateCommentInCache(page, updateFn),
              ),
            };
          }

          if (
            "data" in old &&
            typeof old.data === "object" &&
            old.data !== null &&
            "comments" in old.data &&
            Array.isArray(old.data.comments)
          ) {
            return {
              ...old,
              data: {
                ...old.data,
                comments: old.data.comments.map((comment: Comment) =>
                  updateFn(comment),
                ),
              },
            };
          }

          if ("comments" in old && Array.isArray(old.comments)) {
            return {
              ...old,
              comments: old.comments.map((comment: Comment) =>
                updateFn(comment),
              ),
            };
          }
        }

        return old;
      };

      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updateCommentInCache(old, (comment) =>
            comment._id === commentId ? { ...comment, content } : comment,
          ),
        );
      });
      queryClient.setQueriesData(
        { queryKey: ["postComments"] },
        (old: unknown) =>
          updateCommentInCache(old, (comment) =>
            comment._id === commentId ? { ...comment, content } : comment,
          ),
      );

      return { previousData };
    },

    onError: (_err, _vars, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
      queryClient.invalidateQueries({ queryKey: ["postComments"] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId }: { commentId: string; postId: string }) =>
      deleteComment(commentId),

    onMutate: async ({ commentId, postId }) => {
      await Promise.all(
        [
          ...POST_QUERY_KEYS.map((queryKey) => ({ queryKey })),
          { queryKey: ["postComments"] },
        ].map(({ queryKey }) => queryClient.cancelQueries({ queryKey })),
      );

      const previousData = POST_QUERY_KEYS.flatMap((queryKey) =>
        queryClient.getQueriesData({ queryKey }),
      );
      previousData.push(
        ...queryClient.getQueriesData({ queryKey: ["postComments"] }),
      );

      const deleteCommentFromCache = (
        old: unknown,
        commentId: string,
      ): unknown => {
        if (Array.isArray(old)) {
          const containsComments = old.some(
            (item) =>
              typeof item === "object" &&
              item !== null &&
              "_id" in item &&
              "content" in item &&
              "user" in item,
          );
          if (!containsComments) return old;

          return old.filter(
            (comment) =>
              typeof comment === "object" &&
              comment !== null &&
              "_id" in comment &&
              "content" in comment &&
              "user" in comment &&
              (comment as Comment)._id !== commentId,
          );
        }

        if (typeof old === "object" && old !== null) {
          if ("pages" in old && Array.isArray(old.pages)) {
            return {
              ...old,
              pages: old.pages.map((page) =>
                deleteCommentFromCache(page, commentId),
              ),
            };
          }

          if (
            "data" in old &&
            typeof old.data === "object" &&
            old.data !== null &&
            "comments" in old.data &&
            Array.isArray(old.data.comments)
          ) {
            return {
              ...old,
              data: {
                ...old.data,
                comments: old.data.comments.filter(
                  (comment: Comment) => comment._id !== commentId,
                ),
              },
            };
          }

          if ("comments" in old && Array.isArray(old.comments)) {
            return {
              ...old,
              comments: old.comments.filter(
                (comment: Comment) => comment._id !== commentId,
              ),
            };
          }
        }

        return old;
      };

      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) =>
          updatePostInCache(
            old,
            (post) =>
              post._id === postId
                ? {
                    ...post,
                    commentsCount: Math.max(0, (post.commentsCount || 0) - 1),
                  }
                : post,
          ),
        );
      });
      queryClient.setQueriesData(
        { queryKey: ["postComments"] },
        (old: unknown) => deleteCommentFromCache(old, commentId),
      );

      return { previousData };
    },

    onError: (_err, _vars, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      POST_QUERY_KEYS.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
      queryClient.invalidateQueries({ queryKey: ["postComments"] });
    },
  });
}
