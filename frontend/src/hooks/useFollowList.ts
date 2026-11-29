import { useQuery } from "@tanstack/react-query";
import { getMyFollowers, getMyFollowing } from "../api/follow.api";

export const MY_FOLLOWERS_KEY = ["follow", "followers"] as const;
export const MY_FOLLOWING_KEY = ["follow", "following"] as const;

export function useMyFollowers(enabled: boolean = true) {
  return useQuery({
    queryKey: MY_FOLLOWERS_KEY,
    queryFn: getMyFollowers,
    enabled,
  });
}

export function useMyFollowing(enabled: boolean = true) {
  return useQuery({
    queryKey: MY_FOLLOWING_KEY,
    queryFn: getMyFollowing,
    enabled,
  });
}
