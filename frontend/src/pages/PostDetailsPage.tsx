import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MoreHorizontal,
  Heart,
  Bookmark,
  Share2,
  MessageCircle,
  Send,
  CheckCircle2,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
} from "lucide-react";
import { useGetPostById } from "../hooks/useGetPostByid";
import { useAuthUser } from "../hooks/useAuth";
import {
  useCreateComment,
  useUpdateComment,
  useDeleteComment,
  useLikePost,
  useBookmarkPost,
} from "../hooks/useUserInteractions";

import { useGetPostComments } from "../hooks/useGetPostComments";

export const PostDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const user = useAuthUser().data;
  const { mutate: addReply } = useCreateComment();
  const { mutate: toggleLike, isPending: likePending } = useLikePost();
  const { mutate: toggleBookmark, isPending: bookmarkPending } =
    useBookmarkPost();
  const { mutate: updateComment } = useUpdateComment();
  const { mutate: deleteComment } = useDeleteComment();

  const comments = useGetPostComments(id ?? "").data?.data.comments;
  const [commentText, setCommentText] = useState("");
  const [openMenuReplyId, setOpenMenuReplyId] = useState<string | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [confirmDeleteReplyId, setConfirmDeleteReplyId] = useState<
    string | null
  >(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const commentInputRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Find the post by ID (fallback to first post if invalid)
  const { data: post, isError } = useGetPostById(id ?? "");
  const [isLikedOverride, setIsLikedOverride] = useState<{
    postId: string;
    value: boolean;
  } | null>(null);
  const [isBookmarkedOverride, setIsBookmarkedOverride] = useState<{
    postId: string;
    value: boolean;
  } | null>(null);

  const isLiked =
    post && isLikedOverride?.postId === post._id
      ? isLikedOverride.value
      : (post?.isLiked ?? false);
  const isBookmarked =
    post && isBookmarkedOverride?.postId === post._id
      ? isBookmarkedOverride.value
      : (post?.isBookmarked ?? false);

  useEffect(() => {
    // Focus comment composer if requested by URL query or default scroll
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (bookmarkPending) return;

    const previousBookmarked = isBookmarked;
    setIsBookmarkedOverride({
      postId: post?._id as string,
      value: !previousBookmarked,
    });

    toggleBookmark(
      {
        postId: post?._id as string,
        IsBookmarked: isBookmarked as boolean,
      },
      {
        onError: () => {
          setIsBookmarkedOverride({
            postId: post?._id as string,
            value: previousBookmarked,
          });
          showToast("Could not update bookmark");
        },
        onSuccess: () => {
          showToast(
            previousBookmarked
              ? "Post removed from bookmarks"
              : "Post bookmarked",
          );
        },
      },
    );
  };
  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (likePending || !post) return;

    const previousIsLiked = isLiked;
    setIsLikedOverride({ postId: post._id, value: !previousIsLiked });

    toggleLike(
      {
        postId: post._id,
        isLiked: previousIsLiked,
      },
      {
        onError: () => {
          setIsLikedOverride({ postId: post._id, value: previousIsLiked });
          showToast("Could not update like");
        },
        onSuccess: () => {
          showToast(previousIsLiked ? "Like removed" : "Post liked");
        },
      },
    );
  };

  const startEditingComment = (replyId: string, currentContent: string) => {
    setOpenMenuReplyId(null);
    setConfirmDeleteReplyId(null);
    setEditingReplyId(replyId);
    setEditingContent(currentContent);
  };

  const cancelEditingComment = () => {
    setEditingReplyId(null);
    setEditingContent("");
  };

  const showToast = (msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  };

  const saveEditedComment = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!editingContent.trim()) return;
    updateComment(
      { commentId, content: editingContent.trim() },
      {
        onSuccess: () => {
          setEditingReplyId(null);
          setEditingContent("");
          showToast("Comment updated");
        },
        onError: () => showToast("Could not update comment"),
      },
    );
  };

  if (isError || !post) {
    return (
      <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 p-space-lg flex flex-col items-center justify-center text-center bg-background">
        <h2 className="text-[20px] font-bold text-on-surface mb-2">
          Pulse Not Found
        </h2>
        <p className="text-[14px] text-on-surface-variant mb-4">
          This post might have been removed or is temporarily unavailable on the
          mesh.
        </p>
        <button
          onClick={() => navigate("/home")}
          className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary-fixed font-bold text-[14px] shadow-lg shadow-primary-container/30 hover:opacity-90 transition-opacity cursor-pointer"
        >
          Return to Timeline
        </button>
      </div>
    );
  }

  const author = post.user;

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard
      .writeText(url)
      .then(() => showToast("Post permalink copied to clipboard"))
      .catch(() => showToast("Could not copy post link"));
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    addReply(
      { postId: post._id, content: commentText.trim() },
      {
        onSuccess: () => {
          setCommentText("");
          showToast("Comment added");
        },
        onError: () => showToast("Could not add comment"),
      },
    );
  };

  const handleConfirmDelete = (replyId: string) => {
    deleteComment(
      { commentId: replyId, postId: post._id },
      {
        onSuccess: () => {
          setConfirmDeleteReplyId(null);
          setOpenMenuReplyId(null);
          if (editingReplyId === replyId) {
            cancelEditingComment();
          }
          showToast("Comment deleted");
        },
        onError: () => showToast("Could not delete comment"),
      },
    );
  };

  return (
    <div className="w-full max-w-160 min-h-screen border-r border-outline-variant/30 pb-28 lg:pb-12 bg-background relative selection:bg-primary-container selection:text-on-primary-fixed">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2 rounded-xl bg-surface-container-highest/95 backdrop-blur-md text-on-surface border border-primary/30 shadow-2xl flex items-center gap-2 text-[13px] font-bold animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/20 px-space-md flex items-center justify-between">
        <div className="flex items-center gap-space-md">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[18px] font-extrabold text-on-surface tracking-tight">
              Post Details
            </h1>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          title="Share post"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </header>

      {/* Main Post Section */}
      <article className="p-space-md sm:p-space-lg border-b border-outline-variant/20">
        {/* Author Details Header */}
        <div className="flex items-start justify-between gap-space-sm mb-space-md">
          <div className="flex items-center gap-space-sm min-w-0">
            <div className="relative">
              <img
                src={
                  author?.image ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80"
                }
                alt={author?.username || "Post author"}
                className="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-outline-variant/30"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background" />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[16px] font-extrabold text-on-surface hover:underline cursor-pointer">
                  {author?.username || "Unknown user"}
                </span>
              </div>
            </div>
          </div>

          <button
            className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            title="Post options"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Post Text Content */}
        <div className="text-[17px] sm:text-[18px] text-on-surface leading-relaxed whitespace-pre-line mb-space-md font-normal select-text">
          {post.content.split(" ").map((word, i) => {
            if (word.startsWith("#")) {
              return (
                <span
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/explore");
                  }}
                  className="text-primary hover:underline cursor-pointer font-medium"
                >
                  {word}{" "}
                </span>
              );
            }
            if (word.startsWith("@")) {
              return (
                <span
                  key={i}
                  className="text-secondary hover:underline cursor-pointer font-medium"
                >
                  {word}{" "}
                </span>
              );
            }
            return word + " ";
          })}
        </div>

        {/* Media Presentation */}
        {post.image && (
          <div className="rounded-2xl overflow-hidden border border-outline-variant/30 mb-space-md shadow-sm">
            {/* Standard Image */}
            <div className="relative w-full max-h-110 overflow-hidden bg-surface-container-lowest">
              <img
                src={post.image}
                alt={author?.username || "Post attachment"}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Timestamp & Origin Metadata */}
        <div className="py-space-sm border-b border-outline-variant/20 text-[13px] text-outline flex items-center gap-2 flex-wrap">
          <span>{post.createdAt.toString().split("T")[0]}</span>
        </div>

        {/* Action Icon Row */}
        <div className="flex items-center justify-around py-space-xs pt-space-sm text-on-surface-variant">
          {/* Comment / Focus */}
          <button
            onClick={() => commentInputRef.current?.focus()}
            className="p-2.5 rounded-full hover:bg-primary-container/10 hover:text-primary transition-colors cursor-pointer group flex items-center gap-1.5"
            title="Reply"
          >
            {post.commentsCount}
            <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>

          {/* Like */}
          <button
            onClick={handleLikeClick}
            disabled={likePending}
            className={`p-2.5 rounded-full hover:bg-rose-500/10 transition-colors cursor-pointer group flex items-center gap-1.5 ${
              isLiked ? "text-rose-400" : "hover:text-rose-400"
            }`}
            title="Like"
          >
            {post.likesCount}
            <Heart
              className={`w-5 h-5 group-hover:scale-110 transition-transform ${
                isLiked ? "fill-rose-400 text-rose-400" : ""
              }`}
            />
          </button>

          {/* Bookmark */}
          <button
            onClick={handleBookmarkClick}
            className={`p-2.5 rounded-full hover:bg-primary-container/10 transition-colors cursor-pointer group flex items-center gap-1.5 ${
              isBookmarked ? "text-primary" : "hover:text-primary"
            }`}
            title="Bookmark"
          >
            <Bookmark
              className={`w-5 h-5 group-hover:scale-110 transition-transform ${
                isBookmarked ? "fill-primary text-primary" : ""
              }`}
            />
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="p-2.5 rounded-full hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer group"
            title="Share"
          >
            <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </article>

      {/* Reply / Comment Input Composer */}
      <section className="p-space-md sm:p-space-lg border-b border-outline-variant/20 bg-surface/40 backdrop-blur-sm">
        <div className="flex gap-space-sm">
          <img
            src={user?.image}
            alt={user?.username}
            className="w-10 h-10 rounded-full object-cover shrink-0 ring-1 ring-primary/30"
          />

          <form
            onSubmit={handleCommentSubmit}
            className="flex-1 flex flex-col gap-space-xs"
          >
            <div className="text-[12px] text-outline font-medium">
              Replying to{" "}
              <span className="text-primary font-bold">
                {author?.username || "Unknown user"}
              </span>
            </div>

            <textarea
              ref={commentInputRef}
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment on this post..."
              className="w-full bg-transparent text-on-surface text-[15px] placeholder:text-outline focus:outline-none resize-none leading-relaxed py-1"
            />

            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/10">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-1.5 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed text-[13px] font-bold shadow-[0_0_12px_rgba(0,210,255,0.35)] hover:shadow-[0_0_18px_rgba(0,210,255,0.5)] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  <span>Reply</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Comments List Header & Thread */}
      <section className="flex flex-col">
        <div className="px-space-md sm:px-space-lg py-3 border-b border-outline-variant/10 flex items-center justify-between bg-surface-container-lowest/30">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-on-surface">
              Comments & Discussion
            </h2>
          </div>
          {comments && comments.length > 0 && (
            <span className="text-[13px] text-on-surface-variant">
              {comments.length} comment
              {comments.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex flex-col">
          {comments?.length === 0 ? (
            <div className="p-space-xl text-center flex flex-col items-center justify-center text-outline">
              <MessageCircle className="w-10 h-10 mb-2 opacity-40 text-primary" />
              <h3 className="text-[15px] font-bold text-on-surface">
                No replies yet
              </h3>
              <p className="text-[13px] text-on-surface-variant max-w-xs mt-1">
                Be the first to share your thoughts and contribute to this
                thread.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/10">
              {comments?.map((comment, index) => {
                const isLast = index === comments.length - 1;
                const isOwnComment = comment.user._id === user?._id;
                const isConfirmingDelete = confirmDeleteReplyId === comment._id;
                const isMenuOpen = openMenuReplyId === comment._id;
                const isEditing = editingReplyId === comment._id;
                return (
                  <div
                    key={comment._id}
                    className="p-space-md sm:p-space-lg hover:bg-surface-container-low/40 transition-colors flex gap-space-sm sm:gap-space-md group relative"
                  >
                    {/* Avatar with optional thread guide line */}
                    <div className="flex flex-col items-center shrink-0">
                      <img
                        src={
                          comment.user.image ||
                          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80"
                        }
                        alt={comment.user.username}
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-outline-variant/20 shrink-0"
                      />
                      {!isLast && (
                        <div className="w-0.5 flex-1 bg-surface-container-high my-1 group-hover:bg-primary/20 transition-colors" />
                      )}
                    </div>

                    {/* Comment Content */}
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[14px] font-bold text-on-surface hover:underline cursor-pointer">
                            {comment.user.username}
                          </span>

                          {comment.user._id === post.user._id && (
                            <span className="px-1.5 py-0.2 rounded bg-primary-container/20 text-primary text-[10px] font-bold">
                              Author
                            </span>
                          )}
                          <span className="text-outline text-[12px]">·</span>
                          <span className="text-[12px] text-outline">
                            {comment.createdAt.split("T")[0]}
                          </span>
                        </div>

                        {/* Comment Options Menu */}
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuReplyId(
                                isMenuOpen ? null : comment._id,
                              );
                            }}
                            className={`p-1.5 rounded-full transition-all cursor-pointer ${
                              isMenuOpen
                                ? "bg-surface-container-high text-on-surface opacity-100"
                                : isOwnComment
                                  ? "text-outline hover:text-on-surface hover:bg-surface-container opacity-80 sm:opacity-60 sm:group-hover:opacity-100"
                                  : "text-outline hover:text-on-surface hover:bg-surface-container opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                            }`}
                            title="Comment options"
                            aria-label="Comment options"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {isMenuOpen && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 mt-1 w-44 rounded-xl bg-surface-container-highest/95 backdrop-blur-xl border border-outline-variant/30 shadow-2xl py-1.5 z-40 animate-fadeIn"
                            >
                              {isOwnComment ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startEditingComment(
                                        comment._id,
                                        comment.content,
                                      )
                                    }
                                    className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-high flex items-center gap-2.5 transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-primary" />
                                    <span>Edit comment</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuReplyId(null);
                                      setEditingReplyId(null);
                                      setConfirmDeleteReplyId(comment._id);
                                    }}
                                    className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete comment</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuReplyId(null);
                                    navigator.clipboard
                                      .writeText(comment.content)
                                      .then(() =>
                                        showToast("Comment text copied"),
                                      )
                                      .catch(() =>
                                        showToast("Could not copy comment"),
                                      );
                                  }}
                                  className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-high flex items-center gap-2.5 transition-colors cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5 text-primary" />
                                  <span>Copy comment</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Comment Body or Inline Editor */}
                      {isEditing ? (
                        <form
                          onSubmit={(e) => saveEditedComment(e, comment._id)}
                          className="mt-1.5 rounded-xl bg-surface-container-low border border-primary/40 p-3 flex flex-col gap-2.5 shadow-sm"
                        >
                          <textarea
                            autoFocus
                            rows={3}
                            maxLength={280}
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                cancelEditingComment();
                              } else if (
                                (e.metaKey || e.ctrlKey) &&
                                e.key === "Enter"
                              ) {
                                if (editingContent.trim()) {
                                  saveEditedComment(e, comment._id);
                                }
                              }
                            }}
                            className="w-full bg-transparent text-on-surface text-[14px] leading-relaxed focus:outline-none resize-none"
                            placeholder="Edit your comment..."
                          />
                          <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                            <span className="text-[11px] text-outline font-mono">
                              {280 - editingContent.length}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={cancelEditingComment}
                                className="px-3 py-1 rounded-full text-[12px] font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                              <button
                                type="submit"
                                disabled={
                                  !editingContent.trim() ||
                                  editingContent.trim() === comment.content
                                }
                                className="px-3.5 py-1 rounded-full bg-linear-to-r from-primary-container to-primary-fixed-dim text-on-primary-fixed text-[12px] font-bold shadow-[0_0_10px_rgba(0,210,255,0.3)] hover:opacity-95 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                            </div>
                          </div>
                        </form>
                      ) : (
                        <p className="text-[14px] text-on-surface leading-relaxed whitespace-pre-line mt-0.5">
                          {comment.content}
                        </p>
                      )}

                      {/* Inline Delete Confirmation */}
                      {isConfirmingDelete && (
                        <div className="mt-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3 flex-wrap animate-fadeIn">
                          <span className="text-[12px] font-semibold text-rose-300">
                            Delete this comment permanently?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteReplyId(null)}
                              className="px-3 py-1 rounded-full text-[12px] font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(comment._id)}
                              className="px-3.5 py-1 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-[12px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Comment Actions */}
                      {/* <div className="flex items-center justify-between pt-2 text-outline">
                        <div className="flex items-center gap-space-lg">
                          <button
                            type="button"
                            onClick={() => {
                              setCommentText(
                                `@${comment.user.handle.replace("@", "")} `,
                              );
                              commentInputRef.current?.focus();
                            }}
                            className="inline-flex items-center gap-1.5 text-[12px] hover:text-primary transition-colors cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleCommentLike(reply.id)}
                            className={`inline-flex items-center gap-1.5 text-[12px] transition-colors cursor-pointer ${
                              isLiked
                                ? "text-rose-400 font-bold"
                                : "hover:text-rose-400"
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${isLiked ? "fill-rose-400" : ""}`}
                            />
                            <span>{isLiked ? "1" : "0"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex items-center gap-1 text-[12px] hover:text-on-surface transition-colors cursor-pointer"
                            title="Share reply"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {isOwnComment && !isEditing && !isConfirmingDelete && (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                startEditingComment(reply.id, reply.content)
                              }
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                              title="Edit comment"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuReplyId(null);
                                setConfirmDeleteReplyId(reply.id);
                              }}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-on-surface-variant hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div> */}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PostDetailsPage;
