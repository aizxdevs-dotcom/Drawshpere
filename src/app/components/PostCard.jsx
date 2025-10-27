import { useEffect, useState } from "react";
import { FaRegCommentDots, FaSmile, FaHandsHelping } from "react-icons/fa";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { MdThumbUp } from "react-icons/md";
import { BiDotsVerticalRounded } from "react-icons/bi";
import { FiEdit } from "react-icons/fi";
import { MdDeleteOutline } from "react-icons/md";
import { createReaction, getReactionCountsForPost, getReactions, deleteReaction, getReactionsForPost } from "../services/reactionService";
import { createComment, getComments } from "../services/commentService"; // ✅ import getComments
import { updatePost, deletePost } from "../services/postService";
import { useToast } from "../contexts/ToastContext";
import { getMe } from "../services/userService";

export default function PostCard({ post, onPostChanged }) {
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [comments, setComments] = useState([]); // ✅ to store fetched comments
  const [loadingComments, setLoadingComments] = useState(false); // ✅ loading state
  const [commentText, setCommentText] = useState("");
  const [commentImage, setCommentImage] = useState(null);
  const [commentPreview, setCommentPreview] = useState(null);
  const [liked, setLiked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [updatedText, setUpdatedText] = useState(post.content);
  const [error, setError] = useState("");
  const [reactionCount, setReactionCount] = useState(post.reaction_count || (post.reactions && post.reactions.length) || 0);
  const [reactionCounts, setReactionCounts] = useState({ like: 0, love: 0, haha: 0, care: 0, total: 0 });
  const [selectedReaction, setSelectedReaction] = useState(null);
  const toast = useToast();
  const [currentUser, setCurrentUser] = useState(null);

  // Safely format created date for display. If invalid or missing, show 'Unknown date'.
  const createdAtStr = (() => {
    try {
      const raw = post?.created_at;
      if (!raw) return "Unknown date";
      const d = new Date(raw);
      if (!d || isNaN(d.getTime())) return "Unknown date";
      return d.toLocaleString();
    } catch (e) {
      return "Unknown date";
    }
  })();

  // ✅ Function to toggle and load comments
  const toggleCommentBox = async () => {
    setShowCommentBox((prev) => !prev);

    // only fetch comments when showing
    if (!showCommentBox) {
      try {
        setLoadingComments(true);
        const data = await getComments(post.id);
        setComments(data.comments || data); // adjust based on API response
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load comments");
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const toggleMenu = () => setShowMenu((p) => !p);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updatePost(post.id, updatedText);
      setEditing(false);
      setShowMenu(false);
      if (onPostChanged) onPostChanged();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update post");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post.id);
      if (onPostChanged) onPostChanged();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete post");
    }
  };

  // load current user to determine ownership
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getMe();
        if (mounted) setCurrentUser(data.user || data);
      } catch (e) {
        // ignore
      }
    })();
    return () => (mounted = false);
  }, []);

  const isOwner = currentUser && (currentUser.user_id === post.author_id || currentUser.username === post.username);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await createComment(post.id, commentText, commentImage);
      setCommentText("");
      setCommentImage(null);
      setCommentPreview(null);
      toast.showToast("Comment added", "success");

      // ✅ Reload comments right after adding
      const updated = await getComments(post.id);
      setComments(updated.comments || updated);

    } catch (err) {
      setError(err.response?.data?.detail || "Error adding comment");
      toast.showToast(err.response?.data?.detail || "Error adding comment", "error");
    }
  };

  const handleReaction = async () => {
    try {
      await createReaction(post.id, "like");
      setLiked((p) => !p);
      setReactionCount((c) => (liked ? Math.max(0, c - 1) : c + 1));
    } catch (err) {
      setError(err.response?.data?.detail || "Error reacting");
      toast.showToast(err.response?.data?.detail || "Error reacting", "error");
    }
  };

  const handleReactionType = async (type) => {
    try {
      // If user already selected this reaction, then second click should remove it (unreact)
      if (selectedReaction === type) {
        // call delete reaction
        await deleteReaction(post.id);

        // Update counts optimistically: decrement this type and total
        setReactionCounts((prev) => {
          const next = { ...prev };
          if (next[type] > 0) next[type] = Math.max(0, next[type] - 1);
          next.total = Math.max(0, (next.total || 0) - 1);
          return next;
        });

        setReactionCount((c) => Math.max(0, c - 1));
        setSelectedReaction(null);
        toast.showToast(`${type} removed`, "success");
        return;
      }

      // create or change reaction
      await createReaction(post.id, type);

      // Update counts optimistically: decrement previous type if exists, increment new type
      setReactionCounts((prev) => {
        const prevCount = { ...prev };
        if (selectedReaction && prevCount[selectedReaction] > 0) {
          prevCount[selectedReaction] = Math.max(0, prevCount[selectedReaction] - 1);
          // total stays the same when switching types
        }
        prevCount[type] = (prevCount[type] || 0) + 1;
        prevCount.total = (prevCount.total || 0) + (selectedReaction ? 0 : 1);
        return prevCount;
      });

      setReactionCount((c) => c + (selectedReaction ? 0 : 1));
      setSelectedReaction(type);
      toast.showToast(`${type} added`, "success");
    } catch (err) {
      toast.showToast(err?.response?.data?.detail || `Failed to ${type}`, "error");
    }
  };

  // load counts and current user's reaction for this post (persist across refresh)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getReactionsForPost(post.id);
        if (!mounted) return;
        const counts = data?.counts || { like: 0, love: 0, haha: 0, care: 0, total: 0 };
        setReactionCounts(counts);
        setReactionCount(counts.total || 0);
        setSelectedReaction(data?.user_reaction || null);
      } catch (e) {
        // ignore
      }
    })();
    return () => (mounted = false);
  }, [post.id]);

  // handle file select for comment image
  const handleCommentImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    setCommentImage(file);
    const url = URL.createObjectURL(file);
    setCommentPreview(url);
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [startPointer, setStartPointer] = useState(null);

  const openImageModal = (url) => {
    if (!url) return;
    setModalImage(url);
    setIsZoomed(false);
    setTranslate({ x: 0, y: 0 });
    setModalOpen(true);
  };

  const closeImageModal = () => {
    setModalOpen(false);
    setModalImage(null);
    setIsZoomed(false);
    setTranslate({ x: 0, y: 0 });
  };

  // close modal on Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeImageModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 shadow-lg rounded-2xl p-5 w-full max-w-2xl mx-auto mb-6 text-white transition hover:bg-white/20">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-3">
          {post.profile_picture ? (
            <img
              src={post.profile_picture}
              alt={post.username}
              className="w-12 h-12 rounded-full object-cover border border-white/20"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-pink-500/30 flex items-center justify-center text-white font-semibold">
              {post.username?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          <div>
            <span className="font-semibold text-pink-300">{post.username}</span>
            <p className="text-sm text-gray-300">{createdAtStr}</p>
          </div>
        </div>

        {/* Menu */}
        <div className="relative">
          <button
            onClick={toggleMenu}
            className="p-1 rounded hover:bg-white/10 focus:outline-none"
          >
            <BiDotsVerticalRounded className="text-2xl text-gray-200" />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-black/70 border border-white/20 rounded-lg shadow-md backdrop-blur-md z-10">
              {isOwner && (
                <>
                  <button
                    onClick={() => {
                      setEditing(true);
                      setShowMenu(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-left hover:bg-white/10 text-gray-200"
                  >
                    <FiEdit className="mr-2" /> Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center w-full px-3 py-2 text-left hover:bg-red-600/40 text-red-300"
                  >
                    <MdDeleteOutline className="mr-2" /> Delete
                  </button>
                </>
              )}
              {!isOwner && (
                <div className="p-3 text-sm text-gray-300">Options</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content / Edit */}
      {editing ? (
        <form onSubmit={handleUpdate} className="mb-3">
          <textarea
            value={updatedText}
            onChange={(e) => setUpdatedText(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 bg-white/10 text-white border border-white/30 rounded focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none mb-2"
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-4 py-1 rounded-lg text-white font-semibold shadow-md hover:opacity-90"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-gray-300 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="text-gray-100 mb-3 whitespace-pre-wrap">{post.content}</p>
      )}

      {/* Post Image */}
      {post.image_url && (
        <div className="mb-3 mt-3 relative">
          <img
            src={post.image_url}
            alt="post"
            onClick={() => openImageModal(post.image_url)}
            className="w-full max-h-96 object-cover rounded-lg border border-white/20 cursor-pointer"
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              try {
                window.open(post.image_url, "_blank", "noopener,noreferrer");
              } catch (err) {
                // fallback: set location
                window.location.href = post.image_url;
              }
            }}
            title="Open image in new tab"
            className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-xs text-white px-2 py-1 rounded-md border border-white/10"
          >
            ↗
          </button>
        </div>
      )}

      {/* Comment Section */}
      {showCommentBox && (
        <div className="mt-4">
          {/* Comment List */}
          {loadingComments ? (
            <p className="text-gray-400">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-gray-400 text-sm">No comments yet.</p>
          ) : (
            <ul className="space-y-2 mb-3">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="bg-white/10 px-3 py-2 rounded-lg text-sm text-gray-100 flex items-start gap-3"
                >
                  <div className="w-8 flex-shrink-0">
                    {c.profile_picture ? (
                      <img
                        src={c.profile_picture}
                        alt={c.username}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-pink-500/30 flex items-center justify-center text-white text-xs">
                        {c.username?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div>
                      <span className="font-semibold text-pink-300 mr-2">
                        {c.username || "Anonymous"}
                      </span>
                      <span className="text-gray-300 text-xs">{new Date(c.created_at || Date.now()).toLocaleString()}</span>
                    </div>
                    <div className="mt-1">
                      <div>{c.content}</div>
                      {c.image_url && (
                        <div className="mt-2 w-40 rounded-md overflow-hidden relative">
                          <img
                            src={c.image_url}
                            alt="comment"
                            onClick={() => openImageModal(c.image_url)}
                            className="w-full rounded-md object-cover border border-white/10 cursor-pointer"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              try {
                                window.open(c.image_url, "_blank", "noopener,noreferrer");
                              } catch (err) {
                                window.location.href = c.image_url;
                              }
                            }}
                            title="Open image in new tab"
                            className="absolute top-1 right-1 bg-black/50 hover:bg-black/70 text-xs text-white px-2 py-1 rounded-md border border-white/10"
                          >
                            ↗
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Add Comment Box */}
          <form onSubmit={handleAddComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows="2"
              placeholder="Write a comment..."
              className="w-full px-3 py-2 bg-white/10 text-white placeholder-gray-300 border border-white/30 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2 resize-none"
            ></textarea>

            {/* image preview + file input */}
            {commentPreview && (
              <div className="mb-2 flex items-center">
                <img
                  src={commentPreview}
                  alt="preview"
                  onClick={() => openImageModal(commentPreview)}
                  className="w-32 rounded-md object-cover border border-white/20 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    try {
                      // revoke blob url if applicable
                      if (commentPreview && commentPreview.startsWith && commentPreview.startsWith("blob:")) {
                        URL.revokeObjectURL(commentPreview);
                      }
                    } catch (e) {
                      // ignore
                    }
                    setCommentImage(null);
                    setCommentPreview(null);
                  }}
                  className="ml-3 text-sm text-red-300 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <label className="cursor-pointer text-sm text-gray-300 hover:text-white">
                  <input type="file" accept="image/*" onChange={handleCommentImageChange} className="hidden" />
                  Add Image
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:opacity-90 text-white font-semibold px-4 py-2 rounded-lg shadow-md"
                >
                  Add Comment
                </button>
                <button
                  type="button"
                  onClick={() => setShowCommentBox(false)}
                  className="text-gray-300 hover:text-white text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Actions placed at bottom: reaction types and toggle comment */}
      <div className="flex items-center justify-between mt-4 text-gray-300">
        <div className="flex items-center space-x-3">
          <div className="relative inline-flex items-center">
            <button
              onClick={() => handleReactionType("haha")}
              title="Haha"
              aria-label="Haha"
              className="px-2 py-1 rounded hover:bg-white/5 hover:text-yellow-300 transition"
            >
              <FaSmile className="text-xl" />
            </button>
            {reactionCounts.haha > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-1 py-0.5 text-xs font-semibold text-white bg-white/10 rounded">
                {reactionCounts.haha}
              </span>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <button
              onClick={() => handleReactionType("like")}
              title="Like"
              aria-label="Like"
              className="px-2 py-1 rounded hover:bg-white/5 hover:text-blue-300 transition"
            >
              <MdThumbUp className="text-xl" />
            </button>
            {reactionCounts.like > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-1 py-0.5 text-xs font-semibold text-white bg-white/10 rounded">
                {reactionCounts.like}
              </span>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <button
              onClick={() => handleReactionType("love")}
              title="Love"
              aria-label="Love"
              className="px-2 py-1 rounded hover:bg-white/5 hover:text-red-400 transition"
            >
              <AiFillHeart className="text-xl text-pink-400" />
            </button>
            {reactionCounts.love > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-1 py-0.5 text-xs font-semibold text-white bg-white/10 rounded">
                {reactionCounts.love}
              </span>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <button
              onClick={() => handleReactionType("care")}
              title="Care"
              aria-label="Care"
              className="px-2 py-1 rounded hover:bg-white/5 hover:text-green-300 transition"
            >
              <FaHandsHelping className="text-xl" />
            </button>
            {reactionCounts.care > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-1 py-0.5 text-xs font-semibold text-white bg-white/10 rounded">
                {reactionCounts.care}
              </span>
            )}
          </div>

          <span className="text-sm ml-2">{reactionCount}</span>
        </div>

        <div>
          <button
            onClick={toggleCommentBox}
            className="flex items-center space-x-1 hover:text-pink-400 transition"
          >
            <FaRegCommentDots className="text-xl" />
            <span className="text-sm">Comment</span>
          </button>
        </div>
      </div>

      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      {/* Image modal (in-page viewing) */}
      {modalOpen && modalImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeImageModal}
        >
          <div className="relative max-w-4xl w-full mx-4">
            <div className="absolute top-2 right-2 flex items-center gap-2 z-50">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    window.open(modalImage, "_blank", "noopener,noreferrer");
                  } catch (err) {
                    window.location.href = modalImage;
                  }
                }}
                title="Open image in new tab"
                className="bg-black/40 hover:bg-black/60 text-white px-2 py-1 rounded-md text-sm border border-white/10"
              >
                ↗
              </button>

              <button
                onClick={closeImageModal}
                className="text-white bg-black/40 hover:bg-black/60 rounded-full p-2"
                aria-label="Close preview"
              >
                ✕
              </button>
            </div>

            <div
              className="bg-transparent p-4 rounded flex items-center justify-center overflow-hidden"
              onClick={(e) => e.stopPropagation()} // prevent backdrop click when interacting
            >
              <div
                className="relative w-full flex items-center justify-center"
                style={{ touchAction: isZoomed ? "none" : "auto" }}
              >
                <img
                  src={modalImage}
                  alt="preview"
                  className={`rounded transition-transform duration-200 ease-out ${isZoomed ? "cursor-grab" : "cursor-zoom-in"}`}
                  style={{
                    transform: `translate(${translate.x}px, ${translate.y}px) scale(${isZoomed ? 2 : 1})`,
                    maxHeight: "80vh",
                    objectFit: "contain",
                    userSelect: "none",
                  }}
                  draggable={false}
                  onClick={() => {
                    // toggle zoom on click
                    setIsZoomed((z) => !z);
                    if (isZoomed) setTranslate({ x: 0, y: 0 });
                  }}
                  onPointerDown={(e) => {
                    if (!isZoomed) return;
                    (e.target).setPointerCapture?.(e.pointerId);
                    setDragging(true);
                    setStartPointer({ x: e.clientX, y: e.clientY, tx: translate.x, ty: translate.y });
                  }}
                  onPointerMove={(e) => {
                    if (!isZoomed || !dragging || !startPointer) return;
                    const dx = e.clientX - startPointer.x;
                    const dy = e.clientY - startPointer.y;
                    setTranslate({ x: startPointer.tx + dx, y: startPointer.ty + dy });
                  }}
                  onPointerUp={(e) => {
                    if (!isZoomed) return;
                    try {
                      (e.target).releasePointerCapture?.(e.pointerId);
                    } catch (err) {}
                    setDragging(false);
                    setStartPointer(null);
                  }}
                />

                {/* helper hint when zoomed */}
                {isZoomed && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-white/80 bg-black/40 px-3 py-1 rounded">
                    Drag to move • Click to zoom out
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
