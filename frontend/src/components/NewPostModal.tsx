import React, { useRef, useState } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { useAuthUser } from "../hooks/useAuth";
import { useCreatePost } from "../hooks/useCreatePost";
interface NewPostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewPostModal: React.FC<NewPostModalProps> = ({
  isOpen,
  onClose,
}) => {
  const user = useAuthUser().data;
  const { mutate: publishPost, isPending } = useCreatePost();
  const [content, setContent] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  if (!isOpen) return null;

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    publishPost(
      { content: content.trim(), image: selectedMedia },
      {
        onSuccess: () => {
          setContent("");
          removeSelectedMedia();
        },
      },
    );
    setContent("");
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    // Revoke previous preview URL if replacing an image
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedMedia(file);
    setPreviewUrl(URL.createObjectURL(file));

    // Reset input value so selecting the same file again triggers onChange
    e.target.value = "";
  };

  const removeSelectedMedia = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedMedia(null);
    setPreviewUrl(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-space-sm sm:p-space-md bg-black/70 backdrop-blur-md">
      <div className="relative w-full max-w-140 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl p-space-md flex flex-col max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between pb-space-sm border-b border-outline-variant/20 mb-space-sm">
          <span className="text-[16px] font-bold text-on-surface">
            Compose Cosmic Pulse
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Composer Area */}
        <div className="flex gap-space-sm">
          <img
            src={user?.image}
            alt={user?.username}
            className="w-10 h-10 rounded-full object-cover shrink-0 ring-1 ring-primary/40"
          />
          <div className="flex-1 flex flex-col">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening in your universe?"
              rows={4}
              className="w-full bg-transparent text-on-surface placeholder:text-outline text-[16px] resize-none focus:outline-none py-1"
            />

            {previewUrl && (
              <div className="relative mt-space-xs rounded-xl overflow-hidden bg-surface-container w-full h-36 max-w-sm group border border-outline-variant/20 shadow-sm">
                <img
                  src={previewUrl}
                  alt={`${previewUrl} preview`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-surface-container-lowest/80 via-transparent to-black/30" />
                <button
                  type="button"
                  onClick={removeSelectedMedia}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface/80 backdrop-blur-md text-on-surface flex items-center justify-center hover:bg-surface-container-highest transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between pt-space-md border-t border-outline-variant/20 mt-space-md">
          <div className="flex items-center gap-1 text-primary-container">
            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
              title="Add media"
            >
              <ImageIcon className="w-4 h-4" />
            </button>
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*"
              onChange={handleMediaChange}
              className="hidden"
            />
          </div>

          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={handleCreatePost}
              disabled={!content.trim() || isPending}
              className="px-space-md py-1.5 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed text-[14px] font-bold shadow-[0_0_16px_-2px_rgba(0,210,255,0.45)] hover:shadow-[0_0_20px_rgba(0,210,255,0.6)] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Posting" : "Post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
