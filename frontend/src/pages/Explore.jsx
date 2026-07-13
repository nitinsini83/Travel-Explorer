import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';

// ── Cursor image pool – different travel destinations ──────────────────────
const CURSOR_PLACES = [
  { src: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=220&q=80', label: 'Santorini' },
  { src: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=220&q=80', label: 'Kyoto' },
  { src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=220&q=80', label: 'Maldives' },
  { src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=220&q=80', label: 'Alps' },
  { src: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=220&q=80', label: 'Rome' },
  { src: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=220&q=80', label: 'Venice' },
  { src: 'https://images.unsplash.com/photo-1549880338-65dd4bc8a023?w=220&q=80', label: 'Norway' },
  { src: 'https://images.unsplash.com/photo-1583505676359-577ed173874c?w=220&q=80', label: 'Bangkok' },
];

// ── Custom cursor component ────────────────────────────────────────────────
function ExploreCursor({ containerRef }) {
  const cursorRef = useRef(null);
  const [images, setImages] = useState([]);
  const lastSpawn = useRef(0);
  const imgIndex = useRef(0);
  const mousePos = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      mousePos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };

      // Update cursor ring via RAF
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${mousePos.current.x}px, ${mousePos.current.y}px)`;
        cursorRef.current.style.opacity = '1';
      }

      // Spawn a floating place image every 350ms
      const now = Date.now();
      if (now - lastSpawn.current > 350) {
        lastSpawn.current = now;
        const place = CURSOR_PLACES[imgIndex.current % CURSOR_PLACES.length];
        imgIndex.current++;
        const id = now + Math.random();
        // Small random offset so images don't stack
        const ox = (Math.random() - 0.5) * 60;
        const oy = (Math.random() - 0.5) * 40;
        setImages((prev) => [
          ...prev.slice(-6), // keep max 7 at a time
          { id, src: place.src, label: place.label, x: mousePos.current.x + ox, y: mousePos.current.y + oy, born: now },
        ]);
      }
    };

    const onLeave = () => {
      if (cursorRef.current) cursorRef.current.style.opacity = '0';
    };

    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);

    // Cleanup stale images
    const interval = setInterval(() => {
      const cutoff = Date.now() - 1400;
      setImages((prev) => prev.filter((img) => img.born > cutoff));
    }, 200);

    return () => {
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      clearInterval(interval);
    };
  }, [containerRef]);

  return (
    <>
      {/* Custom cursor ring */}
      <div
        ref={cursorRef}
        className="pointer-events-none absolute top-0 left-0 z-50 opacity-0 transition-opacity duration-200"
        style={{ willChange: 'transform', marginLeft: '-22px', marginTop: '-22px' }}
      >
        <div
          className="w-11 h-11 rounded-full border-2 border-white/80 shadow-lg shadow-black/30"
          style={{ backdropFilter: 'blur(2px)', background: 'rgba(255,255,255,0.08)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/90 shadow"
        />
      </div>

      {/* Floating place images */}
      {images.map((img) => (
        <div
          key={img.id}
          className="pointer-events-none absolute z-40"
          style={{
            left: img.x,
            top: img.y,
            transform: 'translate(-50%, -50%)',
            animation: 'cursorImgFloat 1.4s ease-out forwards',
          }}
        >
          <div className="relative rounded-xl overflow-hidden shadow-2xl border-2 border-white/60" style={{ width: 110, height: 80 }}>
            <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <span className="absolute bottom-1 left-2 text-[10px] font-black text-white tracking-wide">{img.label}</span>
          </div>
        </div>
      ))}

      <style>{`
        @keyframes cursorImgFloat {
          0%   { opacity: 0;   transform: translate(-50%, -50%) scale(0.7) translateY(0px); }
          15%  { opacity: 1;   transform: translate(-50%, -50%) scale(1.05) translateY(-4px); }
          60%  { opacity: 0.9; transform: translate(-50%, -50%) scale(1)    translateY(-18px); }
          100% { opacity: 0;   transform: translate(-50%, -50%) scale(0.85) translateY(-40px); }
        }
      `}</style>
    </>
  );
}

import { Link, useSearchParams } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { toast } from 'sonner';
import Layout from '../components/layout/Layout';
import ExplorePostCard from '../components/explore/ExplorePostCard';
import { ExploreGridSkeleton } from '../components/ui/ExploreSkeleton';
import { contentAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function Explore() {
  const { user } = useContext(AuthContext);
  const userId = user?._id || user?.id;
  const followingIds = user?.following || [];
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const [filter, setFilter] = useState('All'); // 'All' | 'Photos' | 'Videos' | 'Following'
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [highlights, setHighlights] = useState({ trending: [], latest: [] });
  const [feedPosts, setFeedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const sentinelRef = useRef(null);
  const [autoAnimateGrid] = useAutoAnimate();

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const mergePost = useCallback((updated) => {
    setFeedPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
    setHighlights((h) => ({
      trending: h.trending.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)),
      latest: h.latest.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)),
    }));
  }, []);

  const handleViewsUpdate = useCallback((postId, views) => {
    setFeedPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, views } : p)));
    setHighlights((h) => ({
      trending: h.trending.map((p) => (p._id === postId ? { ...p, views } : p)),
      latest: h.latest.map((p) => (p._id === postId ? { ...p, views } : p)),
    }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const [hRes, fRes] = await Promise.all([
          contentAPI.getExploreHighlights(searchQuery || undefined),
          contentAPI.getExploreFeed({
            search: searchQuery || undefined,
            sort: 'latest',
            page: 1,
            limit: 24,
          }),
        ]);
        if (cancelled) return;
        setHighlights(hRes.data);
        setFeedPosts(fRes.data.posts);
        setHasMore(fRes.data.hasMore);
        setPage(1);
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          toast.error(err.response?.data?.error || 'Could not load the explore feed.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || loading) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const fRes = await contentAPI.getExploreFeed({
        search: searchQuery || undefined,
        sort: 'latest',
        page: nextPage,
        limit: 24,
      });
      setFeedPosts((prev) => [...prev, ...fRes.data.posts]);
      setHasMore(fRes.data.hasMore);
      setPage(nextPage);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load more posts.');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, loading, page, searchQuery]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const handleLike = async (post) => {
    if (!userId) {
      toast.message('Sign in to like posts', { description: 'Create a free account to interact with the community.' });
      return;
    }
    setBusyId(post._id);
    try {
      const res = await contentAPI.likePost(post._id);
      mergePost(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not update like.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSave = async (post) => {
    if (!userId) {
      toast.message('Sign in to save posts', { description: 'Bookmarks sync to your account.' });
      return;
    }
    const wasSaved = post.isSaved;
    setBusyId(post._id);
    try {
      const res = await contentAPI.savePost(post._id);
      mergePost(res.data);
      toast.success(wasSaved ? 'Removed from saved.' : 'Saved to your collection.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not save post.');
    } finally {
      setBusyId(null);
    }
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = localSearch.trim();
    if (q) setSearchParams({ search: q });
    else setSearchParams({});
  };

  const applyFilter = (postsList) => {
    let list = postsList || [];
    if (filter === 'Photos') {
      return list.filter(p => !p.isVideo);
    }
    if (filter === 'Videos') {
      return list.filter(p => p.isVideo);
    }
    if (filter === 'Following') {
      return list.filter(p => followingIds.some(fid => String(fid) === String(p.userId || p.author?._id || p.author)));
    }
    return list;
  };

  const heroRef = useRef(null);

  // Apply filters and deduplicate
  const trendingToShow = applyFilter(highlights.trending);
  const trendingIds = new Set(trendingToShow.map(p => String(p._id)));
  const latestToShow = applyFilter(feedPosts).filter(p => !trendingIds.has(String(p._id)));

  return (
    <Layout>
      <main className="pt-24 pb-28 px-4 md:px-8 max-w-7xl mx-auto">

        {/* ── Custom cursor hero zone ───────────────────────────────────── */}
        <div
          ref={heroRef}
          className="relative overflow-hidden rounded-3xl mb-8 cursor-none"
          style={{
            background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
            minHeight: 220,
          }}
        >
          <ExploreCursor containerRef={heroRef} />

          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }} />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 p-8 md:p-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-black tracking-widest uppercase bg-white/10 text-white/80 border border-white/20">
                  ✦ Move your cursor
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">Explore the World</h1>
              <p className="text-white/70 font-medium max-w-xl text-sm sm:text-base leading-relaxed">
                Curated travel photography and stories — trending by engagement, freshest by time.
              </p>
            </div>
            <form onSubmit={submitSearch} className="flex flex-col sm:flex-row gap-2 w-full lg:max-w-md">
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search places, captions, tags…"
                className="flex-1 px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-shadow backdrop-blur-sm"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-black hover:opacity-95 active:scale-[0.98] transition-all shadow-md cursor-none"
              >
                Search
              </button>
            </form>
          </div>
        </div>

        {searchQuery ? (
          <div className="mb-8 border-b border-outline-variant/20 pb-4">
            <h2 className="text-lg sm:text-xl font-black text-on-surface">
              Results for <span className="text-primary">&ldquo;{searchQuery}&rdquo;</span>
            </h2>
          </div>
        ) : null}

        {!userId ? (
          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest/80 dark:bg-slate-800/50 p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
            <p className="text-on-surface text-sm sm:text-base font-semibold leading-snug">
              Browsing as a guest. Sign in to like, save, and boost view counts on your favorites.
            </p>
            <Link
              to="/login"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-black hover:opacity-95 transition-opacity text-sm"
            >
              Sign in
            </Link>
          </div>
        ) : null}

        {/* Filter Chip Row */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-outline-variant/10 pb-4">
          {['All', 'Photos', 'Videos', 'Following'].map((tab) => {
            if (tab === 'Following' && !userId) return null;
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
                  active
                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                    : 'bg-surface-container-high hover:bg-surface-variant text-on-surface'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Bento Grid Trending Section */}
        <section className="mb-12">
          <h2 className="text-lg font-black text-on-surface mb-4">Trending</h2>
          {loading && trendingToShow.length === 0 ? (
            <ExploreGridSkeleton />
          ) : trendingToShow.length === 0 ? (
            <p className="text-on-surface-variant text-sm py-4">No trending posts match this filter.</p>
          ) : (
            <div ref={autoAnimateGrid} className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 md:auto-rows-[minmax(140px,1fr)]">
              {trendingToShow.map((post, i) => {
                let colSpan = 'col-span-1';
                let rowSpan = 'row-span-1';
                if (i === 0) {
                  colSpan = 'md:col-span-2';
                  rowSpan = 'md:row-span-2';
                } else if (i === 1 || i === 2) {
                  colSpan = 'md:col-span-2';
                  rowSpan = 'md:row-span-1';
                }
                return (
                  <ExplorePostCard
                    key={post._id}
                    post={post}
                    colSpan={colSpan}
                    rowSpan={rowSpan}
                    currentUserId={userId}
                    onLike={handleLike}
                    onSave={handleSave}
                    onViewsUpdate={handleViewsUpdate}
                    busyId={busyId}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Latest uploads standard grid */}
        <section className="mb-10">
          <h2 className="text-lg font-black text-on-surface mb-4">Latest uploads</h2>
          {loading && latestToShow.length === 0 ? (
            <ExploreGridSkeleton />
          ) : latestToShow.length === 0 ? (
            <p className="text-on-surface-variant text-sm py-4">No new uploads match this filter.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {latestToShow.map((post) => (
                <ExplorePostCard
                  key={post._id}
                  post={post}
                  colSpan="col-span-1"
                  rowSpan="row-span-1"
                  currentUserId={userId}
                  onLike={handleLike}
                  onSave={handleSave}
                  onViewsUpdate={handleViewsUpdate}
                  busyId={busyId}
                />
              ))}
            </div>
          )}

          <div ref={sentinelRef} className="h-16 flex items-center justify-center mt-8">
            {loadingMore ? (
              <span className="text-on-surface-variant text-sm font-bold flex items-center gap-2">
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
                Loading more…
              </span>
            ) : hasMore ? (
              <span className="text-on-surface-variant/50 text-xs font-semibold">Scroll for more</span>
            ) : (
              <span className="text-on-surface-variant/50 text-xs font-semibold">You are all caught up</span>
            )}
          </div>
        </section>

      </main>
    </Layout>
  );
}
