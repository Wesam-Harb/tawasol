export type Page =
  | "home"
  | "explore"
  | "notifications"
  | "bookmarks"
  | "profile"
  | "settings"
  | "auth";

export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  banner?: string;
  bio?: string;
  location?: string;
  website?: string;
  joined?: string;
  verified?: boolean;
  isPro?: boolean;
  followingCount: number;
  followersCount: number;
  postsCount: number;
}

export interface Post {
  _id: string;
  user: {
    _id: string;
    username: string;
    image: string;
  };
  content: string;
  isLiked: boolean;
  isBookmarked: boolean;
  image: string;
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationResponse {
  status: string;
  data: NotificationData[];
}

export interface NotificationData {
  _id: string;
  from: From;
  to: string;
  type: string;
  post: NotificationPost;
  comment: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface From {
  _id: string;
  username: string;
  fullName: string;
  image: string;
}

export interface NotificationPost {
  _id: string;
  content: string;
  image: string;
}

export interface TrendingTopic {
  category: string;
  tag: string;
  postsCount: string;
}

export interface FollowSuggestion {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  initials?: string;
  bgGradient?: string;
  isFollowing?: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface Comment {
  _id: string;
  user: { _id: string; username: string; image: string };
  post: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
