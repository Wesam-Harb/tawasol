import { http, HttpResponse } from "msw";
import type { Post } from "../types";
import type { User } from "../types/auth";
import type { FollowListUser } from "../api/follow.api";

export const mockCurrentUser: User = {
  _id: "user-1",
  username: "alice",
  email: "alice@example.com",
  password: "",
  fullName: "Alice Johnson",
  image: "https://example.com/alice.png",
  bio: "Building on Tawasol",
  coverImage: "",
  followersCount: 10,
  followingCount: 5,
  createdAt: new Date("2025-01-01T00:00:00.000Z"),
  updatedAt: new Date("2025-01-01T00:00:00.000Z"),
};

export const mockFeedPost: Post = {
  _id: "post-1",
  user: {
    _id: "user-2",
    username: "bob_dev",
    image: "https://example.com/bob.png",
  },
  content: "Hello from the Tawasol feed!",
  isLiked: false,
  isBookmarked: false,
  image: "",
  hashtags: [],
  likesCount: 5,
  commentsCount: 2,
  createdAt: new Date("2025-02-01T12:00:00.000Z"),
  updatedAt: new Date("2025-02-01T12:00:00.000Z"),
};

export const mockFollowerUser: FollowListUser = {
  _id: "user-2",
  fullName: "Bob Developer",
  username: "bob_dev",
  image: null,
  bio: "TypeScript enthusiast",
  followersCount: 12,
  isFollowed: false,
};

export const handlers = [
  http.get("*/api/v1/user/me", () => {
    return HttpResponse.json({
      status: "success",
      data: { user: mockCurrentUser },
    });
  }),

  http.get("*/api/v1/user/followSuggestions", () => {
    return HttpResponse.json({
      status: "success",
      data: { users: [] },
    });
  }),

  http.get("*/api/v1/post/home", () => {
    return HttpResponse.json({
      status: "success",
      results: 1,
      data: { posts: [mockFeedPost] },
      pagination: {
        page: 1,
        limit: 15,
        total: 1,
        totalPages: 1,
        hasMore: false,
      },
    });
  }),

  http.post("*/api/v1/post/create", async ({ request }) => {
    const formData = await request.formData();
    const content = String(formData.get("content") ?? "");
    return HttpResponse.json(
      {
        status: "success",
        data: {
          post: {
            ...mockFeedPost,
            _id: "post-new",
            content,
            user: {
              _id: mockCurrentUser._id,
              username: mockCurrentUser.username,
              image: mockCurrentUser.image,
            },
          },
        },
      },
      { status: 201 },
    );
  }),

  http.post("*/api/v1/like/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),

  http.delete("*/api/v1/like/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),

  http.post("*/api/v1/bookmark/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),

  http.delete("*/api/v1/bookmark/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),

  http.get("*/api/v1/follow/followers", () => {
    return HttpResponse.json({
      status: "success",
      results: 1,
      data: { users: [mockFollowerUser] },
    });
  }),

  http.get("*/api/v1/follow/following", () => {
    return HttpResponse.json({
      status: "success",
      results: 0,
      data: { users: [] },
    });
  }),

  http.post("*/api/v1/follow/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),

  http.delete("*/api/v1/follow/:id", () => {
    return HttpResponse.json({ status: "success" });
  }),
];
