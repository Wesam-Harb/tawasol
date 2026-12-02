import { useInfiniteQuery } from "@tanstack/react-query";
import { getUserPosts, POSTS_PAGE_SIZE } from "../api/post.api";
import { getNextPageParam } from "../lib/pagination";

export function useUserPosts(id?: string | undefined) {
  return useInfiniteQuery({
    queryKey: ["posts", "user", id],
    queryFn: ({ pageParam }) => getUserPosts(id, pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    // enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes: fresh enough so tab switches are instant
    gcTime: 10 * 60 * 1000, // Keep in memory for 10 minutes after leaving profile
  });
}
