import { useQuery } from "@tanstack/react-query";
import { getUserBookmarkedPosts } from "../api/post.api";

export function useBookmarkedPosts() {
  return useQuery({
    queryKey: ["bookmarked", "posts"],
    queryFn: getUserBookmarkedPosts,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
