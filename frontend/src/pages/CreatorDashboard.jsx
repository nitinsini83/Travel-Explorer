import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { contentAPI } from '../services/api';

export default function CreatorDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalViews: 0, totalLikes: 0, earnings: "0.00" });
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [editing, setEditing] = useState(null); // post
    const [editForm, setEditForm] = useState({ title: '', location: '', caption: '', tags: '' });
    const [editFile, setEditFile] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const [analyticsRes, postsRes] = await Promise.all([
                    contentAPI.getAnalytics(),
                    contentAPI.getMyPosts(),
                ]);
                setStats(analyticsRes.data);
                setPosts(postsRes.data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    const openEdit = (p) => {
        setError('');
        setEditing(p);
        setEditFile(null);
        setEditForm({
            title: p.title || '',
            location: p.location || '',
            caption: p.caption || '',
            tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
        });
    };

    const closeEdit = () => {
        setEditing(null);
        setEditFile(null);
    };

    const handleDelete = async (id) => {
        const ok = window.confirm('Delete this post? This cannot be undone.');
        if (!ok) return;
        setBusyId(id);
        setError('');
        try {
            await contentAPI.deletePost(id);
            setPosts((prev) => prev.filter((p) => p._id !== id));
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete post.');
        } finally {
            setBusyId(null);
        }
    };

    const handleUpdate = async () => {
        if (!editing?._id) return;
        setBusyId(editing._id);
        setError('');
        try {
            const data = new FormData();
            data.append('title', editForm.title);
            data.append('location', editForm.location);
            data.append('caption', editForm.caption);
            data.append('tags', editForm.tags);
            if (editFile) data.append('image', editFile);

            const res = await contentAPI.updatePost(editing._id, data);
            const updated = res.data;
            setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
            closeEdit();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update post.');
        } finally {
            setBusyId(null);
        }
    };
    return (
        <Layout>
            <main className="pt-24 pb-32 px-6 lg:px-12 max-w-7xl mx-auto">
                {error ? (
                    <div className="mb-6 bg-error-container text-on-error-container p-4 rounded-xl font-semibold">
                        {error}
                    </div>
                ) : null}

                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-on-surface tracking-tight mb-2">Creator Studio</h1>
                        <p className="text-on-surface-variant font-medium">Track performance and earnings like YouTube Studio.</p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => navigate('/wallet')}
                            className="px-6 py-3 bg-secondary-fixed text-on-secondary-fixed rounded-xl font-bold flex items-center gap-2 hover:bg-secondary-fixed-dim transition-colors"
                        >
                            <span className="material-symbols-outlined">payments</span>
                            Withdraw Funds
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm flex flex-col gap-4 border-l-4 border-primary">
                        <div className="flex justify-between items-start">
                            <span className="text-on-surface-variant font-semibold uppercase tracking-widest text-xs">Total Views</span>
                            <span className="material-symbols-outlined text-primary opacity-40">visibility</span>
                        </div>
                        <div>
                            <span className="text-5xl font-black text-primary tracking-tighter">{loading ? '...' : stats.totalViews}</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm flex flex-col gap-4 border-l-4 border-secondary">
                        <div className="flex justify-between items-start">
                            <span className="text-on-surface-variant font-semibold uppercase tracking-widest text-xs">Total Likes</span>
                            <span className="material-symbols-outlined text-secondary opacity-40" style={{fontVariationSettings: "'FILL' 1"}}>favorite</span>
                        </div>
                        <div>
                            <span className="text-5xl font-black text-secondary tracking-tighter">{loading ? '...' : stats.totalLikes}</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm flex flex-col gap-4 border-l-4 border-tertiary">
                        <div className="flex justify-between items-start">
                            <span className="text-on-surface-variant font-semibold uppercase tracking-widest text-xs">Estimated Earnings</span>
                            <span className="material-symbols-outlined text-tertiary opacity-40">account_balance_wallet</span>
                        </div>
                        <div>
                            <span className="text-5xl font-black text-on-surface tracking-tighter">₹{loading ? '...' : stats.earnings}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-outline-variant/20 overflow-hidden shadow-sm">
                    <div className="p-6 flex items-center justify-between gap-4 border-b border-outline-variant/20">
                        <div>
                            <h2 className="text-xl font-black text-on-surface">Uploaded content</h2>
                            <p className="text-sm text-on-surface-variant font-medium">Your latest posts and engagement.</p>
                        </div>
                        <span className="text-sm font-black text-on-surface-variant">
                            {loading ? '...' : `${posts.length} items`}
                        </span>
                    </div>
                    <div className="divide-y divide-outline-variant/20">
                        {loading ? (
                            <div className="p-10 text-center text-on-surface-variant font-bold">Loading content…</div>
                        ) : posts.length === 0 ? (
                            <div className="p-10 text-center text-on-surface-variant font-bold">No uploads yet.</div>
                        ) : (
                            posts.map((p) => {
                                const likesCount = p.likes?.length || 0;
                                const viewsCount = p.views || 0;
                                const earnings = (likesCount * 1) + (viewsCount * 0.1);
                                return (
                                    <div key={p._id} className="p-6 flex flex-col md:flex-row gap-5 md:items-center">
                                        <div className="flex items-center gap-4 flex-1 min-w-0">
                                            {p.isVideo ? (
                                                <video src={p.imageUrl} className="w-20 h-20 rounded-2xl object-cover border border-outline-variant/20" muted controls playsInline />
                                            ) : (
                                                <img src={p.imageUrl} alt={p.title || p.location} className="w-20 h-20 rounded-2xl object-cover border border-outline-variant/20" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="font-black text-on-surface line-clamp-1">{p.title || p.location}</p>
                                                <p className="text-sm text-on-surface-variant font-medium line-clamp-1">{p.location}</p>
                                                <p className="text-xs text-on-surface-variant mt-1">
                                                    {new Date(p.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3 md:gap-6 md:w-[360px]">
                                            <div className="bg-surface p-3 rounded-xl border border-outline-variant/10">
                                                <p className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant">Views</p>
                                                <p className="text-lg font-black text-on-surface">{viewsCount}</p>
                                            </div>
                                            <div className="bg-surface p-3 rounded-xl border border-outline-variant/10">
                                                <p className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant">Likes</p>
                                                <p className="text-lg font-black text-on-surface">{likesCount}</p>
                                            </div>
                                            <div className="bg-surface p-3 rounded-xl border border-outline-variant/10">
                                                <p className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant">Earnings</p>
                                                <p className="text-lg font-black text-primary">₹{earnings.toFixed(1)}</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 md:ml-4">
                                            <button
                                                onClick={() => openEdit(p)}
                                                className="px-4 py-2 rounded-xl font-black text-sm bg-surface-container-lowest border border-outline-variant/20 hover:bg-surface-container transition-colors flex items-center gap-2"
                                                disabled={busyId === p._id}
                                            >
                                                <span className="material-symbols-outlined text-[18px]">edit</span>
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(p._id)}
                                                className="px-4 py-2 rounded-xl font-black text-sm bg-error-container text-on-error-container border border-outline-variant/20 hover:opacity-95 transition-opacity flex items-center gap-2"
                                                disabled={busyId === p._id}
                                            >
                                                <span className="material-symbols-outlined text-[18px]">delete</span>
                                                {busyId === p._id ? '...' : 'Delete'}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </main>

            {/* Edit Modal */}
            {editing ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50" onClick={closeEdit} />
                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-outline-variant/20 shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-outline-variant/20 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-black text-on-surface">Update post</h3>
                                <p className="text-sm text-on-surface-variant font-medium">Change details or replace media.</p>
                            </div>
                            <button onClick={closeEdit} className="p-2 rounded-xl hover:bg-surface-container-lowest">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-on-surface mb-2">Title</label>
                                    <input
                                        value={editForm.title}
                                        onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                                        className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                                        placeholder="Title"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-on-surface mb-2">Location</label>
                                    <input
                                        value={editForm.location}
                                        onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                                        className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                                        placeholder="Location"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-on-surface mb-2">Caption</label>
                                    <textarea
                                        value={editForm.caption}
                                        onChange={(e) => setEditForm((p) => ({ ...p, caption: e.target.value }))}
                                        rows={4}
                                        className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                                        placeholder="Caption"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-on-surface mb-2">Tags (comma separated)</label>
                                    <input
                                        value={editForm.tags}
                                        onChange={(e) => setEditForm((p) => ({ ...p, tags: e.target.value }))}
                                        className="w-full p-4 rounded-xl bg-surface-container focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
                                        placeholder="travel, aesthetic, city"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-on-surface mb-2">Replace media (optional)</label>
                                    <input
                                        type="file"
                                        accept="image/*,video/*"
                                        onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                                        className="w-full text-sm text-on-surface file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-container file:text-primary hover:file:bg-primary/20 transition-all cursor-pointer"
                                    />
                                </div>
                            </div>
                            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 overflow-hidden">
                                {editing.isVideo ? (
                                    <video src={editing.imageUrl} className="w-full h-full object-cover" controls muted playsInline />
                                ) : (
                                    <img src={editing.imageUrl} alt={editing.title || editing.location} className="w-full h-full object-cover" />
                                )}
                            </div>
                        </div>
                        <div className="p-6 border-t border-outline-variant/20 flex flex-col sm:flex-row gap-3 justify-end">
                            <button
                                onClick={closeEdit}
                                className="px-6 py-3 rounded-xl font-black bg-surface-container-lowest border border-outline-variant/20 text-on-surface hover:bg-surface-container transition-colors"
                                disabled={busyId === editing._id}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdate}
                                className="px-6 py-3 rounded-xl font-black bg-primary text-white hover:bg-primary/90 transition-transform active:scale-95"
                                disabled={busyId === editing._id}
                            >
                                {busyId === editing._id ? 'Updating…' : 'Update'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </Layout>
    );
}
