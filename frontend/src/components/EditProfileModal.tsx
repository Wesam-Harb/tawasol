import React, { useRef, useState } from "react";
import { X, Camera } from "lucide-react";
import { useAuthUser } from "../hooks/useAuth";
import { useUpdateProfile } from "../hooks/useUpdateProfile";
interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { data: currentUser } = useAuthUser();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const [name, setName] = useState(currentUser?.username || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [image, setImage] = useState(currentUser?.image || "");
  const [coverImage, setCoverImage] = useState(currentUser?.coverImage || "");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("username", name);
    formData.append("bio", bio);

    const avatarFile = imageInputRef.current?.files?.[0];
    const coverFile = coverImageInputRef.current?.files?.[0];
    if (avatarFile) formData.append("image", avatarFile);
    if (coverFile) formData.append("coverImage", coverFile);

    updateProfile(formData, { onSuccess: onClose });
  };

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    setPreview: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    const file = event.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-space-sm sm:p-space-md bg-black/70 backdrop-blur-md">
      <div className="relative w-full max-w-140 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl p-space-md sm:p-space-lg flex flex-col max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between pb-space-sm border-b border-outline-variant/20 mb-space-md">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-[18px] font-bold text-on-surface">
              Edit Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="px-4 py-1.5 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed font-bold text-[14px] shadow-sm hover:opacity-95 active:scale-95 transition-all cursor-pointer"
          >
            Save
          </button>
        </div>

        {/* Banner Preview & Change */}
        <div
          onClick={() => coverImageInputRef.current?.click()}
          className="relative w-full h-32 rounded-xl overflow-visible bg-surface-container-high mb-12 cursor-pointer"
        >
          {coverImage && (
            <img
              src={coverImage}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <button
              type="button"
              className="p-2 rounded-full bg-black/60 text-white cursor-pointer hover:bg-black/80 transition-colors"
              aria-label="Change cover image"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <input
            ref={coverImageInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => handleImageChange(event, setCoverImage)}
            className="hidden"
          />

          {/* Avatar on Banner */}
          <div className="absolute -bottom-10 left-4 w-20 h-20 rounded-full p-1 bg-surface-container-lowest ring-2 ring-primary">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                imageInputRef.current?.click();
              }}
              className="absolute inset-0 z-100 rounded-full cursor-pointer"
              aria-label="Change profile image"
            >
              {image && (
                <img
                  src={image}
                  alt={currentUser?.username}
                  className="w-full h-full rounded-full object-cover"
                />
              )}
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => handleImageChange(event, setImage)}
              className="hidden"
            />
            <div className="pointer-events-none z-200 absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Inputs */}
        <form onSubmit={handleSave} className="space-y-space-md pt-2">
          <div className="space-y-1">
            <label className="text-[12px] font-medium text-on-surface-variant">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-on-surface text-[14px] focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-medium text-on-surface-variant">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-on-surface text-[14px] focus:outline-none focus:border-primary transition-colors resize-none"
            />
          </div>
        </form>
      </div>
    </div>
  );
};
