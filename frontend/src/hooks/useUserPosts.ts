import { useQuery } from "@tanstack/react-query";
import { getUserPosts } from "../api/post.api";

export function useUserPosts(id?: string | undefined) {
  return useQuery({
    queryKey: ["posts", "user", id],
    queryFn: () => getUserPosts(id),
    // enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes: fresh enough so tab switches are instant
    gcTime: 10 * 60 * 1000, // Keep in memory for 10 minutes after leaving profile
  });
}
