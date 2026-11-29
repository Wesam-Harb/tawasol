// src/hooks/useGetWhoToFollow.ts
import { useQuery } from "@tanstack/react-query";
import { getFollowSuggestions } from "../api/user.api";

export const WHO_TO_FOLLOW_KEY = ["whoToFollow"] as const;

export function useWhoToFollow() {
  return useQuery({
    queryKey: WHO_TO_FOLLOW_KEY,
    queryFn: getFollowSuggestions,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
