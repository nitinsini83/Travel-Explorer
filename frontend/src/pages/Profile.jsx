import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import Layout from '../components/layout/Layout';
import { AuthContext } from '../context/AuthContext';
import { authAPI, contentAPI } from '../services/api';
import PostModal from '../components/PostModal';

export default function Profile() {
    const { user } = useContext(AuthContext); 
    const [profile, setProfile] = useState({ username: '', email: '', bio: '', profilePicture: '', followers: [], following: [], tier: '' });
    const [posts, setPosts] = useState([]);
    const [savedPosts, setSavedPosts] = useState([]);
    const [activePostId, setActivePostId] = useState(null);
    const [activePost, setActivePost] = useState(null);
    
    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadingSaved, setLoadingSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'reels' | 'saved'

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                // Fetch User Profile Data
                const userRes = await authAPI.getProfile();
                setProfile(userRes.data);
                
                // Fetch User's Specific Posts
                const postsRes = await contentAPI.getUserPosts(userRes.data._id);
                setPosts(postsRes.data);
                
            } catch (err) {
                console.error('Error fetching profile data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfileData();
    }, []);

    useEffect(() => {
        if (activeTab === 'saved') {
            const fetchSaved = async () => {
                setLoadingSaved(true);
                try {
                    const res = await contentAPI.getSavedPosts();
                    setSavedPosts(res.data || []);
                } catch (err) {
                    console.error("Failed to load saved posts", err);
                } finally {
                    setLoadingSaved(false);
                }
            };
            fetchSaved();
        }
    }, [activeTab]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
            setPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');

        const formData = new FormData();
        formData.append('username', profile.username);
        formData.append('email', profile.email);
        formData.append('bio', profile.bio);
        if (file) formData.append('profilePicture', file);
        
        try {
            const res = await authAPI.updateProfile(formData);
            setMessage("Profile updated successfully!");
            setProfile(res.data.user);
            toast.success("Profile updated successfully!");
            setTimeout(() => setIsEditing(false), 1200);
        } catch (err) {
            setMessage("Failed to update profile. " + (err.response?.data?.error || err.message));
            toast.error("Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    const handleShareProfile = () => {
        const profileUrl = `${window.location.origin}/user/${profile._id}`;
        navigator.clipboard.writeText(profileUrl);
        toast.success("Profile link copied to clipboard!");
    };

    if (loading) return <Layout><div className="pt-24 text-center text-on-surface-variant font-medium">Loading Profile...</div></Layout>;

    // Filter posts according to active tab
    let displayedPosts = [];
    if (activeTab === 'posts') {
        displayedPosts = posts;
    } else if (activeTab === 'reels') {
        displayedPosts = posts.filter(p => p.isVideo);
    } else if (activeTab === 'saved') {
        displayedPosts = savedPosts;
    }

    return (
        <Layout>
            <main className="pt-24 pb-20 px-4 md:px-6 max-w-2xl mx-auto min-h-screen">
                
                {/* ── Profile Header (Instagram style) ── */}
                <div className="mb-6">
                    {/* Top Row: Avatar and Stats */}
                    <div className="flex items-center gap-6 md:gap-10 mb-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0 relative group w-[86px] h-[86px]">
                            <img 
                                src={preview || profile.profilePicture || `https://ui-avatars.com/api/?name=${profile.username || 'User'}&background=random&size=150`} 
                                alt={profile.username} 
                                className="w-[86px] h-[86px] rounded-full object-cover border border-outline-variant/20 shadow-sm"
                            />
                            {isEditing && (
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="material-symbols-outlined text-white text-lg">photo_camera</span>
                                    <input type="file" name="profilePicture" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                </div>
                            )}
                        </div>

                        {/* Stats columns */}
                        <div className="flex-grow flex justify-around items-center max-w-[340px]">
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{posts.length}</span>
                                <span className="text-xs text-on-surface-variant font-medium">posts</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{profile.followers?.length || 0}</span>
                                <span className="text-xs text-on-surface-variant font-medium">followers</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{profile.following?.length || 0}</span>
                                <span className="text-xs text-on-surface-variant font-medium">following</span>
                            </div>
                        </div>
                    </div>

                    {/* Display name, Tier badge, and Bio */}
                    <div className="mb-5 text-left">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h1 className="text-sm font-bold text-on-surface">@{profile.username}</h1>
                            <span className="bg-primary/10 text-primary text-[9px] font-black px-2 py-0.5 rounded-full border border-primary/20 tracking-wider">
                                {profile.tier || 'Explorer'}
                            </span>
                        </div>
                        {!isEditing ? (
                            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                                {profile.bio || "A mysterious traveler with no bio yet..."}
                            </p>
                        ) : null}
                    </div>

                    {/* Buttons row */}
                    {!isEditing ? (
                        <div className="flex gap-2 mb-6">
                            <button 
                                onClick={() => setIsEditing(true)} 
                                className="flex-1 bg-surface-container-high hover:bg-surface-variant text-on-surface text-xs font-bold py-2 rounded-lg transition-colors border border-outline-variant/20"
                                type="button"
                            >
                                Edit profile
                            </button>
                            <button 
                                onClick={handleShareProfile} 
                                className="flex-1 bg-surface-container-high hover:bg-surface-variant text-on-surface text-xs font-bold py-2 rounded-lg transition-colors border border-outline-variant/20"
                                type="button"
                            >
                                Share profile
                            </button>
                        </div>
                    ) : (
                        <div className="flex justify-end mb-4">
                            <button 
                                onClick={() => setIsEditing(false)} 
                                className="text-xs font-bold text-error uppercase tracking-wider hover:underline"
                                type="button"
                            >
                                Cancel editing
                            </button>
                        </div>
                    )}
                </div>

                {/* --- EDITING FORM --- */}
                {isEditing && (
                    <div className="bg-surface-container-low rounded-2xl p-6 mb-8 shadow-sm border border-outline-variant/20">
                        <h2 className="text-sm font-black uppercase tracking-wider text-on-surface-variant mb-4">Edit Profile</h2>
                        {message && (
                            <div className={`p-3 rounded-xl mb-4 font-bold text-xs ${message.includes('successfully') ? 'bg-primary-container text-on-primary-container' : 'bg-error-container text-on-error-container'}`}>
                                {message}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 uppercase tracking-wide">Username</label>
                                <input type="text" name="username" value={profile.username} onChange={handleChange} className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-2.5 text-xs text-on-surface focus:ring-primary" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 uppercase tracking-wide">Email</label>
                                <input type="email" name="email" value={profile.email} onChange={handleChange} className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-2.5 text-xs text-on-surface focus:ring-primary" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 uppercase tracking-wide">Bio</label>
                                <textarea name="bio" value={profile.bio} onChange={handleChange} rows="3" className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-2.5 text-xs text-on-surface focus:ring-primary" />
                            </div>
                            <button type="submit" disabled={saving} className="bg-primary text-on-primary px-6 py-2.5 rounded-full text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2">
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                )}

                {/* --- NORMAL PROFILE FEED (HIGHLIGHTS, TABS, GRID) --- */}
                {!isEditing && (
                    <>
                        {/* Story Highlights Row */}
                        <div className="flex gap-4 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-outline-variant/10">
                            {[
                                { id: 1, name: 'Rome 🇮🇹', img: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=200' },
                                { id: 2, name: 'Kyoto 🇯🇵', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=200' },
                                { id: 3, name: 'Paris 🇫🇷', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=200' },
                                { id: 4, name: 'Vibe Check', img: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=200' },
                                { id: 5, name: 'Stays', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=200' },
                                { id: 6, name: '+ New', isAdd: true },
                            ].map((hl) => (
                                <div key={hl.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
                                    <div className="w-14 h-14 rounded-full p-[2px] border border-outline-variant/30 flex items-center justify-center bg-surface dark:bg-slate-900">
                                        {hl.isAdd ? (
                                            <div className="w-full h-full rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                                                <span className="material-symbols-outlined text-base">add</span>
                                            </div>
                                        ) : (
                                            <img src={hl.img} alt={hl.name} className="w-full h-full rounded-full object-cover" />
                                        )}
                                    </div>
                                    <span className="text-[9px] text-on-surface-variant font-bold truncate max-w-[56px]">{hl.name}</span>
                                </div>
                            ))}
                        </div>

                        {/* Tab Bar */}
                        <div className="flex border-b border-outline-variant/15 justify-around mb-4">
                            <button
                                type="button"
                                onClick={() => setActiveTab('posts')}
                                className={`flex-1 py-3.5 flex justify-center items-center border-b-2 transition-all ${
                                    activeTab === 'posts'
                                        ? 'border-on-surface text-on-surface'
                                        : 'border-transparent text-slate-400 dark:text-slate-500'
                                }`}
                            >
                                <span className="material-symbols-outlined text-lg" style={activeTab === 'posts' ? { fontVariationSettings: "'FILL' 1" } : {}}>grid_on</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('reels')}
                                className={`flex-1 py-3.5 flex justify-center items-center border-b-2 transition-all ${
                                    activeTab === 'reels'
                                        ? 'border-on-surface text-on-surface'
                                        : 'border-transparent text-slate-400 dark:text-slate-500'
                                }`}
                            >
                                <span className="material-symbols-outlined text-lg" style={activeTab === 'reels' ? { fontVariationSettings: "'FILL' 1" } : {}}>play_circle</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('saved')}
                                className={`flex-1 py-3.5 flex justify-center items-center border-b-2 transition-all ${
                                    activeTab === 'saved'
                                        ? 'border-on-surface text-on-surface'
                                        : 'border-transparent text-slate-400 dark:text-slate-500'
                                }`}
                            >
                                <span className="material-symbols-outlined text-lg" style={activeTab === 'saved' ? { fontVariationSettings: "'FILL' 1" } : {}}>bookmark</span>
                            </button>
                        </div>

                        {/* Grid Content */}
                        {activeTab === 'saved' && loadingSaved ? (
                            <div className="text-center py-10 text-xs text-on-surface-variant font-medium">Loading bookmarks...</div>
                        ) : displayedPosts.length === 0 ? (
                            <div className="text-center py-16 text-on-surface-variant font-bold text-xs uppercase tracking-wider">
                                {activeTab === 'saved' ? 'No Bookmarked Posts' : 'No Posts Yet'}
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 gap-[2px]">
                                {displayedPosts.map((post) => (
                                    <button
                                        key={post._id}
                                        type="button"
                                        onClick={() => {
                                            setActivePostId(post._id);
                                            setActivePost(post);
                                        }}
                                        className="relative aspect-square overflow-hidden bg-surface-container-highest cursor-pointer focus:outline-none"
                                    >
                                        {post.isVideo ? (
                                            <video src={post.imageUrl} className="w-full h-full object-cover" muted playsInline />
                                        ) : (
                                            <img src={post.imageUrl} alt={post.location} className="w-full h-full object-cover" />
                                        )}
                                        {post.isVideo && (
                                            <div className="absolute top-2 right-2 text-white drop-shadow-md z-10 flex items-center justify-center">
                                                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/0 hover:bg-black/35 transition-colors flex items-center justify-center opacity-0 hover:opacity-100 duration-200">
                                            <div className="flex gap-4 text-white font-black text-xs md:text-sm">
                                                <div className="flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-xs md:text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                                                    {post.likes?.length || 0}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-xs md:text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>chat_bubble</span>
                                                    {post.comments?.length || 0}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </main>

            <PostModal
                isOpen={Boolean(activePostId)}
                postId={activePostId || ''}
                initialPost={activePost}
                currentUserId={user?._id}
                onClose={() => {
                    setActivePostId(null);
                    setActivePost(null);
                }}
                onPostUpdated={(updated) => {
                    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
                    setSavedPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
                    setActivePost((prev) => (prev?._id === updated._id ? { ...prev, ...updated } : prev));
                }}
                onPostDeleted={(deletedId) => {
                    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
                    setSavedPosts((prev) => prev.filter((p) => p._id !== deletedId));
                }}
            />
        </Layout>
    );
}
