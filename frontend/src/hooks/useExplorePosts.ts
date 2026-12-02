import { useInfiniteQuery } from "@tanstack/react-query";
import { getExplorePosts, POSTS_PAGE_SIZE } from "../api/post.api";
import { getNextPageParam } from "../lib/pagination";

export function useExplorePosts() {
  return useInfiniteQuery({
    queryKey: ["explore", "posts"],
    queryFn: ({ pageParam }) => getExplorePosts(pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
