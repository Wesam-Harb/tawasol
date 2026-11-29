import { useQuery } from "@tanstack/react-query";
import { getTrendingHashtags } from "../api/post.api";

export function useTrends() {
  return useQuery({
    queryKey: ["trends", "posts"],
    queryFn: getTrendingHashtags,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
