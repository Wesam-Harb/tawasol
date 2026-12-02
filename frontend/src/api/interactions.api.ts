import { apiClient } from "./apiClient";
import type { Comment, PaginationMeta } from "../types";

export const COMMENTS_PAGE_SIZE = 15;

export interface PaginatedCommentsResponse {
  comments: Comment[];
  pagination: PaginationMeta;
}
export const toggleLikePost = async ({
  postId,
  isLiked,
}: {
  postId: string;
  isLiked: boolean;
}): Promise<void> => {
  if (isLiked) {
    // If currently liked, call the unlike route (DELETE or POST based on your router)
    await apiClient(`/like/${postId}`, { method: "DELETE" });
  } else {
    // If not liked, call like
    await apiClient(`/like/${postId}`, { method: "POST" });
  }
  console.log(`Post ${postId} has been ${isLiked ? "unliked" : "liked"}.`);
};

export const toggleBookmarkPost = async ({
  postId,
  IsBookmarked,
}: {
  postId: string;
  IsBookmarked: boolean;
}): Promise<void> => {
  if (IsBookmarked) {
    // If currently bookmarked, call the unbookmark route
    await apiClient(`/bookmark/${postId}`, { method: "DELETE" });
  } else {
    // If not bookmarked, call bookmark
    await apiClient(`/bookmark/${postId}`, { method: "POST" });
  }
};

export const CreateComment = async ({
  postId,
  content,
}: {
  postId: string;
  content: string;
}) => {
  return apiClient(`/comment/create`, {
    method: "POST",
    data: { content, postId }, // Pass an object, NOT content directly
  });
};

export const getPostComments = async (
  postId: string,
  page: number = 1,
  limit: number = COMMENTS_PAGE_SIZE,
): Promise<PaginatedCommentsResponse> => {
  const response = await apiClient<{
    data: { comments: Comment[] };
    pagination?: PaginationMeta;
  }>(`/comment/${postId}`, {
    method: "GET",
    params: { page, limit },
  });

  const comments = response.data.comments;
  const pagination = response.pagination ?? {
    page,
    limit,
    total: comments.length,
    totalPages: comments.length < limit ? page : page + 1,
    hasMore: comments.length === limit,
  };

  return { comments, pagination };
};

export const updateComment = async ({
  commentId,
  content,
}: {
  commentId: string;
  content: string;
}) => {
  return apiClient(`/comment/${commentId}`, {
    method: "PUT",
    data: { content },
  });
};

export const deleteComment = async (commentId: string) => {
  return apiClient(`/comment/${commentId}`, {
    method: "DELETE",
  });
};
