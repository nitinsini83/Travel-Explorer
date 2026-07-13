import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import Layout from '../components/layout/Layout';
import PostModal from '../components/PostModal';
import { AuthContext } from '../context/AuthContext';
import { contentAPI, authAPI } from '../services/api';

export default function UserProfile() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useContext(AuthContext);

    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activePostId, setActivePostId] = useState(null);
    const [activePost, setActivePost] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followersCount, setFollowersCount] = useState(0);

    const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'reels'

    // If viewer is viewing their own profile, redirect to /profile
    const isOwn = currentUser && (currentUser._id === userId || currentUser.id === userId);

    useEffect(() => {
        if (isOwn) { navigate('/profile', { replace: true }); return; }

        const fetch = async () => {
            setLoading(true);
            try {
                // Fetch public user info and their posts
                const [postsRes, userRes] = await Promise.all([
                    contentAPI.getUserPosts(userId),
                    authAPI.getUser(userId)
                ]);
                setPosts(postsRes.data);
                setProfile(userRes.data);
                
                // Set follow state if logged in
                if (currentUser) {
                    const currentId = currentUser._id || currentUser.id;
                    const followers = userRes.data.followers || [];
                    setIsFollowing(followers.some(id => String(id) === String(currentId)));
                }
                setFollowersCount(userRes.data.followers?.length || 0);

            } catch (err) {
                console.error("Profile load error:", err);
                const msg = err.response?.data?.error || err.message || 'Unknown error';
                setError(`Could not load this profile. Details: ${msg}`);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [userId, isOwn, navigate, currentUser]);

    const handleFollow = async () => {
        if (!currentUser) return;
        try {
            const res = await authAPI.followUser(userId);
            setIsFollowing(res.data.following);
            setFollowersCount(res.data.followersCount);
            toast.success(res.data.following ? `Following @${profile.username}` : `Unfollowed @${profile.username}`);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to update follow status.');
        }
    };

    const handleMessage = () => {
        toast.info("Messaging system coming soon! Raiding user DMs is in development.");
    };

    if (loading) {
        return (
            <Layout>
                <main className="pt-24 min-h-screen flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-surface-container-high animate-pulse" />
                        <div className="h-4 w-32 rounded-full bg-surface-container-high animate-pulse" />
                    </div>
                </main>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <main className="pt-24 min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-4 block">person_off</span>
                        <p className="font-bold text-on-surface">{error}</p>
                        <button onClick={() => navigate(-1)} className="mt-4 text-primary font-bold hover:underline">Go back</button>
                    </div>
                </main>
            </Layout>
        );
    }

    const username = profile?.username || 'Traveler';
    const avatar = profile?.profilePicture
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&size=150`;
    const bio = profile?.bio || '';
    const followingCount = profile?.following?.length ?? 0;
    const tier = profile?.tier || 'Explorer';
    const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);

    // Filter posts according to active tab
    const displayedPosts = activeTab === 'posts' ? posts : posts.filter(p => p.isVideo);

    return (
        <Layout>
            <main className="pt-24 pb-20 px-4 md:px-6 max-w-2xl mx-auto min-h-screen">
                
                {/* ── Profile Header (Instagram style) ── */}
                <div className="mb-6">
                    {/* Top Row: Avatar and Stats */}
                    <div className="flex items-center gap-6 md:gap-10 mb-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0 w-[86px] h-[86px]">
                            <img 
                                src={avatar} 
                                alt={username} 
                                className="w-[86px] h-[86px] rounded-full object-cover border border-outline-variant/20 shadow-sm"
                            />
                        </div>

                        {/* Stats columns */}
                        <div className="flex-grow flex justify-around items-center max-w-[340px]">
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{posts.length}</span>
                                <span className="text-xs text-on-surface-variant font-medium">posts</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{totalLikes}</span>
                                <span className="text-xs text-on-surface-variant font-medium">likes</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{followersCount}</span>
                                <span className="text-xs text-on-surface-variant font-medium">followers</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <span className="font-black text-sm md:text-base text-on-surface">{followingCount}</span>
                                <span className="text-xs text-on-surface-variant font-medium">following</span>
                            </div>
                        </div>
                    </div>

                    {/* Display name, Tier badge, and Bio */}
                    <div className="mb-5 text-left">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h1 className="text-sm font-bold text-on-surface">@{username}</h1>
                            <span className="bg-primary/10 text-primary text-[9px] font-black px-2 py-0.5 rounded-full border border-primary/20 tracking-wider">
                                {tier}
                            </span>
                        </div>
                        {bio ? (
                            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                                {bio}
                            </p>
                        ) : (
                            <p className="text-xs md:text-sm text-on-surface-variant/50 italic leading-relaxed">
                                A mysterious traveler with no bio yet...
                            </p>
                        )}
                    </div>

                    {/* Buttons row */}
                    <div className="flex gap-2 mb-6">
                        {currentUser ? (
                            <button 
                                onClick={handleFollow}
                                className={`flex-1 text-xs font-bold py-2 rounded-lg transition-all border ${
                                    isFollowing 
                                        ? 'bg-surface-container-high hover:bg-error/10 hover:text-error hover:border-error/30 text-on-surface border-outline-variant/30' 
                                        : 'bg-primary text-white border-primary hover:opacity-90'
                                }`}
                                type="button"
                            >
                                {isFollowing ? 'Following' : 'Follow'}
                            </button>
                        ) : (
                            <Link 
                                to="/login" 
                                className="flex-1 bg-primary text-white text-xs font-bold py-2 rounded-lg hover:opacity-90 transition-opacity text-center flex items-center justify-center border border-primary"
                            >
                                Sign in to follow
                            </Link>
                        )}
                        <button 
                            onClick={handleMessage} 
                            className="flex-1 bg-surface-container-high hover:bg-surface-variant text-on-surface text-xs font-bold py-2 rounded-lg transition-colors border border-outline-variant/20"
                            type="button"
                        >
                            Message
                        </button>
                    </div>
                </div>

                {/* Story Highlights Row */}
                <div className="flex gap-4 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-outline-variant/10">
                    {[
                        { id: 1, name: 'Rome 🇮🇹', img: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=200' },
                        { id: 2, name: 'Kyoto 🇯🇵', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=200' },
                        { id: 3, name: 'Paris 🇫🇷', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=200' },
                        { id: 4, name: 'Stays', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=200' },
                    ].map((hl) => (
                        <div key={hl.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
                            <div className="w-14 h-14 rounded-full p-[2px] border border-outline-variant/30 flex items-center justify-center bg-surface dark:bg-slate-900">
                                <img src={hl.img} alt={hl.name} className="w-full h-full rounded-full object-cover" />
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
                </div>

                {/* Grid Content */}
                {displayedPosts.length === 0 ? (
                    <div className="text-center py-16 text-on-surface-variant font-bold text-xs uppercase tracking-wider">
                        No Posts Yet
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
            </main>

            <PostModal
                isOpen={Boolean(activePostId)}
                postId={activePostId || ''}
                initialPost={activePost}
                currentUserId={currentUser?._id}
                onClose={() => {
                    setActivePostId(null);
                    setActivePost(null);
                }}
                onPostUpdated={(updated) => {
                    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
                    setActivePost((prev) => (prev?._id === updated._id ? { ...prev, ...updated } : prev));
                }}
                onPostDeleted={(deletedId) => {
                    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
                }}
            />
        </Layout>
    );
}
