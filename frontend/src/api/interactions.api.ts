import { apiClient } from "./apiClient";
import type { Comment } from "../types";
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

export const getPostComments = async (postId: string) => {
  return apiClient<{ data: { comments: Comment[] } }>(`/comment/${postId}`, {
    method: "GET",
  });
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
