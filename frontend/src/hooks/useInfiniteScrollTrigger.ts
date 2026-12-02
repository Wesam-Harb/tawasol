import { useCallback, useEffect, useRef } from "react";

interface UseInfiniteScrollTriggerOptions {
  hasNextPage?: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  itemCount: number;
  /** Number of items remaining from the end when the next page load triggers. */
  remainingItemsThreshold?: number;
}

/**
 * Observes the item `remainingItemsThreshold` positions from the end of a list
 * (default: 3 items left) and triggers `fetchNextPage` when it enters the viewport.
 */
export function useInfiniteScrollTrigger({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  itemCount,
  remainingItemsThreshold = 3,
}: UseInfiniteScrollTriggerOptions) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);

  const triggerIndex =
    itemCount > 0 ? Math.max(0, itemCount - remainingItemsThreshold) : -1;

  const setTriggerElement = useCallback((node: HTMLElement | null) => {
    targetRef.current = node;
  }, []);

  useEffect(() => {
    observerRef.current?.disconnect();

    const node = targetRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, itemCount, triggerIndex]);

  return { triggerIndex, setTriggerElement };
}
