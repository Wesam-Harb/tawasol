import { useInfiniteQuery } from "@tanstack/react-query";
import { COMMENTS_PAGE_SIZE, getPostComments } from "../api/interactions.api";
import { getNextPageParam } from "../lib/pagination";

export function useGetPostComments(postId: string) {
  return useInfiniteQuery({
    queryKey: ["postComments", postId],
    queryFn: ({ pageParam }) =>
      getPostComments(postId, pageParam, COMMENTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
    enabled: Boolean(postId),
  });
}
