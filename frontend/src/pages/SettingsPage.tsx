import React from "react";
import {
  Sliders,
  Palette,
  Moon,
  Sun,
  User as UserIcon,
  LockOpen,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useTheme } from "../context/ThemeContext";
import { useAuthUser, useLogout } from "../hooks/useAuth";
export const SettingsPage: React.FC = () => {
  const { setIsAuthModalOpen, setIsEditProfileModalOpen } = useApp();
  const { theme, toggleTheme, setTheme } = useTheme();
  const currentUser = useAuthUser().data;
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-20 lg:pb-0 bg-background">
      {/* Header */}
      <div className="sticky top-0 lg:top-0 z-20 backdrop-blur-xl bg-surface/90 px-space-md py-space-sm border-b border-outline-variant/20 flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-on-surface">
          Settings & Preferences
        </h1>
        <Sliders className="w-5 h-5 text-primary" />
      </div>

      <div className="p-space-md flex flex-col gap-space-md">
        {/* Sleek Theme & Display Card */}
        <section className="bg-surface-container-low rounded-2xl p-space-md border border-outline-variant/20 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-5 h-5 text-primary" />
            <h2 className="text-[16px] font-bold text-on-surface">
              Display & Appearance
            </h2>
          </div>

          <p className="text-[13px] text-on-surface-variant mb-4">
            Manage your visual environment. Pulse Obsidian Stream is optimized
            for deep OLED contrast and low-latency rendering.
          </p>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              onClick={() => setTheme("dark")}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 text-center transition-all cursor-pointer ${
                theme === "dark"
                  ? "border-primary bg-surface-container-high shadow-md shadow-primary/10"
                  : "border-outline-variant/30 bg-surface-container hover:bg-surface-container-high"
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-on-surface">
                  Obsidian Dark
                </div>
                <div className="text-[11px] text-outline">
                  Default theme for power users
                </div>
              </div>
            </button>

            <button
              onClick={() => setTheme("light")}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 text-center transition-all cursor-pointer ${
                theme === "light"
                  ? "border-primary bg-surface-container-high shadow-md shadow-primary/10"
                  : "border-outline-variant/30 bg-surface-container hover:bg-surface-container-high"
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-white border border-slate-300 flex items-center justify-center text-sky-600">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-on-surface">
                  Precision Light
                </div>
                <div className="text-[11px] text-outline">
                  Crisp daytime clarity
                </div>
              </div>
            </button>
          </div>

          {/* Quick Toggle Row */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container border border-outline-variant/20">
            <div className="flex items-center gap-2.5">
              {theme === "dark" ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-primary" />
              )}
              <div>
                <div className="text-[13px] font-bold text-on-surface">
                  Toggle Theme Directly
                </div>
                <div className="text-[11px] text-outline">
                  Instant hotkey switch
                </div>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              className="relative w-12 h-6 rounded-full bg-surface-container-highest transition-colors duration-300 focus:outline-none p-0.5 cursor-pointer"
            >
              <div
                className={`w-5 h-5 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim shadow-md transform transition-transform duration-300 ${
                  theme === "dark" ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </section>

        {/* Account & Profile */}
        <section className="bg-surface-container-low rounded-2xl p-space-md border border-outline-variant/20 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <UserIcon className="w-5 h-5 text-primary" />
            <h2 className="text-[16px] font-bold text-on-surface">
              Account & Identity
            </h2>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container mb-3">
            <div className="flex items-center gap-3">
              <img
                src={currentUser?.image}
                alt={currentUser?.username}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-primary/40"
              />
              <div>
                <div className="text-[14px] font-bold text-on-surface">
                  {currentUser?.username}
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsEditProfileModalOpen(true)}
              className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-surface-variant text-[12px] font-bold text-on-surface transition-colors cursor-pointer"
            >
              Edit Details
            </button>
          </div>

          <button
            disabled={isLoggingOut}
            onClick={() => logout()}
            className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-primary-container/20 to-secondary-container/20 hover:from-primary-container/30 hover:to-secondary-container/30 text-primary border border-primary/30 text-[13px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LockOpen className="w-4 h-4" />
            <span>
              {isLoggingOut ? "Signing out..." : "Switch Account or Sign Out"}
            </span>
          </button>
        </section>

        {/* Security & Shield */}
        <section className="bg-surface-container-low rounded-2xl p-space-md border border-outline-variant/20 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-[16px] font-bold text-on-surface">
              PulseShield™ Security
            </h2>
          </div>

          <div className="space-y-2 text-[13px]">
            <div className="flex items-center justify-between py-2 border-b border-outline-variant/10">
              <span className="text-on-surface-variant">
                End-to-End Mesh Encryption
              </span>
              <span className="text-emerald-400 font-bold flex items-center gap-1 text-[12px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />{" "}
                Active
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-outline-variant/10">
              <span className="text-on-surface-variant">
                Hardware Security Keys
              </span>
              <span className="text-on-surface font-semibold text-[12px]">
                FIDO2 / WebAuthn
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-on-surface-variant">
                Active Session Nodes
              </span>
              <span className="text-outline text-[12px]">
                San Francisco, CA (This Device)
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
