import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Globe, Image as ImageIcon, Loader2, X } from "lucide-react";
import { PostCard } from "../components/PostCard";
import { InfiniteListFooter } from "../components/InfiniteListFooter";
import { useAuthUser } from "../hooks/useAuth";
import { useCreatePost } from "../hooks/useCreatePost";
import { useWhoToFollow } from "../hooks/useGetWhoToFollow";
import type { User } from "../types/auth";
import { useFollowUser } from "../hooks/useFollowUser";
import { useHomePosts } from "../hooks/useHomePosts";
import { useInfiniteScrollTrigger } from "../hooks/useInfiniteScrollTrigger";
import { flattenUniqueById } from "../lib/pagination";

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [composerText, setComposerText] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const mediaInputRef = useRef<HTMLInputElement>(null);

  const user = useAuthUser().data;
  const { mutate: publishPost, isPending } = useCreatePost();
  const { data: followSuggestions = [] } = useWhoToFollow();

  const { mutate: handleToggleFollow, isPending: isFollowPending } =
    useFollowUser();

  const {
    data: homePostsData,
    isLoading: isFeedLoading,
    isError: isFeedError,
    refetch: refetchFeed,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useHomePosts();

  const posts = useMemo(
    () =>
      flattenUniqueById((homePostsData?.pages ?? []).map((page) => page.posts)),
    [homePostsData],
  );

  const { triggerIndex, setTriggerElement } = useInfiniteScrollTrigger({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    itemCount: posts.length,
  });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim()) return;

    publishPost(
      { content: composerText.trim(), image: selectedMedia },
      {
        onSuccess: () => {
          setComposerText("");
          removeSelectedMedia();
        },
      },
    );
    setComposerText("");
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    // Revoke previous preview URL if replacing an image
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedMedia(file);
    setPreviewUrl(URL.createObjectURL(file));

    // Reset input value so selecting the same file again triggers onChange
    e.target.value = "";
  };

  const removeSelectedMedia = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedMedia(null);
    setPreviewUrl(null);
  };

  type Suggestion = User & { isFollowed: boolean };

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Main Composer Box */}
      <div className="p-space-md bg-surface-container-lowest flex flex-col gap-space-sm relative border-b border-outline-variant/30">
        <div className="flex gap-space-sm">
          {user?.image ? (
            <img
              src={user?.image}
              alt={user?.fullName}
              className="w-10 h-10 rounded-full object-cover shrink-0 shadow-md ring-1 ring-primary/40"
            />
          ) : (
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 shadow-sm ${"bg-surface-container-highest text-primary"}`}
            >
              {user?.username.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="flex-1 flex flex-col">
            <textarea
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder="What's happening?"
              rows={2}
              className="w-full bg-transparent text-on-surface placeholder:text-outline text-[16px] resize-none focus:outline-none py-1"
            />

            {selectedMedia && (
              <div className="relative mt-space-xs rounded-xl overflow-hidden bg-surface-container w-full h-36 max-w-sm group border border-outline-variant/20 shadow-sm">
                <img
                  src={previewUrl ?? ""}
                  alt={`${previewUrl} preview`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-surface-container-lowest/80 via-transparent to-black/30" />
                <button
                  type="button"
                  onClick={removeSelectedMedia}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface/80 backdrop-blur-md text-on-surface flex items-center justify-center hover:bg-surface-container-highest transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Composer Controls */}
        <div className="flex items-center justify-between pt-space-xs pl-12">
          <div className="flex items-center gap-1 text-primary-container">
            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
              title="Add media"
            >
              <ImageIcon className="w-4 h-4" />
            </button>
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*"
              onChange={handleMediaChange}
              className="hidden"
            />
          </div>

          <div className="flex items-center gap-space-sm">
            {/* Progress circle meter */}

            <button
              type="button"
              onClick={handleCreatePost}
              disabled={!composerText.trim() || isPending}
              className="px-space-md py-1.5 rounded-xl bg-primary text-on-primary text-[14px] font-semibold shadow-sm hover:bg-[#1D4ED8] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Posting" : "Post"}
            </button>
          </div>
        </div>
      </div>

      {/* Who to follow widget */}
      <div className="xl:hidden bg-surface-container-low p-space-md border border-outline-variant/20 shadow-sm ">
        <h2 className="text-[20px] font-bold text-on-surface mb-space-sm tracking-tight">
          Who to follow
        </h2>
        <div className="flex gap-space-md">
          {(followSuggestions as Suggestion[]).map((suggestion) => (
            <div
              key={suggestion._id}
              className="flex flex-col gap-2 items-center justify-between"
            >
              <Link
                to={`/user/${suggestion._id}`}
                className="flex flex-col items-center gap-space-sm overflow-hidden min-w-0"
              >
                {suggestion.image ? (
                  <img
                    src={suggestion.image}
                    alt={suggestion.username}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 shadow-sm bg-surface-container-highest text-primary">
                    {suggestion.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col truncate">
                  <span className="text-[14px] font-bold text-on-surface hover:underline cursor-pointer truncate">
                    {suggestion.username}
                  </span>
                </div>
              </Link>

              <button
                type="button"
                disabled={isFollowPending}
                onClick={() =>
                  handleToggleFollow({
                    userId: suggestion._id,
                    isFollowed: Boolean(suggestion.isFollowed),
                  })
                }
                className={`px-space-md py-1 rounded-full text-[14px] font-bold transition-all shrink-0 cursor-pointer ${
                  suggestion.isFollowed
                    ? "bg-surface-container text-on-surface hover:bg-surface-container-high border border-outline-variant/40"
                    : "bg-primary text-on-primary hover:bg-[#1D4ED8] active:scale-95 shadow-sm"
                }`}
              >
                {suggestion.isFollowed ? "Following" : "Follow"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Posts Stream */}
      {isFeedLoading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-space-xl text-sm text-on-surface-variant bg-surface border-b border-outline-variant/30"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading feed...</span>
        </div>
      ) : isFeedError ? (
        <section
          role="alert"
          className="flex flex-col items-center justify-center px-space-md py-space-xl text-center bg-surface border-b border-outline-variant/30"
        >
          <AlertCircle className="w-10 h-10 text-error mb-space-sm" />
          <h2 className="text-lg font-bold text-on-surface">
            Failed to load feed
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-on-surface-variant">
            Something went wrong while loading your posts.
          </p>
          <button
            type="button"
            onClick={() => refetchFeed()}
            className="mt-space-md rounded-xl bg-primary px-space-md py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            Retry
          </button>
        </section>
      ) : posts.length === 0 ? (
        <section className="flex flex-col items-center justify-center px-space-md py-space-xl text-center bg-surface border-b border-outline-variant/30">
          <Globe className="w-10 h-10 text-primary-container mb-space-sm" />
          <h2 className="text-lg font-bold text-on-surface">
            You&apos;re new to Tawasol
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-on-surface-variant">
            Follow some users to fill your home feed with content you care
            about.
          </p>
          <button
            type="button"
            onClick={() => navigate("/explore")}
            className="mt-space-md rounded-xl bg-primary px-space-md py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            Explore users
          </button>
        </section>
      ) : (
        <div className="flex flex-col">
          {posts.map((post, index) => (
            <div
              key={post._id}
              ref={index === triggerIndex ? setTriggerElement : undefined}
            >
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination Status */}
      <InfiniteListFooter
        isFetchingNextPage={isFetchingNextPage}
        hasNextPage={hasNextPage}
        itemCount={posts.length}
        loadingLabel="Loading more posts..."
      />
    </div>
  );
};
