// src/api/auth.api.ts
import { apiClient } from "./apiClient";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "../types/auth";

export const registerUser = async (payload: RegisterPayload): Promise<User> => {
  const res = await apiClient<AuthResponse>("/user/register", {
    method: "POST",
    data: payload,
  });
  return res.data.user;
};

export const loginUser = async (payload: LoginPayload): Promise<User> => {
  const res = await apiClient<AuthResponse>("/user/login", {
    method: "POST",
    data: payload,
  });
  return res.data.user;
};

export const logoutUser = async (): Promise<void> => {
  await apiClient("/user/logout", {
    method: "POST",
  });
};

/**
 * Checks token validity and returns the authenticated user profile.
 * If the HTTP-only cookie is missing or expired, the backend throws a 401.
 */
export const getMe = async (): Promise<User> => {
  const res = await apiClient<AuthResponse>("/user/me");
  return res.data.user;
};
