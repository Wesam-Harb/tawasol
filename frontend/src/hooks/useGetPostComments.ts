import { useQuery } from "@tanstack/react-query";
import { getPostComments } from "../api/interactions.api";

export function useGetPostComments(postId: string) {
  return useQuery({
    queryKey: ["postComments", postId],
    queryFn: () => getPostComments(postId),
  });
}
