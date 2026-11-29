import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  X,
  LockOpen,
  Sparkles,
  Camera,
  CheckCircle2,
  XCircle,
  AtSign,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  CloudUpload,
  Globe,
  Image as ImageIcon,
  User as UserIcon,
  Trash2,
  Moon,
  Sun,
} from "lucide-react";
import { PulseLogo } from "./PulseLogo";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import type { LoginPayload, RegisterPayload } from "../types/auth";

export type { LoginPayload, RegisterPayload };

export interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLogin?: (payload: LoginPayload) => void | Promise<void>;
  onRegister?: (payload: RegisterPayload) => void | Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen = true,
  onClose,
  onLogin,
  onRegister,
}) => {
  const { setCurrentUser } = useApp();
  const { login, register, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<"login" | "register">("login");

  // Login form state (LoginPayload)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state (RegisterPayload)
  const [regFullName, setRegFullName] = useState("");
  const [regUsername, setRegUsername] = useState("alexander");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | undefined>(undefined);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

  // General form controls
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Manage object URLs cleanup
  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [avatarPreviewUrl, coverPreviewUrl]);

  if (!isOpen) return null;

  const isPage = !onClose || location.pathname === "/login";
  const isUsernameValid = regUsername.replace(/[^a-zA-Z0-9_]/g, "").length >= 3;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/explore");
    }
  };

  // Avatar file handlers
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      setAvatarPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarFile(undefined);
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setAvatarPreviewUrl(null);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  // Cover image file handlers
  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
      setCoverPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveCover = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCoverFile(undefined);
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setCoverPreviewUrl(null);
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (mode === "login") {
      const payload: LoginPayload = {
        email: loginEmail,
        password: loginPassword,
      };

      try {
        if (onLogin) {
          await onLogin(payload);
        } else {
          login(payload);
        }

        setIsLoading(false);
        setSuccessMessage("Authenticated successfully");

        setTimeout(() => {
          setSuccessMessage(null);
          if (onClose) onClose();
          navigate("/home");
        }, 700);
      } catch (err) {
        setIsLoading(false);
      }
    } else {
      // Register Mode
      const cleanUsername = regUsername.startsWith("@")
        ? regUsername
        : `@${regUsername.replace(/[^a-zA-Z0-9_]/g, "")}`;

      const payload: RegisterPayload = {
        fullName: regFullName || "Pulse Citizen",
        username: cleanUsername,
        email: regEmail,
        password: regPassword,
        image: avatarFile,
        coverImage: coverFile,
      };

      try {
        if (onRegister) {
          await onRegister(payload);
        } else {
          register(payload);
          setCurrentUser((prev) => ({
            ...prev,
            name: payload.fullName,
            handle: payload.username,
            avatar: avatarPreviewUrl || prev.avatar,
            banner: coverPreviewUrl || prev.banner,
          }));
        }

        setIsLoading(false);
        setSuccessMessage("Account created! Welcome to Pulse");

        setTimeout(() => {
          setSuccessMessage(null);
          if (onClose) onClose();
          navigate("/home");
        }, 700);
      } catch (err) {
        setIsLoading(false);
      }
    }
  };

  const handleSocialAuth = (provider: "Google" | "GitHub") => {
    setIsLoading(true);
    setTimeout(() => {
      login({ email: "", password: "" });
      setIsLoading(false);
      setSuccessMessage(`Authenticated with ${provider}`);
      setTimeout(() => {
        setSuccessMessage(null);
        if (onClose) onClose();
        navigate("/home");
      }, 700);
    }, 600);
  };

  return (
    <div
      className={
        isPage
          ? "min-h-screen w-full flex items-center justify-center p-space-sm sm:p-space-md bg-background relative overflow-hidden"
          : "fixed inset-0 z-50 flex items-center justify-center p-space-sm sm:p-space-md bg-black/70 backdrop-blur-md transition-opacity duration-300"
      }
    >
      {/* Dynamic Atmospheric Glow Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-container/15 blur-3xl pointer-events-none transform -rotate-12" />
      <div className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[38rem] rounded-full bg-surface-container-lowest/80 blur-2xl pointer-events-none" />

      {/* Main Authentication Glass Card */}
      <div className="relative w-full max-w-[500px] rounded-2xl bg-surface-container-lowest/90 backdrop-blur-2xl border border-outline-variant/30 shadow-2xl p-space-md sm:p-space-xl flex flex-col my-margin transition-all duration-300 max-h-[95vh] overflow-y-auto no-scrollbar z-10">
        {/* Decorative top rim illumination accent */}
        <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-primary-container to-transparent opacity-80" />

        {/* Top Action Controls: Theme Switcher & Close / Public Explore Link */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-sky-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            title={isPage ? "Explore Pulse without signing in" : "Close"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Header & Brand Presentation */}
        <div className="flex flex-col items-center text-center space-y-space-xs mb-space-lg">
          <div className="relative w-14 h-14 rounded-full p-1 bg-surface-container-high/60 flex items-center justify-center shadow-lg shadow-primary-container/20 group">
            <PulseLogo size={42} />
          </div>

          <div className="inline-flex items-center space-x-1.5 pt-space-xs">
            <span className="text-[26px] font-extrabold tracking-tight text-on-surface">
              Pulse
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary-container/15 text-primary text-[11px] font-bold uppercase tracking-wider">
              v2.4 Live
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant max-w-xs text-center leading-relaxed">
            {mode === "login"
              ? "Sign in to access your custom social mesh and high-velocity feed."
              : "Join the decentralized conversation across the real-time social mesh."}
          </p>

          {/* Quick link if already authenticated */}
          {isAuthenticated && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate("/home")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/20 text-primary text-[12px] font-bold hover:bg-primary-container/30 transition-colors cursor-pointer"
              >
                <span>Continue to Home Feed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Mode Switcher Tabs */}
        <div className="p-1 rounded-full bg-surface-container-high/80 grid grid-cols-2 gap-1 mb-space-lg shadow-inner">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-2 rounded-full text-[14px] font-semibold transition-all duration-200 text-center flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === "login"
                ? "text-on-primary bg-primary-container shadow-md shadow-primary-container/25 font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <LockOpen className="w-4 h-4" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-2 rounded-full text-[14px] font-semibold transition-all duration-200 text-center flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === "register"
                ? "text-on-primary bg-primary-container shadow-md shadow-primary-container/25 font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Social Fast Logins */}
        <div className="grid grid-cols-2 gap-space-sm mb-space-md">
          {/* Google */}
          <button
            type="button"
            onClick={() => handleSocialAuth("Google")}
            className="flex items-center justify-center space-x-2.5 py-2.5 px-space-sm rounded-xl bg-surface-container-high hover:bg-surface-variant transition-colors group cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                fill="#4285F4"
              />
              <path
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.94H1.26v3.15C3.25 21.36 7.33 24 12 24z"
                fill="#34A853"
              />
              <path
                d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.26A11.96 11.96 0 0 0 0 12c0 1.92.45 3.74 1.26 5.41l4.02-3.15z"
                fill="#FBBC05"
              />
              <path
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.64 1.26 6.59l4.02 3.15c.95-2.84 3.6-4.99 6.72-4.99z"
                fill="#EA4335"
              />
            </svg>
            <span className="text-[13px] font-semibold text-on-surface truncate">
              Google
            </span>
          </button>

          {/* GitHub */}
          <button
            type="button"
            onClick={() => handleSocialAuth("GitHub")}
            className="flex items-center justify-center space-x-2.5 py-2.5 px-space-sm rounded-xl bg-surface-container-high hover:bg-surface-variant transition-colors group cursor-pointer"
          >
            <svg
              className="w-4 h-4 fill-on-surface shrink-0"
              viewBox="0 0 24 24"
            >
              <path
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                fillRule="evenodd"
              />
            </svg>
            <span className="text-[13px] font-semibold text-on-surface truncate">
              GitHub
            </span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-space-sm">
          <div className="w-full h-px bg-outline-variant/30" />
          <span className="absolute px-3 text-[12px] text-on-surface-variant bg-surface-container-lowest">
            or continue with credentials
          </span>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="space-y-space-sm pt-space-xs">
          {mode === "login" ? (
            /* --- LOGIN MODE (LoginPayload: { email, password }) --- */
            <>
              {/* Email / Username Input */}
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-on-surface-variant px-1">
                  Email Address
                </label>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <AtSign className="w-4 h-4 ml-3.5 text-on-surface-variant shrink-0" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@pulse.social"
                    required
                    className="w-full py-2.5 px-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[12px] font-medium text-on-surface-variant">
                    Password
                  </label>
                  <button
                    type="button"
                    className="text-[12px] text-primary hover:underline transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <KeyRound className="w-4 h-4 ml-3.5 text-on-surface-variant shrink-0" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full py-2.5 px-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-3.5 text-on-surface-variant hover:text-on-surface flex items-center focus:outline-none cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* --- REGISTER MODE (RegisterPayload: { fullName, username, email, password, image?, coverImage? }) --- */
            <div className="space-y-space-sm animate-fadeIn">
              {/* Full Name Input */}
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-on-surface-variant px-1">
                  Full Name
                </label>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <UserIcon className="w-4 h-4 ml-3.5 text-on-surface-variant shrink-0" />
                  <input
                    type="text"
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="Alexander Sterling"
                    required
                    className="w-full py-2.5 px-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Reserved Username / Handle */}
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-on-surface-variant flex justify-between items-center px-1">
                  <span>Reserved Username / Handle</span>
                  <span className="flex items-center space-x-1">
                    {isUsernameValid ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary-container" />
                        <span className="text-[11px] font-semibold text-primary-container">
                          Available
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-error" />
                        <span className="text-[11px] font-semibold text-error">
                          Min 3 characters
                        </span>
                      </>
                    )}
                  </span>
                </label>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <span className="pl-3.5 text-[14px] text-primary font-bold">
                    @
                  </span>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="username"
                    required
                    className="w-full py-2.5 pl-1 pr-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-on-surface-variant px-1">
                  Email Address
                </label>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <AtSign className="w-4 h-4 ml-3.5 text-on-surface-variant shrink-0" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="alexander@pulse.social"
                    required
                    className="w-full py-2.5 px-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-on-surface-variant px-1">
                  Create Password
                </label>
                <div className="relative flex items-center rounded-xl bg-surface-container border border-outline-variant/30 focus-within:border-primary transition-colors">
                  <KeyRound className="w-4 h-4 ml-3.5 text-on-surface-variant shrink-0" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full py-2.5 px-3 bg-transparent text-on-surface text-[14px] placeholder:text-outline focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-3.5 text-on-surface-variant hover:text-on-surface flex items-center focus:outline-none cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* AVATAR IMAGE UPLOAD WITH PREVIEW */}
              <div className="space-y-1 pt-1">
                <label className="text-[12px] font-medium text-on-surface-variant flex justify-between items-center px-1">
                  <span>Profile Avatar</span>
                  {avatarFile && (
                    <span className="text-[11px] text-primary-container font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Image Selected
                    </span>
                  )}
                </label>

                {/* Hidden input */}
                <input
                  type="file"
                  ref={avatarInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                />

                {avatarPreviewUrl ? (
                  /* Avatar Preview Card */
                  <div className="relative p-2.5 rounded-xl bg-surface-container-high/80 border border-primary/30 flex items-center justify-between group animate-fadeIn">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-primary-container to-secondary shrink-0 shadow-md">
                        <img
                          src={avatarPreviewUrl}
                          alt="Avatar Preview"
                          className="w-full h-full rounded-full object-cover"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border border-background" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="text-[13px] font-bold text-on-surface truncate">
                          {avatarFile?.name || "avatar.png"}
                        </div>
                        <span className="text-[11px] text-outline">
                          {avatarFile
                            ? `${(avatarFile.size / 1024).toFixed(1)} KB`
                            : "Ready to upload"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-variant text-[11px] font-semibold text-on-surface transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="p-1.5 rounded-lg bg-surface-container hover:bg-error-container/30 text-outline hover:text-error transition-colors cursor-pointer"
                        title="Remove avatar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Avatar Dropzone / Selector */
                  <div
                    onClick={() => avatarInputRef.current?.click()}
                    className="p-space-sm rounded-xl bg-surface-container-high/60 flex items-center space-x-space-md group cursor-pointer hover:bg-surface-variant/70 transition-colors border border-dashed border-outline-variant/50"
                  >
                    <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center shrink-0 text-primary-container shadow-inner group-hover:scale-105 transition-transform">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-on-surface">
                        Choose Profile Avatar
                      </div>
                      <div className="text-[12px] text-on-surface-variant truncate">
                        Drop image or click to browse (PNG, JPG, WebP)
                      </div>
                    </div>
                    <CloudUpload className="w-4 h-4 text-outline group-hover:text-primary transition-colors" />
                  </div>
                )}
              </div>

              {/* COVER BANNER IMAGE UPLOAD WITH PREVIEW */}
              <div className="space-y-1 pt-1">
                <label className="text-[12px] font-medium text-on-surface-variant flex justify-between items-center px-1">
                  <span>Cover / Header Banner Image</span>
                  {coverFile && (
                    <span className="text-[11px] text-secondary font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Banner Selected
                    </span>
                  )}
                </label>

                {/* Hidden input */}
                <input
                  type="file"
                  ref={coverInputRef}
                  onChange={handleCoverChange}
                  accept="image/*"
                  className="hidden"
                />

                {coverPreviewUrl ? (
                  /* Cover Image Preview Card */
                  <div className="relative rounded-xl overflow-hidden border border-secondary/40 group animate-fadeIn shadow-md">
                    <div className="h-28 w-full bg-surface-container-lowest relative overflow-hidden">
                      <img
                        src={coverPreviewUrl}
                        alt="Cover Preview"
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                    </div>

                    {/* Overlay Badges & Actions */}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="px-2 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-medium text-white hover:bg-black/80 transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveCover}
                        className="p-1 rounded-md bg-black/60 backdrop-blur-md text-white hover:bg-rose-500/80 transition-colors cursor-pointer"
                        title="Remove cover"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-2 left-2.5 flex items-center gap-1.5 text-white">
                      <ImageIcon className="w-3.5 h-3.5 text-secondary" />
                      <span className="text-[11px] font-bold truncate max-w-[240px]">
                        {coverFile?.name || "cover.png"}
                      </span>
                      <span className="text-[10px] text-slate-300">
                        {coverFile
                          ? `(${(coverFile.size / 1024).toFixed(1)} KB)`
                          : ""}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Cover Dropzone / Selector */
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="p-space-sm rounded-xl bg-surface-container-high/60 flex items-center space-x-space-md group cursor-pointer hover:bg-surface-variant/70 transition-colors border border-dashed border-outline-variant/50"
                  >
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center shrink-0 text-secondary shadow-inner group-hover:scale-105 transition-transform">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-on-surface">
                        Choose Cover Image
                      </div>
                      <div className="text-[12px] text-on-surface-variant truncate">
                        16:9 cinematic profile header or landscape backdrop
                      </div>
                    </div>
                    <CloudUpload className="w-4 h-4 text-outline group-hover:text-secondary transition-colors" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Remember Checkbox & E2E Encrypted */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-surface-container text-primary-container focus:ring-0 focus:ring-offset-0 cursor-pointer accent-primary-container"
              />
              <span className="text-[13px] text-on-surface-variant">
                Stay signed in for 30 days
              </span>
            </label>
            <div className="flex items-center space-x-1.5 text-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wide">
                E2E Encrypted
              </span>
            </div>
          </div>

          {/* Primary Action CTA */}
          <div className="pt-space-xs">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-full text-[14px] font-bold text-on-primary bg-gradient-to-r from-primary-container via-primary-fixed-dim to-tertiary-container shadow-lg shadow-primary-container/30 hover:shadow-primary-container/50 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 group cursor-pointer disabled:opacity-75"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <svg
                    className="animate-spin h-5 w-5 text-on-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>
                    {mode === "login"
                      ? "Authenticating Node..."
                      : "Registering Identity..."}
                  </span>
                </div>
              ) : successMessage ? (
                <div className="flex items-center space-x-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{successMessage}</span>
                </div>
              ) : (
                <>
                  <span>
                    {mode === "register"
                      ? "Claim Identity & Enter Pulse"
                      : "Sign In to Pulse"}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Public Explorer Link for visitors */}
        {isPage && (
          <div className="pt-3 text-center">
            <button
              onClick={() => navigate("/explore")}
              className="text-[13px] text-primary hover:underline inline-flex items-center gap-1 cursor-pointer font-medium"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Browse public feeds on Explore without signing in</span>
            </button>
          </div>
        )}

        {/* Footer Terms & Policies */}
        <div className="mt-space-lg text-center text-[12px] text-on-surface-variant/80">
          <span>By joining Pulse, you agree to our </span>
          <a
            href="#"
            className="text-on-surface hover:text-primary transition-colors underline decoration-outline-variant"
          >
            Terms of Service
          </a>
          <span> & </span>
          <a
            href="#"
            className="text-on-surface hover:text-primary transition-colors underline decoration-outline-variant"
          >
            Privacy Policy
          </a>
          <span className="block mt-1 text-[11px] text-outline">
            Autonomous protocol v2.8 • Protected by PulseShield™
          </span>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
