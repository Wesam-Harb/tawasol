import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "../api/user.api";

export function useGetUserById(userId: string) {
  return useQuery({
    queryKey: ["userProfile", userId],
    queryFn: () => getUserProfile(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
