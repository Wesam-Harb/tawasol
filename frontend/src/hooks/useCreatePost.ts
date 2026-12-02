// src/hooks/useCreatePost.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPost } from "../api/post.api";
import { AUTH_QUERY_KEY } from "./useAuth";
import type { Post } from "../types";
import type { User } from "../types/auth";

const FEED_KEYS_TO_PREPEND = [["posts"], ["explore", "posts"]] as const;

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload:
        | FormData
        | {
            content?: string;
            image?: File | null;
          },
    ) => createPost(payload),

    onSuccess: (newPost) => {
      const currentUser = queryClient.getQueryData<User>(AUTH_QUERY_KEY);

      // Ensure the returned post has author details & default flags ready for PostCard
      const hydratedPost: Post = {
        ...newPost,
        user:
          typeof newPost.user === "object" && newPost.user !== null
            ? newPost.user
            : currentUser
              ? {
                  _id: currentUser._id,
                  username: currentUser.username,
                  image: currentUser.image,
                }
              : newPost.user,
        likesCount: newPost.likesCount ?? 0,
        commentsCount: newPost.commentsCount ?? 0,
        isLiked: false,
        isBookmarked: false,
      };

      // 1. Prepend the newly created post immediately to active feed caches
      const targetKeys = [
        ...FEED_KEYS_TO_PREPEND,
        ...(currentUser?._id
          ? ([["posts", "user", currentUser._id]] as const)
          : []),
        ["posts", "user", undefined] as const,
      ];

      targetKeys.forEach((queryKey) => {
        queryClient.setQueriesData({ queryKey }, (old: unknown) => {
          if (!old || typeof old !== "object") return old;

          const record = old as {
            pages?: Array<{ posts?: Post[]; pagination?: { total?: number } }>;
            data?: { posts?: Post[] };
            posts?: Post[];
          };

          // Shape: InfiniteData<PaginatedPostsResponse>
          if (Array.isArray(record.pages) && record.pages.length > 0) {
            const [firstPage, ...restPages] = record.pages;
            if (!Array.isArray(firstPage?.posts)) return old;
            return {
              ...record,
              pages: [
                {
                  ...firstPage,
                  posts: [hydratedPost, ...firstPage.posts],
                  ...(firstPage.pagination &&
                  typeof firstPage.pagination.total === "number"
                    ? {
                        pagination: {
                          ...firstPage.pagination,
                          total: firstPage.pagination.total + 1,
                        },
                      }
                    : {}),
                },
                ...restPages,
              ],
            };
          }

          // Shape: { data: { posts: Post[] } }
          if (Array.isArray(record.data?.posts)) {
            return {
              ...record,
              data: {
                ...record.data,
                posts: [hydratedPost, ...record.data.posts],
              },
            };
          }

          // Shape: { posts: Post[] }
          if (Array.isArray(record.posts)) {
            return {
              ...record,
              posts: [hydratedPost, ...record.posts],
            };
          }

          // Shape: Post[]
          if (Array.isArray(old)) {
            return [hydratedPost, ...old];
          }

          return old;
        });
      });

      // 2. Sync with backend in the background
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["explore", "posts"] });
      queryClient.invalidateQueries({ queryKey: ["trends", "posts"] });
    },
  });
}
