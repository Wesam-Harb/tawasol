import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, UserCheck, UserPlus, Users, X } from "lucide-react";
import { useAuthUser } from "../hooks/useAuth";
import { useMyFollowers, useMyFollowing } from "../hooks/useFollowList";
import { useFollowUser } from "../hooks/useFollowUser";

interface FollowListPageProps {
  defaultTab: "following" | "followers";
}

export const FollowListPage: React.FC<FollowListPageProps> = ({
  defaultTab,
}) => {
  const navigate = useNavigate();
  const { data: currentUser } = useAuthUser();

  const activeTab = defaultTab;
  const [query, setQuery] = useState("");
  const [hoveredUnfollowId, setHoveredUnfollowId] = useState<string | null>(
    null,
  );

  // Fetch followers (also used to detect "Follows you" on the Following tab)
  const { data: followersList = [], isLoading: isLoadingFollowers } =
    useMyFollowers(true);
  const { data: followingList = [], isLoading: isLoadingFollowing } =
    useMyFollowing(activeTab === "following");

  const { mutate: toggleFollow, isPending: isFollowPending } = useFollowUser();

  const handleSwitchTab = (tab: "following" | "followers") => {
    if (tab === activeTab) return;
    setQuery("");
    navigate(`/profile/${tab}`, { replace: true });
  };

  const handleToggleFollow = (userId: string, currentlyFollowed: boolean) => {
    if (isFollowPending) return;
    toggleFollow({
      userId,
      isFollowed: currentlyFollowed,
    });
  };

  const followerIdSet = useMemo(
    () => new Set(followersList.map((u) => u._id)),
    [followersList],
  );

  const baseList = activeTab === "following" ? followingList : followersList;
  const isLoading =
    activeTab === "following" ? isLoadingFollowing : isLoadingFollowers;

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseList;

    return baseList.filter(
      (user) =>
        user.fullName?.toLowerCase().includes(q) ||
        user.username?.toLowerCase().includes(q) ||
        user.bio?.toLowerCase().includes(q),
    );
  }, [baseList, query]);

  const formatCount = (count: number = 0) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toLocaleString();
  };

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-8 bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/20">
        <div className="flex items-center gap-space-md px-space-md h-14">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            aria-label="Back to profile"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col min-w-0">
            <h1 className="text-[17px] font-bold text-on-surface truncate">
              {currentUser?.fullName || currentUser?.username}
            </h1>
            {currentUser?.username && (
              <span className="text-[13px] text-on-surface-variant leading-none truncate">
                @{currentUser.username}
              </span>
            )}
          </div>
        </div>

        {/* Following / Followers Tabs */}
        <div className="flex border-t border-outline-variant/15" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "followers"}
            onClick={() => handleSwitchTab("followers")}
            className={`relative flex-1 py-3.5 text-center text-[14px] transition-colors cursor-pointer hover:bg-surface-container-high/40 flex items-center justify-center gap-1.5 ${
              activeTab === "followers"
                ? "font-bold text-on-surface"
                : "font-medium text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span>Followers</span>
            <span className="text-[12px] text-outline tabular-nums">
              {formatCount(currentUser?.followersCount)}
            </span>
            {activeTab === "followers" && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-linear-to-r from-primary to-primary-container rounded-t-full shadow-[0_0_10px_rgba(0,210,255,0.7)]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "following"}
            onClick={() => handleSwitchTab("following")}
            className={`relative flex-1 py-3.5 text-center text-[14px] transition-colors cursor-pointer hover:bg-surface-container-high/40 flex items-center justify-center gap-1.5 ${
              activeTab === "following"
                ? "font-bold text-on-surface"
                : "font-medium text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span>Following</span>
            <span className="text-[12px] text-outline tabular-nums">
              {formatCount(currentUser?.followingCount)}
            </span>
            {activeTab === "following" && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-linear-to-r from-primary to-primary-container rounded-t-full shadow-[0_0_10px_rgba(0,210,255,0.7)]" />
            )}
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-space-md py-3 border-b border-outline-variant/20 bg-surface/30">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="w-full bg-surface-container-low text-on-surface text-[14px] pl-10 pr-9 py-2 rounded-full border border-outline-variant/30 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-outline"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* User List */}
      <div className="divide-y divide-outline-variant/15">
        {isLoading ? (
          <div className="py-16 text-center text-[14px] text-on-surface-variant">
            Loading {activeTab}...
          </div>
        ) : filteredList.length > 0 ? (
          filteredList.map((user) => {
            const followsYou =
              activeTab === "followers" || followerIdSet.has(user._id);
            const isHoveringFollowing =
              hoveredUnfollowId === user._id && user.isFollowed;
            const displayName = user.fullName || user.username;

            return (
              <div
                key={user._id}
                className="px-space-md py-3.5 hover:bg-surface-container-low/60 transition-colors flex items-start gap-3"
              >
                {/* Avatar */}
                <Link to={`/user/${user._id}`} className="shrink-0">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={displayName}
                      className="w-11 h-11 rounded-full object-cover ring-1 ring-outline-variant/30 bg-surface-container"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-[14px] ring-1 ring-outline-variant/30 bg-surface-container-highest text-primary">
                      {displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </Link>

                {/* User Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/user/${user._id}`} className="min-w-0 group">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-[15px] font-bold text-on-surface truncate group-hover:underline">
                          {displayName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] text-on-surface-variant truncate">
                          @{user.username}
                        </span>
                        {followsYou && (
                          <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant text-[10px] font-semibold">
                            Follows you
                          </span>
                        )}
                      </div>
                    </Link>

                    {/* Follow / Following Button */}
                    <button
                      type="button"
                      disabled={isFollowPending}
                      onClick={() =>
                        handleToggleFollow(user._id, Boolean(user.isFollowed))
                      }
                      onMouseEnter={() => setHoveredUnfollowId(user._id)}
                      onMouseLeave={() => setHoveredUnfollowId(null)}
                      className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all cursor-pointer flex items-center gap-1.5 min-w-26.5 justify-center ${
                        user.isFollowed
                          ? isHoveringFollowing
                            ? "bg-rose-500/15 text-rose-400 border border-rose-500/40"
                            : "bg-surface-container text-on-surface border border-outline-variant/40"
                          : "bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed shadow-[0_0_14px_rgba(0,210,255,0.3)] hover:shadow-[0_0_20px_rgba(0,210,255,0.5)] active:scale-95"
                      }`}
                    >
                      {user.isFollowed ? (
                        isHoveringFollowing ? (
                          <span>Unfollow</span>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Following</span>
                          </>
                        )
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{followsYou ? "Follow Back" : "Follow"}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {user.bio && (
                    <p className="text-[13px] text-on-surface-variant mt-1.5 leading-relaxed line-clamp-2">
                      {user.bio}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-16 px-space-md flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center mb-3 text-outline">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-[16px] font-bold text-on-surface">
              {query.trim()
                ? `No matching ${activeTab} found`
                : activeTab === "following"
                  ? "Not following anyone yet"
                  : "No followers yet"}
            </p>
            <p className="text-[13px] text-outline mt-1 max-w-xs">
              {query.trim()
                ? `Try searching with a different name or handle.`
                : activeTab === "following"
                  ? "Accounts you follow across Pulse will appear here."
                  : "When people follow you, they will show up here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowListPage;
