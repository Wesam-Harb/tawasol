import { apiClient } from "./apiClient";

export const toggleFollow = async ({
  userId,
  isFollowed,
}: {
  userId: string;
  isFollowed: boolean;
}): Promise<void> => {
  if (isFollowed) {
    await apiClient(`/follow/${userId}`, { method: "DELETE" });
  } else {
    await apiClient(`/follow/${userId}`, { method: "POST" });
  }
};

export type FollowListUser = {
  fullName: string;
  username: string;
  image: string | null;
  bio: string | null;
  followersCount: number;
  _id: string;
  isFollowed: boolean;
};

interface FollowListResponse {
  status: string;
  results: number;
  data: {
    users: FollowListUser[];
  };
}

export const getMyFollowers = async (): Promise<FollowListUser[]> => {
  const res = await apiClient<FollowListResponse>("/follow/followers");
  return res.data.users;
};

export const getMyFollowing = async (): Promise<FollowListUser[]> => {
  const res = await apiClient<FollowListResponse>("/follow/following");
  return res.data.users;
};
