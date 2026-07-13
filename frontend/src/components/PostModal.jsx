import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { toast } from 'sonner';
import { contentAPI } from '../services/api';
import { recordViewOnce } from '../utils/viewTracking';

function formatDateTime(value) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return '';
  }
}

function getShareUrl(postId) {
  const origin = window.location?.origin || '';
  return `${origin}/post/${encodeURIComponent(postId)}`;
}

export default function PostModal({
  postId,
  initialPost = null,
  currentUserId = null,
  isOpen,
  onClose,
  onPostUpdated,
  onPostDeleted,
}) {
  const overlayRef = useRef(null);
  const [autoAnimateParent] = useAutoAnimate();
  const [post, setPost] = useState(initialPost);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ caption: '', location: '' });
  const [editFile, setEditFile] = useState(null);
  const [saved, setSaved] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('saved_posts') || '[]'));
    } catch {
      return new Set();
    }
  });

  const isOwner = useMemo(() => {
    const authorId = post?.author?._id || post?.author;
    if (!authorId || !currentUserId) return false;
    return String(authorId) === String(currentUserId);
  }, [post, currentUserId]);

  const isLiked = useMemo(() => {
    if (!post?.likes || !currentUserId) return false;
    return post.likes.some((id) => String(id) === String(currentUserId));
  }, [post, currentUserId]);

  const isSaved = useMemo(() => {
    if (!post?._id) return false;
    if (currentUserId && Array.isArray(post.savedBy)) {
      return post.savedBy.some((id) => String(id) === String(currentUserId));
    }
    return saved.has(post._id);
  }, [saved, post, currentUserId]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const run = async () => {
      setError('');
      setMenuOpen(false);
      setEditing(false);
      setEditFile(null);
      if (!initialPost) setPost(null);
      setLoading(true);
      try {
        const res = await contentAPI.getPost(postId);
        if (!active) return;
        setPost(res.data);
        if (currentUserId) {
          const vr = await recordViewOnce(postId);
          if (active && vr?.views != null) {
            setPost((p) => (p ? { ...p, views: vr.views } : p));
          }
        }
      } catch (e) {
        if (!active) return;
        setError(e.response?.data?.error || 'Failed to load post.');
      } finally {
        if (active) setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [isOpen, postId, initialPost, currentUserId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose?.();
  };

  const toggleSave = async () => {
    if (!post?._id) return;
    if (currentUserId) {
      setBusy(true);
      setError('');
      try {
        const res = await contentAPI.savePost(post._id);
        setPost(res.data);
        onPostUpdated?.(res.data);
      } catch (e) {
        const msg = e.response?.data?.error || 'Failed to save.';
        setError(msg);
        toast.error(msg);
      } finally {
        setBusy(false);
      }
      return;
    }
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(post._id)) next.delete(post._id);
      else next.add(post._id);
      localStorage.setItem('saved_posts', JSON.stringify([...next]));
      return next;
    });
  };

  const handleLike = async () => {
    if (!post?._id) return;
    if (!currentUserId) {
      toast.message('Sign in to like posts');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await contentAPI.likePost(post._id);
      setPost((prev) => ({ ...(prev || {}), ...res.data }));
      onPostUpdated?.(res.data);
    } catch (e) {
      const msg = e.response?.data?.error || 'Failed to like.';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!post?._id) return;
    if (!currentUserId) {
      toast.message('Sign in to comment');
      return;
    }
    const text = commentText.trim();
    if (!text) return;
    setBusy(true);
    setError('');
    try {
      const res = await contentAPI.commentPost(post._id, text);
      setPost(res.data);
      setCommentText('');
      onPostUpdated?.(res.data);
    } catch (e2) {
      const msg = e2.response?.data?.error || 'Failed to add comment.';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const startEdit = () => {
    setEditing(true);
    setMenuOpen(false);
    setEditForm({
      caption: post?.caption || '',
      location: post?.location || '',
    });
  };

  const cancelEdit = () => {
    setEditing(false);
    setEditFile(null);
  };

  const handleUpdate = async () => {
    if (!post?._id) return;
    setBusy(true);
    setError('');
    try {
      const data = new FormData();
      data.append('caption', editForm.caption);
      data.append('location', editForm.location);
      if (editFile) data.append('image', editFile);
      const res = await contentAPI.updatePost(post._id, data);
      setPost(res.data);
      setEditing(false);
      setEditFile(null);
      onPostUpdated?.(res.data);
    } catch (e) {
      const msg = e.response?.data?.error || 'Failed to update post.';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!post?._id) return;
    const ok = window.confirm('Delete this post? This cannot be undone.');
    if (!ok) return;
    setBusy(true);
    setError('');
    try {
      await contentAPI.deletePost(post._id);
      onPostDeleted?.(post._id);
      onClose?.();
    } catch (e) {
      const msg = e.response?.data?.error || 'Failed to delete post.';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    if (!post?._id) return;
    const url = getShareUrl(post._id);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Travel Explorer', text: post.caption || 'Check this out', url });
        setMenuOpen(false);
        return;
      }
    } catch {
      // fallback below
    }
    try {
      await navigator.clipboard.writeText(url);
      setMenuOpen(false);
    } catch {
      setError('Could not copy link. Please copy from the address bar.');
    }
  };

  return createPortal(
    <div
      ref={overlayRef}
      onMouseDown={handleOverlayClick}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
    >
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-outline-variant/20 shadow-2xl animate-[modalIn_180ms_ease-out]">
        <div className="flex items-center justify-between p-4 md:p-5 border-b border-outline-variant/20">
          <div className="min-w-0">
            <p className="font-black text-on-surface line-clamp-1">{post?.location || 'Post'}</p>
            <p className="text-xs text-on-surface-variant font-semibold">{post?.createdAt ? formatDateTime(post.createdAt) : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSave}
              className="p-2 rounded-xl hover:bg-surface-container-lowest border border-outline-variant/15"
              aria-label="Save post"
              title="Save"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>
                bookmark
              </span>
            </button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="p-2 rounded-xl hover:bg-surface-container-lowest border border-outline-variant/15"
                aria-label="Options"
              >
                <span className="material-symbols-outlined">more_vert</span>
              </button>
              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 rounded-2xl border border-outline-variant/20 shadow-xl overflow-hidden">
                  {isOwner ? (
                    <>
                      <button onClick={startEdit} className="w-full text-left px-4 py-3 hover:bg-surface-container-lowest font-bold text-sm">
                        Edit Post
                      </button>
                      <button onClick={handleDelete} className="w-full text-left px-4 py-3 hover:bg-surface-container-lowest font-bold text-sm text-error">
                        Delete Post
                      </button>
                      <div className="h-px bg-outline-variant/20" />
                    </>
                  ) : null}
                  <button onClick={handleShare} className="w-full text-left px-4 py-3 hover:bg-surface-container-lowest font-bold text-sm">
                    Share Post
                  </button>
                </div>
              ) : null}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-surface-container-lowest border border-outline-variant/15"
              aria-label="Close"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {error ? (
          <div className="p-4 bg-error-container text-on-error-container font-semibold">{error}</div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-5">
          {/* Media */}
          <div className="md:col-span-3 bg-black">
            <div className="relative aspect-square md:aspect-auto md:h-[520px] flex items-center justify-center">
              {loading ? (
                <span className="material-symbols-outlined text-white text-4xl animate-spin">progress_activity</span>
              ) : post?.isVideo ? (
                <video src={post.imageUrl} className="w-full h-full object-contain" controls playsInline />
              ) : (
                <img src={post?.imageUrl} alt={post?.location || 'Post'} className="w-full h-full object-contain" />
              )}
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-2 p-4 md:p-6 flex flex-col">
            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest mb-2">Location</label>
                  <input
                    value={editForm.location}
                    onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                    className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest mb-2">Caption</label>
                  <textarea
                    value={editForm.caption}
                    onChange={(e) => setEditForm((p) => ({ ...p, caption: e.target.value }))}
                    rows={4}
                    className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest mb-2">Replace media (optional)</label>
                  <input type="file" accept="image/*,video/*" onChange={(e) => setEditFile(e.target.files?.[0] || null)} />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={cancelEdit}
                    className="flex-1 px-5 py-3 rounded-xl font-black bg-surface-container-lowest border border-outline-variant/20 text-on-surface hover:bg-surface-container transition-colors"
                    disabled={busy}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdate}
                    className="flex-1 px-5 py-3 rounded-xl font-black bg-primary text-white hover:bg-primary/90 active:scale-95 transition-transform"
                    disabled={busy}
                  >
                    {busy ? 'Updating…' : 'Update'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-on-surface font-bold leading-relaxed whitespace-pre-wrap">
                  {post?.caption || <span className="text-on-surface-variant">No caption.</span>}
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <button
                    onClick={handleLike}
                    className={[
                      'flex items-center gap-2 font-black px-4 py-2 rounded-xl border transition-colors',
                      isLiked ? 'bg-error-container text-on-error-container border-outline-variant/20' : 'bg-surface-container-lowest text-on-surface border-outline-variant/20 hover:bg-surface-container',
                    ].join(' ')}
                    disabled={busy}
                  >
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: isLiked ? "'FILL' 1" : "'FILL' 0" }}>
                      favorite
                    </span>
                    {post?.likes?.length || 0}
                  </button>
                  <div className="text-sm font-bold text-on-surface-variant">
                    {post?.comments?.length || 0} comments
                  </div>
                </div>

                <div className="mt-5 flex-1 overflow-auto border-t border-outline-variant/15 pt-4">
                  <div ref={autoAnimateParent} className="space-y-3">
                    {(post?.comments || []).slice().reverse().map((c, idx) => (
                      <div key={`${c._id || idx}`} className="bg-surface-container-lowest rounded-2xl p-3 border border-outline-variant/10">
                        <p className="text-xs text-on-surface-variant font-black">
                          @{c.user?.username || 'user'}
                          <span className="ml-2 font-semibold">{c.createdAt ? formatDateTime(c.createdAt) : ''}</span>
                        </p>
                        <p className="text-on-surface font-semibold mt-1">{c.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleComment} className="mt-4 flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment…"
                    className="flex-1 p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 rounded-xl bg-primary text-white font-black hover:bg-primary/90 active:scale-95 transition-transform"
                  >
                    Post
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { transform: translateY(10px) scale(0.98); opacity: 0; }
          to { transform: translateY(0px) scale(1); opacity: 1; }
        }
      `}</style>
    </div>,
    document.body
  );
}

