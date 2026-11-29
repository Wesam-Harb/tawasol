import { useQuery } from "@tanstack/react-query";
import { getExplorePosts } from "../api/post.api";

export function useExplorePosts() {
  return useQuery({
    queryKey: ["explore", "posts"],
    queryFn: getExplorePosts,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
