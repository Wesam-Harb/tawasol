// src/types/auth.ts
export interface User {
  _id: string;
  username: string;
  email: string;
  password: string;
  fullName: string;
  image: string;
  bio: string;
  coverImage: string;
  followersCount: number;
  followingCount: number;
  createdAt: Date;
  updatedAt: Date;
  isFollowed?: boolean; // Optional property to indicate if the user is followed by the current user
}

export interface AuthResponse {
  status: string;
  data: {
    user: User;
  };
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  email: string;
  password: string;
  image?: File;
  coverImage?: File;
}

export interface LoginPayload {
  email: string;
  password: string;
}
