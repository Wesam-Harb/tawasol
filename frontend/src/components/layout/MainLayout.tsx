import React from "react";
import { SidebarNav } from "../SidebarNav";
import { RightSidebar } from "../RightSidebar";
import { MobileHeader } from "../MobileHeader";
import { MobileNav } from "../MobileNav";
import { NewPostModal } from "../NewPostModal";
import { EditProfileModal } from "../EditProfileModal";
import { useApp } from "../../context/AppContext";
import { useAuthUser } from "../../hooks/useAuth";

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { data: currentUser } = useAuthUser();
  const {
    isNewPostModalOpen,
    setIsNewPostModalOpen,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
  } = useApp();

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col selection:bg-primary-container selection:text-on-primary-fixed">
      {/* Mobile Top Header */}
      <MobileHeader />

      {/* 3-Column Desktop / Mobile Responsive Shell */}
      <div className="max-w-7xl mx-auto flex justify-center min-h-screen w-full pt-14 lg:pt-0">
        {/* Left Navigation Rail (Desktop) */}
        <SidebarNav />

        {/* Center Main Stage (640px Max width) */}
        <main className="w-full max-w-160 min-h-screen shrink-0 overflow-x-hidden">
          {children}
        </main>

        {/* Right Trending & Follow Rail (Desktop XL) */}
        <RightSidebar />
      </div>

      {/* Mobile Bottom Navigation Rail */}
      <MobileNav />

      {/* Modals */}
      <NewPostModal
        isOpen={isNewPostModalOpen}
        onClose={() => setIsNewPostModalOpen(false)}
      />
      <EditProfileModal
        key={`${currentUser?._id ?? "anonymous"}-${currentUser?.updatedAt ?? ""}`}
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
      />
    </div>
  );
};
