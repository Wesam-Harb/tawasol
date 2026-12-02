import { useInfiniteQuery } from "@tanstack/react-query";
import { getUserBookmarkedPosts, POSTS_PAGE_SIZE } from "../api/post.api";
import { getNextPageParam } from "../lib/pagination";

export function useBookmarkedPosts() {
  return useInfiniteQuery({
    queryKey: ["bookmarked", "posts"],
    queryFn: ({ pageParam }) =>
      getUserBookmarkedPosts(pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
