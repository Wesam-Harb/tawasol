// src/api/post.api.ts
import type { Post } from "../types";
import { apiClient } from "./apiClient";

export interface TrendItem {
  tag: string;
  count: number;
}

interface TrendsApiResponse {
  status: string;
  data: {
    trends: TrendItem[];
  };
}

export const getPostById = async (postId: string): Promise<Post> => {
  const response = await apiClient<{ data: { post: Post } }>(
    `/post/single/${postId}`,
    {
      method: "GET",
    },
  );
  return response.data.post;
};

export const getTrendingHashtags = async (): Promise<TrendItem[]> => {
  const response = await apiClient<TrendsApiResponse>("/post/trends");
  return response.data.trends;
};

export function getHomePosts(page: number = 1) {
  return apiClient<{ data: { posts: Post[] } }>("/post/home", {
    method: "GET",
    params: { page },
  });
}

export const getUserCommentedPosts = async (): Promise<Post[]> => {
  const response = await apiClient<{ data: { posts: Post[] } }>(
    `/post/commented`,
    {
      method: "GET",
    },
  );
  return response.data.posts;
};

export const getUserLikedPosts = async (): Promise<Post[]> => {
  const response = await apiClient<{ data: { posts: Post[] } }>(`/post/liked`, {
    method: "GET",
  });

  return response.data.posts;
};

export const getUserBookmarkedPosts = async (): Promise<Post[]> => {
  const response = await apiClient<{ data: { posts: Post[] } }>(
    `/post/bookmarked`,
    {
      method: "GET",
    },
  );
  return response.data.posts;
};

export const getUserPosts = async (
  id?: string | undefined,
): Promise<Post[]> => {
  const response = await apiClient<{ data: { posts: Post[] } }>(
    `/post/${id || ""}`,
    {
      method: "GET",
    },
  );
  return response.data.posts;
};

export const getExplorePosts = async (): Promise<Post[]> => {
  const response = await apiClient<{ data: { formattedPosts: Post[] } }>(
    `/post/explore`,
    {
      method: "GET",
    },
  );
  return response.data.formattedPosts;
};

export interface CreatePostPayload {
  content?: string;
  image?: File | null;
}

export const createPost = async (
  payload: FormData | CreatePostPayload,
): Promise<Post> => {
  // Convert plain object to FormData if needed so Multer/Cloudinary handles it consistently
  let body: FormData;

  if (payload instanceof FormData) {
    body = payload;
  } else {
    body = new FormData();
    if (payload.content) body.append("content", payload.content);
    if (payload.image) body.append("image", payload.image);
  }

  const res = await apiClient<{ status: string; data: { post: Post } }>(
    "/post/create",
    {
      method: "POST",
      data: body,
    },
  );

  return res.data.post;
};

export interface UpdatePostPayload {
  postId: string;
  content?: string;
  image?: File | null;
  removeImage?: boolean;
}

export const updatePost = async ({
  postId,
  content,
  image,
  removeImage,
}: UpdatePostPayload): Promise<Post> => {
  let data: FormData | { content?: string; removeImage?: boolean };

  if (image) {
    const formData = new FormData();
    if (content !== undefined) formData.append("content", content.trim());
    formData.append("image", image);
    data = formData;
  } else {
    data = {
      ...(content !== undefined && { content: content.trim() }),
      ...(removeImage && { removeImage: true }),
    };
  }

  const res = await apiClient<{ status: string; data: { post: Post } }>(
    `/post/${postId}`,
    {
      method: "PUT",
      data,
    },
  );

  return res.data.post;
};

export const deletePost = async (postId: string): Promise<void> => {
  await apiClient<void>(`/post/${postId}`, {
    method: "DELETE",
  });
};
