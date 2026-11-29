import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Hash,
  Bell,
  Bookmark,
  User as UserIcon,
  Settings,
  Moon,
  Sun,
  MoreHorizontal,
  Feather,
} from "lucide-react";
import { PulseLogo } from "./PulseLogo";
import { useApp } from "../context/AppContext";
import { useTheme } from "../context/ThemeContext";
import { useAuthUser } from "../hooks/useAuth";
import { useNotifications } from "../hooks/useNotification";
export const SidebarNav: React.FC = () => {
  const { setIsNewPostModalOpen } = useApp();
  const { theme, toggleTheme } = useTheme();
  const user = useAuthUser().data;
  const navigate = useNavigate();
  const notificationsCount = useNotifications().data?.filter(
    (notification) => !notification.read,
  ).length;
  const navItems = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/explore", label: "Explore", icon: Hash },
    {
      to: "/notifications",
      label: "Notifications",
      icon: Bell,
      badge: notificationsCount,
    },
    { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
    { to: "/profile", label: "Profile", icon: UserIcon },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-68.75 h-screen sticky top-0 px-space-md py-space-lg border-r border-outline-variant/30 z-30 shrink-0 bg-surface/50 backdrop-blur-md">
      <div className="flex flex-col gap-space-md">
        {/* Brand Header */}
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-space-sm px-space-xs cursor-pointer group select-none"
        >
          <PulseLogo size={36} />
          <div className="flex items-baseline gap-1">
            <span className="text-[24px] font-extrabold tracking-tight text-on-surface group-hover:text-primary transition-colors">
              Pulse
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex flex-col gap-1 mt-space-sm">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between px-space-md py-space-sm rounded-full transition-all group w-full text-left cursor-pointer ${
                    isActive
                      ? "bg-surface-container text-primary font-bold shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-space-md">
                      <Icon
                        className={`w-5.5 h-5.5 transition-transform duration-200 group-hover:scale-110 ${
                          isActive ? "text-primary" : "group-hover:text-primary"
                        }`}
                      />
                      <span className="text-[17px] font-medium tracking-tight">
                        {item.label}
                      </span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="text-[12px] bg-primary-container text-on-primary-fixed font-bold px-2 py-0.5 rounded-full shadow-[0_0_12px_rgba(0,210,255,0.4)]">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Post Action Button */}
        <button
          onClick={() => setIsNewPostModalOpen(true)}
          className="mt-space-sm w-full py-space-sm px-space-lg rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed text-[17px] font-bold shadow-[0_0_20px_-4px_rgba(0,210,255,0.45)] hover:shadow-[0_0_24px_rgba(0,210,255,0.6)] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Feather className="w-5 h-5" />
          <span>Post</span>
        </button>

        {/* Sleek Theme Switcher Toggle Pill */}
        <div className="mt-2 p-1.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
          <div className="flex items-center gap-2 pl-2">
            {theme === "dark" ? (
              <Moon className="w-4 h-4 text-primary" />
            ) : (
              <Sun className="w-4 h-4 text-primary" />
            )}
            <span className="text-[13px] font-medium text-on-surface-variant">
              {theme === "dark" ? "Dark Mode" : "Light Mode"}
            </span>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark/light mode"
            className="relative w-12 h-6 rounded-full bg-surface-container-highest transition-colors duration-300 focus:outline-none p-0.5 cursor-pointer"
          >
            <div
              className={`w-5 h-5 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim shadow-md transform transition-transform duration-300 flex items-center justify-center ${
                theme === "dark" ? "translate-x-6" : "translate-x-0"
              }`}
            >
              {theme === "dark" ? (
                <Moon className="w-3 h-3 text-on-primary-fixed" />
              ) : (
                <Sun className="w-3 h-3 text-on-primary-fixed" />
              )}
            </div>
          </button>
        </div>
      </div>

      {/* User Profile Footer Button */}
      <div className="flex flex-col gap-2">
        <div
          onClick={() => navigate("/profile")}
          className="flex items-center justify-between p-space-sm rounded-full hover:bg-surface-container-high transition-colors cursor-pointer border border-transparent hover:border-outline-variant/30 group"
        >
          <div className="flex items-center gap-space-sm overflow-hidden">
            <div className="relative">
              {user?.image ? (
                <img
                  alt={user?.username}
                  src={user?.image}
                  className="w-10 h-10 rounded-full object-cover shrink-0 ring-1 ring-primary/40 group-hover:ring-primary transition-all"
                />
              ) : (
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 shadow-sm ${"bg-surface-container-highest text-primary"}`}
                >
                  {user?.username.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-background ring-1 ring-background" />
            </div>
            <div className="flex flex-col truncate text-left">
              <div className="flex items-center gap-1">
                <span className="text-[14px] font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                  {user?.username}
                </span>
              </div>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-on-surface-variant shrink-0 group-hover:text-on-surface" />
        </div>
      </div>
    </aside>
  );
};
