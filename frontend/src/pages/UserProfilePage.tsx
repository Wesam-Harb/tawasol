import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Check,
  ArrowLeft,
  Search,
  Share2,
  Calendar,
  Inbox,
} from "lucide-react";
import { PostCard } from "../components/PostCard";
import { InfiniteListFooter } from "../components/InfiniteListFooter";
import { useUserPosts } from "../hooks/useUserPosts";
import { useGetUserById } from "../hooks/useGetUserById";
import { useFollowUser } from "../hooks/useFollowUser";
import { useInfiniteScrollTrigger } from "../hooks/useInfiniteScrollTrigger";
import { flattenUniqueById } from "../lib/pagination";
export const UserProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [showShareToast, setShowShareToast] = useState(false);
  const { data: user } = useGetUserById(id || "");
  const { mutate: handleToggleFollow, isPending: isFollowPending } =
    useFollowUser();

  // Paginated posts for profile
  const {
    data: userPostsData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useUserPosts(user?._id);

  const profilePosts = useMemo(
    () =>
      flattenUniqueById((userPostsData?.pages ?? []).map((page) => page.posts)),
    [userPostsData],
  );

  const { triggerIndex, setTriggerElement } = useInfiniteScrollTrigger({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    itemCount: profilePosts.length,
  });

  const handleShareProfile = () => {
    navigator.clipboard.writeText(`https://pulse.social/${user?._id}`);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2000);
  };

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background relative">
      {/* Toast */}
      {showShareToast && (
        <div className="fixed top-18 right-8 z-50 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-fixed text-[12px] font-bold shadow-lg flex items-center gap-1.5 animate-fadeIn">
          <Check className="w-4 h-4" />
          <span>Profile link copied</span>
        </div>
      )}

      {/* Sticky Context Header */}
      <div className="sticky top-0 lg:top-0 z-30 flex items-center justify-between px-space-md h-14 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/20">
        <div className="flex items-center gap-space-md min-w-0">
          <button
            onClick={() => navigate("/")}
            aria-label="Go Back"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-space-xs">
          <button
            onClick={() => navigate("/explore")}
            aria-label="Search posts"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={handleShareProfile}
            aria-label="Share profile"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Profile Banner */}
      <div className="relative w-full h-48 sm:h-56 bg-surface-container-lowest overflow-hidden">
        {user?.coverImage && (
          <img
            src={user?.coverImage}
            alt="Profile banner"
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      </div>

      {/* Profile Avatar & Action Bar */}
      <div className="px-space-md relative flex flex-col pb-space-md">
        <div className="flex items-end justify-between -mt-16 sm:-mt-20 mb-space-sm">
          {/* Avatar with Live Indicator */}
          <div className="relative group">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-surface border border-outline-variant">
              {user?.image ? (
                <img
                  src={user?.image}
                  alt={user?.fullName}
                  className="w-full h-full rounded-full object-cover bg-surface-container-high"
                />
              ) : (
                <div
                  className={`w-full h-full rounded-full  flex items-center justify-center font-bold text-4xl shadow-sm ${"bg-surface-container-highest text-primary"}`}
                >
                  {user?.username.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <span
              className="absolute bottom-2 right-2 w-4 h-4 rounded-full bg-success border-2 border-background"
              title="Online now"
            />
          </div>
        </div>

        {/* Metadata Section */}
        <div className="flex flex-col gap-space-xs">
          <div className="flex justify-between">
            <div>
              <div className="flex items-center gap-space-xs flex-wrap">
                <h1 className="text-[24px] font-bold text-on-surface leading-tight tracking-tight">
                  {user?.fullName}
                </h1>
              </div>

              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="text-[15px]">@{user?.username}</span>
              </div>
            </div>
            <button
              type="button"
              disabled={isFollowPending}
              onClick={() =>
                handleToggleFollow({
                  userId: user?._id ?? "",
                  isFollowed: Boolean(user?.isFollowed),
                })
              }
              className={`px-space-md py-1 rounded-full text-[14px] font-bold transition-all shrink-0 cursor-pointer ${
                user?.isFollowed
                  ? "bg-surface-container text-on-surface hover:bg-surface-container-high border border-outline-variant/40"
                  : "bg-primary text-on-primary hover:bg-[#1D4ED8] active:scale-95 shadow-sm"
              }`}
            >
              {user?.isFollowed ? "Following" : "Follow"}
            </button>
          </div>
          <p className="text-[15px] text-on-surface mt-space-xs leading-relaxed max-w-xl">
            {user?.bio}
          </p>

          {/* Meta Info Row */}
          <div className="flex flex-wrap items-center gap-x-space-md gap-y-2 mt-space-xs text-on-surface-variant text-[13px]">
            {user?.createdAt && (
              <div className="flex items-center gap-1.5 text-outline">
                Joined At
                <Calendar className="w-4 h-4" />
                <span>{user?.createdAt.toString().split("T")[0]}</span>
              </div>
            )}
          </div>

          {/* Social Metrics */}
          <div className="flex items-center gap-space-lg mt-space-xs pt-1">
            <div className="flex items-center gap-1 hover:underline group cursor-pointer">
              <span className="text-[14px] font-bold text-on-surface tabular-nums">
                {user?.followingCount}
              </span>
              <span className="text-[13px] text-on-surface-variant group-hover:text-on-surface">
                Following
              </span>
            </div>
            <div className="flex items-center gap-1 hover:underline group cursor-pointer">
              <span className="text-[14px] font-bold text-on-surface tabular-nums">
                {user?.followersCount}
              </span>
              <span className="text-[13px] text-on-surface-variant group-hover:text-on-surface">
                Followers
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Feed Container */}
      <div className="flex flex-col">
        {profilePosts.length > 0 ? (
          <>
            {profilePosts.map((post, index) => (
              <div
                key={post._id}
                ref={index === triggerIndex ? setTriggerElement : undefined}
              >
                <PostCard post={post} />
              </div>
            ))}
            <InfiniteListFooter
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              itemCount={profilePosts.length}
              loadingLabel="Loading more posts..."
            />
          </>
        ) : (
          <div className="py-space-xl flex flex-col items-center justify-center text-center px-space-md text-on-surface-variant">
            <Inbox className="w-9 h-9 text-outline mb-2" />
            <p className="text-[17px] font-bold text-on-surface">No posts</p>
            <p className="text-[13px] text-outline mt-1">
              Posts and interactions will show up here as they occur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
