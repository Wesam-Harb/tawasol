import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Settings } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { TrendItem } from "../api/post.api";
import type { User } from "../types/auth";
import { useFollowUser } from "../hooks/useFollowUser";
import { useWhoToFollow } from "../hooks/useGetWhoToFollow";
import { useTrends } from "../hooks/useTrends";

type Suggestion = User & { isFollowed: boolean };

export const RightSidebar: React.FC = () => {
  const { setSearchQuery } = useApp();
  const navigate = useNavigate();

  const { data: followSuggestions = [] } = useWhoToFollow();
  const { data: trendingHashtags = [] } = useTrends();

  const { mutate: handleToggleFollow, isPending: isFollowPending } =
    useFollowUser();

  return (
    <aside className="hidden xl:flex flex-col w-87.5 h-screen sticky top-0 px-space-md py-space-md gap-space-md overflow-y-auto no-scrollbar shrink-0 border-l border-outline-variant/30 bg-surface/30 backdrop-blur-sm">
      {/* What's happening widget */}
      {(trendingHashtags as TrendItem[]).length > 0 && (
        <div className="bg-surface-container-low rounded-2xl p-space-md border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between mb-space-sm">
            <h2 className="text-[20px] font-bold text-on-surface tracking-tight">
              What's happening
            </h2>
            <button
              onClick={() => navigate("/settings")}
              className="text-on-surface-variant hover:text-on-surface p-1 rounded-full hover:bg-surface-container transition-colors cursor-pointer"
              title="Trend settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/20">
            {(trendingHashtags as TrendItem[]).map((topic) => (
              <div
                key={topic.tag}
                onClick={() => {
                  setSearchQuery(topic.tag);
                  navigate("/explore");
                }}
                className="py-space-sm group cursor-pointer"
              >
                <div className="text-[14px] font-bold text-on-surface group-hover:text-primary transition-colors mt-0.5">
                  #{topic.tag}
                </div>
                <div className="text-[13px] font-medium text-outline mt-0.5 tabular-nums">
                  {topic.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Who to follow widget */}
      <div className="bg-surface-container-low rounded-2xl p-space-md border border-outline-variant/20 shadow-sm">
        <h2 className="text-[20px] font-bold text-on-surface mb-space-sm tracking-tight">
          Who to follow
        </h2>
        <div className="flex flex-col gap-space-md">
          {(followSuggestions as Suggestion[]).map((suggestion) => (
            <div
              key={suggestion._id}
              className="flex items-center justify-between"
            >
              <Link
                to={`/user/${suggestion._id}`}
                className="flex items-center gap-space-sm overflow-hidden min-w-0"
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

      {/* Footer links */}
      <footer className="px-space-sm py-space-xs text-on-surface-variant text-[12px] leading-relaxed">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-outline">
          <a href="#" className="hover:underline hover:text-on-surface">
            Terms of Service
          </a>
          <a href="#" className="hover:underline hover:text-on-surface">
            Privacy Policy
          </a>
          <a href="#" className="hover:underline hover:text-on-surface">
            Cookie Policy
          </a>
          <a href="#" className="hover:underline hover:text-on-surface">
            Accessibility
          </a>
          <span>© 2026 Tawasol · Connect · Share · Belong</span>
        </div>
      </footer>
    </aside>
  );
};
