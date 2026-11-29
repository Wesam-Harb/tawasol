import React from "react";
import { useNavigate } from "react-router-dom";
import { Search, Moon, Sun } from "lucide-react";
import { PulseLogo } from "./PulseLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuthUser } from "../hooks/useAuth";

export const MobileHeader: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const currentUser = useAuthUser().data;
  return (
    <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/30 z-40 flex items-center justify-between px-space-md">
      <div
        onClick={() => navigate("/")}
        className="flex items-center gap-space-sm cursor-pointer select-none"
      >
        <PulseLogo size={28} />
        <span className="flex flex-col leading-none">
          <span className="text-[18px] font-bold tracking-tight text-on-surface">
            Tawasol
          </span>
          <span className="brand-arabic text-[11px] text-on-surface-variant">
            تواصل
          </span>
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Sleek Dark Mode Toggle for Mobile */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          {theme === "dark" ? (
            <Moon className="w-5 h-5 text-primary" />
          ) : (
            <Sun className="w-5 h-5 text-primary" />
          )}
        </button>

        {/* Search Action */}
        <button
          onClick={() => navigate("/explore")}
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Profile Avatar */}
        <button
          onClick={() => navigate("/profile")}
          className="relative focus:outline-none cursor-pointer"
        >
          <img
            alt="Profile"
            src={currentUser?.image}
            className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/40 active:scale-95 transition-transform"
          />
          <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-success border border-background" />
        </button>
      </div>
    </header>
  );
};
