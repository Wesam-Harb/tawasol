import React, { useEffect, useRef, useState } from "react";
import type { Post } from "../types";
import {
  Bookmark,
  Check,
  Copy,
  Heart,
  ImagePlus,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useLikePost, useBookmarkPost } from "../hooks/useUserInteractions";
import { Link } from "react-router-dom";
import { useAuthUser } from "../hooks/useAuth";
import { useUpdatePost } from "../hooks/useUpdatePost";
import { useDeletePost } from "../hooks/useDeletePost";

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { data: user } = useAuthUser();

  const [isLiked, setIsLiked] = useState(!!post.isLiked);
  const [isBookmarked, setIsBookmarked] = useState(!!post.isBookmarked);
  const [likesCount, setLikesCount] = useState(post.likesCount ?? 0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Edit states (text + image)
  const [isEditing, setIsEditing] = useState(false);
  const [editingContent, setEditingContent] = useState("");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const { mutate: toggleLike, isPending: likePending } = useLikePost();
  const { mutate: toggleBookmark, isPending: bookmarkPending } =
    useBookmarkPost();
  const { mutate: updatePost, isPending: updatePending } = useUpdatePost();
  const { mutate: deletePost, isPending: deletePending } = useDeletePost();

  const previousPostState = useRef({
    isLiked: post.isLiked,
    isBookmarked: post.isBookmarked,
    likesCount: post.likesCount,
  });

  useEffect(() => {
    if (
      previousPostState.current.isLiked !== post.isLiked ||
      previousPostState.current.likesCount !== post.likesCount ||
      previousPostState.current.isBookmarked !== post.isBookmarked
    ) {
      setIsLiked(!!post.isLiked);
      setIsBookmarked(!!post.isBookmarked);
      setLikesCount(post.likesCount ?? 0);
      previousPostState.current = {
        isLiked: post.isLiked,
        likesCount: post.likesCount,
        isBookmarked: post.isBookmarked,
      };
    }
  }, [post.isLiked, post.likesCount, post.isBookmarked]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    };
  }, [editPreviewUrl]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  };

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (bookmarkPending) return;
    const prevBookmarked = isBookmarked;
    setIsBookmarked(!prevBookmarked);
    toggleBookmark(
      { postId: post._id, IsBookmarked: prevBookmarked },
      { onError: () => setIsBookmarked(prevBookmarked) },
    );
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (likePending) return;
    const prevLiked = isLiked;
    const prevCount = likesCount;
    setIsLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    toggleLike(
      { postId: post._id, isLiked: prevLiked },
      {
        onError: () => {
          setIsLiked(prevLiked);
          setLikesCount(prevCount);
        },
      },
    );
  };

  const startEditingPost = () => {
    setIsMenuOpen(false);
    setIsConfirmingDelete(false);
    setIsEditing(true);
    setEditingContent(post.content || "");
    setEditImageFile(null);
    setEditPreviewUrl(null);
    setRemoveExistingImage(false);
  };

  const cancelEditingPost = () => {
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setIsEditing(false);
    setEditingContent("");
    setEditImageFile(null);
    setEditPreviewUrl(null);
    setRemoveExistingImage(false);
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    if (editPreviewUrl) {
      URL.revokeObjectURL(editPreviewUrl);
    }

    setEditImageFile(file);
    setEditPreviewUrl(URL.createObjectURL(file));
    setRemoveExistingImage(false);

    // Reset input value so re-selecting the same file still triggers onChange
    e.target.value = "";
  };

  const handleRemoveEditImage = () => {
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditImageFile(null);
    setEditPreviewUrl(null);
    setRemoveExistingImage(true);
  };

  const saveEditedPost = (e: React.FormEvent) => {
    e.preventDefault();
    const hasActiveImage =
      Boolean(editImageFile) || (Boolean(post.image) && !removeExistingImage);
    if ((!editingContent.trim() && !hasActiveImage) || updatePending) return;

    updatePost(
      {
        postId: post._id,
        content: editingContent.trim(),
        image: editImageFile,
        removeImage: removeExistingImage && !editImageFile,
      },
      {
        onSuccess: () => {
          cancelEditingPost();
          showToast("Post updated");
        },
        onError: () => showToast("Could not update post"),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (deletePending) return;
    deletePost(post._id, {
      onSuccess: () => {
        setIsConfirmingDelete(false);
        setIsMenuOpen(false);
        if (isEditing) cancelEditingPost();
        showToast("Post deleted");
      },
      onError: () => showToast("Could not delete post"),
    });
  };

  const isOwnPost = Boolean(user?._id && post.user?._id === user._id);

  // Determine which image (if any) to preview while editing
  const activeEditImageSrc =
    editPreviewUrl || (!removeExistingImage ? post.image : null);

  return (
    <article className="group/card relative border-b border-outline-variant/30 bg-surface p-space-md">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to={`/user/${post.user?._id}`}
          className="flex items-center gap-2.5 min-w-0"
        >
          {post.user?.image && (
            <img
              src={post.user.image}
              alt={post.user.username}
              className="h-10 w-10 rounded-full object-cover shrink-0"
            />
          )}
          <span className="font-bold text-on-surface truncate">
            {post.user?.username}
          </span>
        </Link>

        <div ref={menuContainerRef} className="relative shrink-0">
          {user?._id === post.user?._id && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen((prev) => !prev);
              }}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              className={`p-1.5 rounded-full transition-all cursor-pointer ${
                isMenuOpen
                  ? "bg-surface-container-high text-on-surface opacity-100"
                  : isOwnPost
                    ? "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 opacity-80 sm:opacity-70 sm:group-hover/card:opacity-100"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 opacity-60 sm:opacity-0 sm:group-hover/card:opacity-100"
              }`}
              title="Post options"
              aria-label="Post options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          )}

          {isMenuOpen && (
            <div
              role="menu"
              aria-label="Post options"
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-1.5 w-44 rounded-xl bg-surface-bright border border-outline-variant shadow-lg p-1.5 z-40 animate-fadeIn"
            >
              {isOwnPost ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={startEditingPost}
                    className="w-full px-3 py-2 rounded-lg text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-high/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-tertiary" />
                    <span>Edit post</span>
                  </button>
                  <div className="my-1 border-t border-outline-variant/60" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsEditing(false);
                      setIsConfirmingDelete(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-[13px] font-medium text-error hover:bg-error/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete post</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    navigator.clipboard
                      .writeText(post.content || "")
                      .then(() => showToast("Post text copied"))
                      .catch(() => showToast("Could not copy post"));
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-high/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-tertiary" />
                  <span>Copy post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      {isConfirmingDelete && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-error/30 bg-error-container/50 px-3.5 py-2.5 text-[13px]">
          <span className="text-on-error-container font-medium">
            Delete this post permanently?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={deletePending}
              className="px-2.5 py-1 rounded-lg font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deletePending}
              className="px-3 py-1 rounded-lg bg-[#DC2626] text-white font-semibold hover:bg-[#B91C1C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {deletePending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      )}

      {/* Body: Edit Form (Text + Image) OR Normal View */}
      {isEditing ? (
        <form onSubmit={saveEditedPost} className="mt-3 space-y-3">
          <textarea
            value={editingContent}
            onChange={(e) => setEditingContent(e.target.value)}
            rows={3}
            autoFocus
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container px-3.5 py-2.5 text-[15px] text-on-surface focus:border-primary focus:outline-none resize-none"
            placeholder="Edit your post..."
          />

          {/* ✅ Keep file input OUTSIDE conditional rendering so ref is never null */}
          <input
            ref={editFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleEditImageChange}
            className="hidden"
          />

          {/* Preview only renders when an image exists */}
          {activeEditImageSrc && (
            <div className="relative">
              <img
                src={activeEditImageSrc}
                alt="Edit attachment preview"
                className="max-h-96 w-full rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveEditImage}
                title="Remove image"
                className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => editFileInputRef.current?.click()}
              disabled={updatePending}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{activeEditImageSrc ? "Change image" : "Add image"}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEditingPost}
                disabled={updatePending}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[13px] font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={
                  updatePending ||
                  (!editingContent.trim() && !activeEditImageSrc)
                }
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-primary text-on-primary hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{updatePending ? "Saving..." : "Save"}</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {post.content && (
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-on-surface">
              {post.content}
            </p>
          )}

          {post.image && (
            <img
              src={post.image}
              alt="Post attachment"
              className="mt-3 max-h-125 w-full rounded-xl object-cover"
            />
          )}
        </>
      )}

      {/* Action Bar */}
      <div className="w-full flex items-center justify-around mt-space-sm text-on-surface-variant pt-space-xs">
        <button
          type="button"
          onClick={handleLikeClick}
          disabled={likePending}
          className={`flex items-center gap-1.5 group/like transition-colors cursor-pointer ${
            isLiked ? "text-rose-400 font-bold" : "hover:text-rose-400"
          }`}
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center group-hover/like:bg-rose-500/10">
            <Heart
              className={`w-4 h-4 ${isLiked ? "fill-rose-400 text-rose-400" : ""}`}
            />
          </div>
          <span className="text-[13px] tabular-nums">{likesCount}</span>
        </button>

        <Link
          to={`/post/${post._id}`}
          className="flex items-center gap-1.5 hover:text-primary-container group/comment transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center group-hover/comment:bg-primary-container/10">
            <MessageCircle className="w-4 h-4" />
          </div>
          <span className="text-[13px] group-hover/comment:text-primary-container tabular-nums">
            {post.commentsCount ?? 0}
          </span>
        </Link>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={bookmarkPending}
            className={`w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer ${
              isBookmarked
                ? "text-primary-container"
                : "hover:text-primary-container"
            }`}
            title="Bookmark"
          >
            <Bookmark
              className={`w-4 h-4 ${
                isBookmarked
                  ? "fill-primary-container text-primary-container"
                  : ""
              }`}
            />
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-surface-bright border border-outline-variant px-4 py-2.5 text-[13px] font-medium text-on-surface shadow-lg">
          {toastMessage}
        </div>
      )}
    </article>
  );
};

export default PostCard;
