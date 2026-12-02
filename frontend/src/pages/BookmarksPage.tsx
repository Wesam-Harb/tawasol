import React, { useMemo } from "react";
import { Bookmark } from "lucide-react";
import { PostCard } from "../components/PostCard";
import { InfiniteListFooter } from "../components/InfiniteListFooter";
import { useBookmarkedPosts } from "../hooks/useBookmarkedPosts";
import { useInfiniteScrollTrigger } from "../hooks/useInfiniteScrollTrigger";
import { flattenUniqueById } from "../lib/pagination";

export const BookmarksPage: React.FC = () => {
  const {
    data: bookmarksData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useBookmarkedPosts();

  const bookmarkedPosts = useMemo(
    () =>
      flattenUniqueById((bookmarksData?.pages ?? []).map((page) => page.posts)),
    [bookmarksData],
  );

  const { triggerIndex, setTriggerElement } = useInfiniteScrollTrigger({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    itemCount: bookmarkedPosts.length,
  });

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Bookmarks List */}
      <div className="flex flex-col">
        {bookmarkedPosts.length > 0 ? (
          <>
            <div className="flex flex-col gap-4">
              {bookmarkedPosts.map((post, index) => (
                <div
                  key={post._id}
                  ref={index === triggerIndex ? setTriggerElement : undefined}
                >
                  <PostCard post={post} />
                </div>
              ))}
            </div>
            <InfiniteListFooter
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              itemCount={bookmarkedPosts.length}
              loadingLabel="Loading more bookmarks..."
            />
          </>
        ) : (
          <div className="py-space-xl flex flex-col items-center justify-center text-center px-space-md text-on-surface-variant">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-outline mb-3">
              <Bookmark className="w-7 h-7" />
            </div>
            <p className="text-[18px] font-bold text-on-surface">
              Save posts for later
            </p>
            <p className="text-[13px] text-outline max-w-xs mt-1">
              Don’t let the good ones fly away! Tap the bookmark icon on any
              post to stash it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
