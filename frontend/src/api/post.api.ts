// src/api/post.api.ts
import type { PaginationMeta, Post } from "../types";
import { apiClient } from "./apiClient";

export const POSTS_PAGE_SIZE = 15;

export interface PaginatedPostsResponse {
  posts: Post[];
  pagination: PaginationMeta;
}

const normalizePagination = (
  pagination: PaginationMeta | undefined,
  page: number,
  limit: number,
  itemCount: number,
): PaginationMeta =>
  pagination ?? {
    page,
    limit,
    total: itemCount,
    totalPages: itemCount < limit ? page : page + 1,
    hasMore: itemCount === limit,
  };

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

export const getHomePosts = async (
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { posts: Post[] };
    pagination?: PaginationMeta;
  }>("/post/home", {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.posts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.posts.length,
    ),
  };
};

export const getUserCommentedPosts = async (
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { posts: Post[] };
    pagination?: PaginationMeta;
  }>(`/post/commented`, {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.posts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.posts.length,
    ),
  };
};

export const getUserLikedPosts = async (
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { posts: Post[] };
    pagination?: PaginationMeta;
  }>(`/post/liked`, {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.posts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.posts.length,
    ),
  };
};

export const getUserBookmarkedPosts = async (
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { posts: Post[] };
    pagination?: PaginationMeta;
  }>(`/post/bookmarked`, {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.posts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.posts.length,
    ),
  };
};

export const getUserPosts = async (
  id?: string | undefined,
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { posts: Post[] };
    pagination?: PaginationMeta;
  }>(`/post/${id || ""}`, {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.posts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.posts.length,
    ),
  };
};

export const getExplorePosts = async (
  page: number = 1,
  limit: number = POSTS_PAGE_SIZE,
): Promise<PaginatedPostsResponse> => {
  const response = await apiClient<{
    data: { formattedPosts: Post[] };
    pagination?: PaginationMeta;
  }>(`/post/explore`, {
    method: "GET",
    params: { page, limit },
  });
  return {
    posts: response.data.formattedPosts,
    pagination: normalizePagination(
      response.pagination,
      page,
      limit,
      response.data.formattedPosts.length,
    ),
  };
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
