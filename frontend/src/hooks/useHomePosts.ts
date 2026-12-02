import { useInfiniteQuery } from "@tanstack/react-query";
import { getHomePosts, POSTS_PAGE_SIZE } from "../api/post.api";
import { getNextPageParam } from "../lib/pagination";

export function useHomePosts() {
  return useInfiniteQuery({
    queryKey: ["posts", "home"],
    queryFn: ({ pageParam }) => getHomePosts(pageParam, POSTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
  });
}
