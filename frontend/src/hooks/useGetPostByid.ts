import { useQuery } from "@tanstack/react-query";
import { getPostById } from "../api/post.api";

export function useGetPostById(id: string) {
  return useQuery({
    queryKey: ["post", id],
    queryFn: () => getPostById(id),
    staleTime: 5 * 60 * 1000,
  });
}
