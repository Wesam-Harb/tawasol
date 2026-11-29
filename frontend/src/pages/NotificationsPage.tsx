import React, { useState } from "react";
import {
  CheckCheck,
  BadgeCheck,
  Heart,
  UserPlus,
  Quote,
  CheckCircle2,
  CheckIcon,
  ArrowRight,
} from "lucide-react";
import {
  useNotifications,
  useReadNotification,
  useReadAllNotifications,
} from "../hooks/useNotification";
import { Link } from "react-router-dom";

export const NotificationsPage: React.FC = () => {
  const [filter, setFilter] = useState<
    "all" | "likes" | "comments" | "follows" | "unread"
  >("all");
  const [isFollowingDrAris, setIsFollowingDrAris] = useState(false);
  const { mutate: readNotification, isPending: isReading } =
    useReadNotification();
  const { mutate: readAllNotifications, isPending: isReadingAll } =
    useReadAllNotifications();

  const filterTabs: Array<{
    id: "all" | "likes" | "comments" | "follows" | "unread";
    label: string;
  }> = [
    { id: "all", label: "All" },
    { id: "likes", label: "Likes" },
    { id: "comments", label: "Comments" },
    { id: "follows", label: "Follows" },
    { id: "unread", label: "Unread" },
  ];

  const unreadNotificationsCount =
    useNotifications().data?.filter((item) => !item.read).length || 0;

  const notifications = useNotifications().data || [];
  const filteredNotifications = notifications.filter((item) => {
    if (filter === "likes") return item.type === "like";
    if (filter === "comments") return item.type === "comment";
    if (filter === "follows") return item.type === "follow";
    if (filter === "unread") return item.read === false;
    return true;
  });

  const handleNotificationClick = (notificationId: string) => {
    readNotification(notificationId);
  };

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Sticky Header */}
      <div className="sticky top-0 lg:top-0 z-20 backdrop-blur-xl bg-surface/90 px-space-md py-space-sm shadow-md border-b border-outline-variant/20">
        <div className="flex items-center justify-between mb-space-sm">
          <div className="flex items-center gap-space-sm">
            <h1 className="text-[24px] font-bold text-on-surface tracking-tight">
              Notifications
            </h1>
            {unreadNotificationsCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-container text-on-primary-fixed text-[12px] font-bold shadow-[0_0_10px_rgba(0,210,255,0.4)]">
                {unreadNotificationsCount}
              </span>
            )}
          </div>
          {unreadNotificationsCount > 0 && (
            <div className="flex items-center gap-space-xs">
              <button
                disabled={isReadingAll}
                onClick={() => readAllNotifications()}
                className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-all duration-200 hover:bg-surface-container-high group cursor-pointer"
                title="Mark all as read"
              >
                <CheckCheck className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
              </button>
            </div>
          )}
        </div>

        {/* Filter Tabs */}
        <div
          className="flex items-center gap-space-xs overflow-x-auto no-scrollbar py-0.5"
          role="tablist"
        >
          {filterTabs.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-space-md py-1.5 rounded-full text-[14px] font-semibold transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-primary-container text-on-primary-fixed "
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications Feed */}
      <div className="flex flex-col divide-y divide-outline-variant/20 w-full mt-2">
        {filteredNotifications.map((item) => (
          <article
            key={item._id}
            className={`relative group p-space-md transition-colors duration-200 ${
              item.read
                ? "bg-surface-container-lowest/80"
                : "bg-surface hover:bg-surface-container-low"
            }`}
          >
            {/* Unread Indicator Bar */}
            {item.read === false && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-linear-to-b from-primary-container to-secondary" />
            )}

            <div className="flex gap-space-md items-center">
              {/* Icon badge */}
              <div className="shrink-0">
                {item.type === "like" && (
                  <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-error-container/30 to-error/20 flex items-center justify-center shadow-[0_0_18px_rgba(244,63,94,0.3)]">
                    <Heart className="w-6 h-6 text-rose-400 fill-rose-400/20" />
                  </div>
                )}
                {item.type === "follow" && (
                  <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-secondary-container/40 to-secondary/30 flex items-center justify-center shadow-[0_0_18px_rgba(208,188,255,0.25)]">
                    <UserPlus className="w-6 h-6 text-secondary" />
                  </div>
                )}
                {item.type === "comment" && (
                  <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-tertiary-container/30 to-tertiary/20 flex items-center justify-center shadow-[0_0_18px_rgba(122,201,255,0.2)]">
                    <Quote className="w-6 h-6 text-tertiary" />
                  </div>
                )}
              </div>

              {/* Notification Content */}
              <div className="flex justify-between items-center gap-space-md w-full">
                <div className="flex flex-col flex-1 min-w-0">
                  {/* Like notification */}
                  {item.type === "like" && (
                    <>
                      <div className="flex items-center justify-between mb-space-xs">
                        <div className="flex items-center gap-4 justify-center overflow-hidden py-1">
                          <Link
                            to={`/user/${item.from._id}`}
                            className="flex items-center gap-2 w-fit"
                          >
                            <img
                              src={item.from.image}
                              alt={item.from.username}
                              className="w-8 h-8 rounded-full object-cover shadow-sm bg-surface-container-high ring-2 ring-background"
                            />
                            <p className="text-[15px] text-on-surface leading-snug">
                              <strong className="font-bold hover:underline cursor-pointer">
                                {item.from.username}
                              </strong>
                            </p>
                          </Link>
                          <span className="ml-2">liked your post</span>
                        </div>
                        <span className="text-[13px] text-on-surface-variant shrink-0">
                          {item.createdAt.split("T")[0]} at{" "}
                          {item.createdAt.split("T")[1].split(".")[0]}
                        </span>
                      </div>
                      {item.post && (
                        <div className="p-space-sm rounded-xl bg-surface-container-low transition-colors group-hover:bg-surface-container flex flex-col gap-1 border border-outline-variant/20">
                          <p className="text-[13px] text-on-surface-variant line-clamp-2 italic">
                            {item.post.content}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {/* Follow notification */}
                  {item.type === "follow" && item.from && (
                    <>
                      <div className="flex items-start justify-between gap-space-sm mb-space-xs">
                        <div className="flex items-center gap-space-sm min-w-0">
                          <img
                            src={item.from.image}
                            alt={item.from.username}
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-[17px] font-bold text-on-surface hover:underline cursor-pointer truncate">
                                {item.from.username}
                              </span>
                              <BadgeCheck className="w-4 h-4 text-primary-container fill-primary-container/20" />
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            setIsFollowingDrAris(!isFollowingDrAris)
                          }
                          className={`shrink-0 px-space-md py-1.5 rounded-full text-[14px] font-bold transition-all cursor-pointer ${
                            isFollowingDrAris
                              ? "bg-surface-container text-on-surface border border-outline-variant/40"
                              : "bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed shadow-[0_0_16px_rgba(0,210,255,0.4)] hover:shadow-[0_0_22px_rgba(0,210,255,0.6)] active:scale-95"
                          }`}
                        >
                          {isFollowingDrAris ? "Following" : "Follow Back"}
                        </button>
                      </div>

                      {/* <p className="text-[13px] text-on-surface-variant mb-space-xs leading-relaxed">
                      {item.from.bio}
                    </p> */}

                      {/* <div className="flex items-center gap-space-md text-outline text-[13px]">
                      <span className="flex items-center gap-1">
                        <strong className="font-bold text-on-surface">
                          {item.from}
                        </strong>{" "}
                        followers
                      </span>
                      <span>•</span>
                      <span className="text-on-surface-variant">
                        {item.author.mutuals}
                      </span>
                    </div> */}
                    </>
                  )}

                  {item.type === "comment" && (
                    <>
                      <div className="flex items-center justify-between gap-space-sm mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={item.from.image}
                            alt={item.from.username}
                            className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-primary/30"
                          />
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="text-[14px] font-bold text-on-surface hover:underline cursor-pointer truncate">
                              {item.from.username}
                            </span>
                          </div>
                        </div>
                        <span className="text-[13px] text-on-surface-variant shrink-0">
                          {item.createdAt.split("T")[0]}
                        </span>
                      </div>

                      <p className="text-[13px] text-on-surface-variant mb-1">
                        commented on your post:
                      </p>

                      <blockquote className="text-[15px] text-on-surface font-medium mb-space-sm pl-space-sm rounded-l bg-surface-container-high/40 py-2 pr-space-sm border-l-2 border-primary-container">
                        “{item.comment}”
                      </blockquote>

                      {item.post && (
                        <Link
                          to={`/post/${item.post._id}`}
                          className="p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col gap-1 border border-outline-variant/20 cursor-pointer group mb-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] uppercase tracking-wider text-outline font-semibold">
                              Original Post
                            </span>
                            <span className="text-[12px] text-primary group-hover:underline flex items-center gap-1 font-semibold">
                              View Post & Replies{" "}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="text-[13px] text-on-surface-variant line-clamp-2 italic">
                            {item.post.content}
                          </p>
                        </Link>
                      )}
                    </>
                  )}
                </div>
                {!item.read ? (
                  <button
                    disabled={isReading}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-all duration-200 hover:bg-surface-container-high group cursor-pointer"
                    onClick={() => handleNotificationClick(item._id)}
                  >
                    <CheckIcon />
                  </button>
                ) : (
                  <div className="min-w-9 h-9"></div>
                )}
              </div>
            </div>
          </article>
        ))}

        {/* You're all caught up footer */}
        <div className="py-space-xl flex flex-col items-center justify-center text-center px-space-md text-on-surface-variant">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-outline mb-space-sm">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-[17px] font-bold text-on-surface">
            You're all caught up
          </p>
          <p className="text-[13px] text-outline max-w-xs mt-1">
            We'll alert you the instant new replies, mentions, or milestones hit
            your network.
          </p>
        </div>
      </div>
    </div>
  );
};
