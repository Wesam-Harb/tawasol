import type { User } from "../types/auth";
import { apiClient } from "./apiClient";

export const getFollowSuggestions = async () => {
  const response = await apiClient<{ data: { users: User[] } }>(
    "/user/followSuggestions",
  );
  return response.data.users;
};

export const updateUserProfile = async (
  formDataOrJson: FormData | Partial<User>,
): Promise<User> => {
  const res = await apiClient<{ status: string; data: { user: User } }>(
    "/user/profile",
    {
      method: "PUT",
      data: formDataOrJson,
    },
  );
  return res.data.user;
};

export const getUserProfile = async (userId: string): Promise<User> => {
  const res = await apiClient<{ status: string; data: { user: User } }>(
    `/user/${userId}`,
  );
  return res.data.user;
};
