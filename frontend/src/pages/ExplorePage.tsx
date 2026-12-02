import React, { useMemo } from "react";
import { Search, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PostCard } from "../components/PostCard";
import { InfiniteListFooter } from "../components/InfiniteListFooter";
import { useExplorePosts } from "../hooks/useExplorePosts";
import { useInfiniteScrollTrigger } from "../hooks/useInfiniteScrollTrigger";
import { flattenUniqueById } from "../lib/pagination";

export const ExplorePage: React.FC = () => {
  const { searchQuery, setSearchQuery } = useApp();

  const {
    data: exploreData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useExplorePosts();

  const matchedPosts = useMemo(
    () => flattenUniqueById((exploreData?.pages ?? []).map((page) => page.posts)),
    [exploreData],
  );

  const { triggerIndex, setTriggerElement } = useInfiniteScrollTrigger({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    itemCount: matchedPosts.length,
  });
  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Search Header */}
      <div className="sticky top-0 lg:top-0 z-30 bg-surface/90 backdrop-blur-xl p-space-md border-b border-outline-variant/20">
        <div className="relative flex items-center mb-space-sm">
          <Search className="w-5 h-5 absolute left-4 text-on-surface-variant" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posts, #hashtags, or people"
            className="w-full bg-surface-container-low text-on-surface text-[15px] pl-11 pr-10 py-2.5 rounded-full border border-outline-variant/30 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-outline"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results / Feed */}
      <div className="flex flex-col border-t border-outline-variant/20">
        <div className="px-space-md py-space-sm text-[13px] font-semibold text-outline">
          {searchQuery ? `Matching results for "${searchQuery}"` : ""}
        </div>
        <div className="space-y-4">
          {matchedPosts.map((post, index) => (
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
          itemCount={matchedPosts.length}
          loadingLabel="Loading more posts..."
        />
      </div>
    </div>
  );
};
