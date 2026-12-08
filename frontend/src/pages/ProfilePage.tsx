import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ArrowLeft,
  Search,
  Share2,
  Bell,
  BellRing,
  Calendar,
  Inbox,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { PostCard } from "../components/PostCard";
import { InfiniteListFooter } from "../components/InfiniteListFooter";
import { useAuthUser } from "../hooks/useAuth";
import { useUserPosts } from "../hooks/useUserPosts";
import { useLikedPosts, useCommentedPosts } from "../hooks/useUserInteractions";
import { useInfiniteScrollTrigger } from "../hooks/useInfiniteScrollTrigger";
import { flattenUniqueById } from "../lib/pagination";
export const ProfilePage: React.FC = () => {
  const { setIsEditProfileModalOpen } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"posts" | "comments" | "likes">(
    "posts",
  );
  const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);

  const user = useAuthUser().data;
  const tabs: Array<{
    id: "posts" | "comments" | "likes";
    label: string;
  }> = [
    { id: "posts", label: "Posts" },
    { id: "comments", label: "Comments" },
    { id: "likes", label: "Likes" },
  ];

  // Paginated feeds per profile tab
  const userPostsQuery = useUserPosts();
  const likedPostsQuery = useLikedPosts();
  const commentedPostsQuery = useCommentedPosts();

  const activeQuery =
    activeTab === "posts"
      ? userPostsQuery
      : activeTab === "comments"
        ? commentedPostsQuery
        : likedPostsQuery;

  const activePosts = useMemo(
    () =>
      flattenUniqueById(
        (activeQuery.data?.pages ?? []).map((page) => page.posts),
      ),
    [activeQuery.data],
  );

  const { triggerIndex, setTriggerElement } = useInfiniteScrollTrigger({
    hasNextPage: activeQuery.hasNextPage,
    isFetchingNextPage: activeQuery.isFetchingNextPage,
    fetchNextPage: activeQuery.fetchNextPage,
    itemCount: activePosts.length,
  });

  const handleShareProfile = () => {
    if (!user) return;
    navigator.clipboard.writeText(`https://pulse.social/${user.username}`);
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

          {/* Action Buttons */}
          <div className="flex items-center gap-space-xs mb-1">
            <button
              onClick={() => setIsFollowingAuthor(!isFollowingAuthor)}
              aria-label="Follow or notify"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high border border-outline-variant/30 transition-colors cursor-pointer"
            >
              {isFollowingAuthor ? (
                <BellRing className="w-4 h-4 text-primary" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => setIsEditProfileModalOpen(true)}
              className="px-space-md py-1.5 rounded-full bg-surface-container-high text-on-surface text-[14px] font-semibold hover:bg-surface-variant border border-outline-variant/40 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Metadata Section */}
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-xs flex-wrap">
            <h1 className="text-[24px] font-bold text-on-surface leading-tight tracking-tight">
              {user?.fullName}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="text-[15px]">@{user?.username}</span>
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
            <button
              onClick={() => navigate("/profile/following")}
              className="flex items-center gap-1 hover:underline group cursor-pointer"
            >
              <span className="text-[14px] font-bold text-on-surface tabular-nums">
                {user?.followingCount}
              </span>
              <span className="text-[13px] text-on-surface-variant group-hover:text-on-surface">
                Following
              </span>
            </button>
            <button
              onClick={() => navigate("/profile/followers")}
              className="flex items-center gap-1 hover:underline group cursor-pointer"
            >
              <span className="text-[14px] font-bold text-on-surface tabular-nums">
                {user?.followersCount}
              </span>
              <span className="text-[13px] text-on-surface-variant group-hover:text-on-surface">
                Followers
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex border-b border-outline-variant/30 bg-surface/40 backdrop-blur-sm sticky top-14 z-20 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 min-w-19 py-3.5 text-center text-[14px] transition-colors cursor-pointer hover:bg-surface-container-high/40 ${
                isActive
                  ? "font-bold text-on-surface"
                  : "font-medium text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feed Container */}
      <div className="flex flex-col">
        {activePosts.length > 0 ? (
          <>
            {activePosts.map((post, index) => (
              <div
                key={post._id}
                ref={index === triggerIndex ? setTriggerElement : undefined}
              >
                <PostCard post={post} />
              </div>
            ))}
            <InfiniteListFooter
              isFetchingNextPage={activeQuery.isFetchingNextPage}
              hasNextPage={activeQuery.hasNextPage}
              itemCount={activePosts.length}
              loadingLabel="Loading more posts..."
            />
          </>
        ) : (
          <div className="py-space-xl flex flex-col items-center justify-center text-center px-space-md text-on-surface-variant">
            <Inbox className="w-9 h-9 text-outline mb-2" />
            <p className="text-[17px] font-bold text-on-surface">
              No {activeTab} yet
            </p>
            <p className="text-[13px] text-outline mt-1">
              Posts and interactions will show up here as they occur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
