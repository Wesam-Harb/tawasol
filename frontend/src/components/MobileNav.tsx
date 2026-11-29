import React from "react";
import { NavLink } from "react-router-dom";
import { Home, ImageIcon, Bell, User as UserIcon, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useNotifications } from "../hooks/useNotification";
export const MobileNav: React.FC = () => {
  const { setIsNewPostModalOpen } = useApp();
  const unreadNotificationsCount =
    useNotifications().data?.filter((item) => !item.read).length || 0;
  const navItems = [
    { to: "/", icon: Home, end: true },
    { to: "/explore", icon: ImageIcon },
    {
      to: "/notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { to: "/profile", icon: UserIcon },
  ];

  return (
    <>
      {/* Floating Action Button for Post on Mobile */}
      <button
        onClick={() => setIsNewPostModalOpen(true)}
        aria-label="New post"
        className="lg:hidden fixed bottom-18 right-4 w-13 h-13 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed shadow-[0_4px_20px_rgba(0,210,255,0.5)] flex items-center justify-center z-40 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-14 bg-surface/90 backdrop-blur-xl border-t border-outline-variant/30 z-40 flex items-center justify-around px-space-sm">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center w-12 h-12 transition-colors ${
                  isActive
                    ? "text-primary font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-6 h-6 ${isActive ? "stroke-[2.5]" : "stroke-2"}`}
                  />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-primary-container shadow-[0_0_8px_rgba(0,210,255,0.8)]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
};
