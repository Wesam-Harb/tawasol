import React from "react";
import { Bookmark } from "lucide-react";
import { PostCard } from "../components/PostCard";
import { useBookmarkedPosts } from "../hooks/useBookmarkedPosts";
export const BookmarksPage: React.FC = () => {
  const bookmarkedPosts = useBookmarkedPosts().data || [];

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Bookmarks List */}
      <div className="flex flex-col">
        {bookmarkedPosts.length > 0 ? (
          <div className="flex flex-col gap-4">
            {bookmarkedPosts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="py-space-xl flex flex-col items-center justify-center text-center px-space-md text-on-surface-variant">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-outline mb-3">
              <Bookmark className="w-7 h-7" />
            </div>
            <p className="text-[18px] font-bold text-on-surface">
              Save pulses for later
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
