import type { PaginationMeta } from "../types";

/** Resolves the next page number for React Query infinite queries. */
export const getNextPageParam = <T extends { pagination: PaginationMeta }>(
  lastPage: T,
) => (lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined);

/** Flattens paginated arrays while preserving order and removing duplicate IDs across page shifts. */
export function flattenUniqueById<T extends { _id: string }>(
  lists: T[][],
): T[] {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const list of lists) {
    for (const item of list) {
      if (!seen.has(item._id)) {
        seen.add(item._id);
        result.push(item);
      }
    }
  }

  return result;
}
