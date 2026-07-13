import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, useScroll, useTransform } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { contentAPI } from '../services/api';
import DestinationCard from '../components/DestinationCard';
import { DESTINATIONS } from '../data/destinations';
import { AuthContext } from '../context/AuthContext';
import { HomeFeedSkeleton } from '../components/ui/ExploreSkeleton';

// ── Hero Section with Staggered Text & Parallax Background ──
function HeroSection() {
  const { scrollY } = useScroll();
  
  // Parallax transform for the background image
  const bgY = useTransform(scrollY, [0, 500], [0, 175]);
  const bgScale = useTransform(scrollY, [0, 500], [1.05, 1.15]);
  const bgOpacity = useTransform(scrollY, [0, 500], [1, 0.6]);

  // Framer Motion staggered animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.2,
      }
    }
  };

  const textVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.25, 1, 0.5, 1] // Custom cubic-bezier for a premium feel
      }
    }
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut'
      }
    }
  };

  return (
    <div className="relative -mt-20 -mx-4 md:-mx-8 mb-16 overflow-hidden h-[60vh] md:h-[70vh] min-h-[460px] flex items-center justify-center text-center rounded-b-[2rem] shadow-xl bg-slate-950">
      {/* Parallax Background Image */}
      <motion.div 
        className="absolute inset-0 z-0"
        style={{ y: bgY, scale: bgScale, opacity: bgOpacity }}
      >
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=1600"
          alt="Explore the world"
          className="w-full h-full object-cover select-none"
        />
        {/* Dark overlay gradients for contrast and aesthetics */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/75 z-10" />
      </motion.div>

      {/* Content Container */}
      <motion.div
        className="relative z-20 max-w-4xl mx-auto px-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight drop-shadow-md select-none"
          variants={textVariants}
        >
          Discover the world
        </motion.h1>
        
        <motion.h2
          className="text-4xl md:text-6xl lg:text-7xl font-black bg-gradient-to-r from-teal-300 via-emerald-300 to-cyan-300 bg-clip-text text-transparent leading-tight tracking-tight mt-2 drop-shadow-md select-none"
          variants={textVariants}
        >
          one story at a time
        </motion.h2>

        <motion.div
          className="mt-8"
          variants={buttonVariants}
        >
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary-container transition-all transform active:scale-95 shadow-lg shadow-primary/30"
          >
            Start Exploring
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ── Parallax Carousel Wrapper ──
function ParallaxCarousel({ children }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [200, 700], [0, 80]);
  
  return (
    <motion.div style={{ y }}>
      {children}
    </motion.div>
  );
}

// ── Featured Destination Carousel ──────────────────────────────────────────
const CAROUSEL_SLIDES = DESTINATIONS; // all destinations become carousel slides
const AUTOPLAY_MS = 5000;

function FeaturedCarousel({ onNavigate, navSlug }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animDir, setAnimDir] = useState(null); // 'next' | 'prev'
  const [transitioning, setTransitioning] = useState(false);
  const timerRef = useRef(null);
  const total = CAROUSEL_SLIDES.length;

  const goTo = useCallback((idx, dir = 'next') => {
    if (transitioning) return;
    setAnimDir(dir);
    setTransitioning(true);
    setTimeout(() => {
      setCurrent((idx + total) % total);
      setTransitioning(false);
    }, 350);
  }, [transitioning, total]);

  const next = useCallback(() => goTo(current + 1, 'next'), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1, 'prev'), [current, goTo]);

  // Auto-play
  useEffect(() => {
    if (paused) return;
    timerRef.current = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(timerRef.current);
  }, [current, paused, next]);

  const slide = CAROUSEL_SLIDES[current];

  return (
    <section
      className="relative h-[450px] rounded-[2rem] overflow-hidden mb-12 shadow-2xl group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Slide images (crossfade) ── */}
      {CAROUSEL_SLIDES.map((d, i) => (
        <img
          key={d.slug}
          src={d.image}
          alt={d.locationLabel}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
          style={{
            opacity: i === current ? 1 : 0,
            transform: i === current ? 'scale(1.03)' : 'scale(1)',
            zIndex: i === current ? 1 : 0,
            pointerEvents: 'none',
          }}
          loading={i === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}

      {/* ── Gradient overlay ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-teal-900/80 via-transparent to-transparent z-10" />

      {/* ── Clickable overlay for whole-banner navigation ── */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onNavigate(slide)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate(slide); }}
        className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/60"
        aria-label={`Explore ${slide.locationLabel}`}
      />

      {/* ── Content ── */}
      <div
        className="absolute bottom-0 left-0 p-8 md:p-12 w-full flex flex-col md:flex-row md:items-end justify-between gap-6 z-20"
        style={{
          opacity: transitioning ? 0 : 1,
          transform: transitioning
            ? `translateX(${animDir === 'next' ? '-24px' : '24px'})`
            : 'translateX(0)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
        }}
      >
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-white/90 mb-2">
            <span className="material-symbols-outlined text-secondary-fixed text-lg">location_on</span>
            <span className="text-sm font-medium tracking-wide uppercase">Featured Experience</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight drop-shadow-lg">
            {slide.locationLabel}
          </h1>
          <p className="text-white/80 text-lg line-clamp-2 font-body max-w-md">{slide.description}</p>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); onNavigate(slide); }}
          className="bg-primary hover:bg-primary-container text-white px-8 py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-xl shadow-primary/20 flex items-center gap-3 shrink-0 z-30 relative"
        >
          Explore
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>

      {/* ── Prev / Next arrows ── */}
      <button
        onClick={(e) => { e.stopPropagation(); prev(); }}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100 shadow-lg"
        aria-label="Previous destination"
      >
        <span className="material-symbols-outlined text-xl">chevron_left</span>
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); next(); }}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100 shadow-lg"
        aria-label="Next destination"
      >
        <span className="material-symbols-outlined text-xl">chevron_right</span>
      </button>

      {/* ── Dot indicators ── */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5">
        {CAROUSEL_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); goTo(i, i > current ? 'next' : 'prev'); }}
            className="transition-all duration-300 rounded-full"
            style={{
              width: i === current ? 20 : 6,
              height: 6,
              background: i === current ? 'white' : 'rgba(255,255,255,0.45)',
            }}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* ── Slide counter badge ── */}
      <div className="absolute top-4 right-4 z-30 bg-black/40 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full">
        {current + 1} / {total}
      </div>

      {/* ── Loading spinner overlay (while navigating) ── */}
      {navSlug === slide.slug && (
        <div className="absolute inset-0 bg-black/35 flex items-center justify-center z-40">
          <span className="material-symbols-outlined text-white text-4xl animate-spin">progress_activity</span>
        </div>
      )}
    </section>
  );
}


export default function Home() {
    const { user } = useContext(AuthContext);
    const userId = user?._id || user?.id;
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [navSlug, setNavSlug] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchFeed = async () => {
            try {
                const res = await contentAPI.getFeed();
                setPosts(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchFeed();
    }, []);

    const handleLike = async (id) => {
        if (!userId) {
            toast.message('Sign in to like posts');
            return;
        }
        try {
            const res = await contentAPI.likePost(id);
            setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
        } catch (err) {
            toast.error(err.response?.data?.error || 'Could not update like.');
        }
    };

    const trending = DESTINATIONS;

    const handleDestinationClick = async (destination) => {
        setNavSlug(destination.slug);
        await new Promise((r) => setTimeout(r, 200));
        navigate(`/destination/${destination.slug}`, { state: { destination } });
    };
    return (
        <Layout>
            <main className="pb-24 lg:pb-12 px-4 md:px-8 xl:mr-80 page-transition">
                {/* Staggered Hero Text */}
                <HeroSection />

                {/* Featured Destination Carousel with Parallax */}
                <ParallaxCarousel>
                  <FeaturedCarousel
                      onNavigate={handleDestinationClick}
                      navSlug={navSlug}
                  />
                </ParallaxCarousel>

                {/* Social Feed Grid */}
                <div className="space-y-12">
                    <h2 className="text-2xl font-black tracking-tight text-on-surface border-l-4 border-primary pl-4">From Your Circle</h2>
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-2">
                        {loading ? (
                            <div className="col-span-full">
                                <HomeFeedSkeleton />
                            </div>
                        ) : posts.length === 0 ? (
                            <p className="text-center w-full py-10">No posts yet. Be the first to upload!</p>
                        ) : (
                            posts.map(post => (
                                <article key={post._id} className="bg-surface-container-lowest rounded-[2rem] overflow-hidden flex flex-col md:flex-row gap-0 group shadow-md border border-outline-variant/10 md:h-[320px]">
                                    <div className="md:w-[48%] relative h-[280px] md:h-full overflow-hidden">
                                        {post.isVideo ? (
                                            <video className="w-full h-full object-cover" src={post.imageUrl} controls muted playsInline />
                                        ) : (
                                            <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={post.location} src={post.imageUrl} loading="lazy" decoding="async"/>
                                        )}
                                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-tighter">
                                            {post.location}
                                        </div>
                                    </div>
                                    <div className="md:w-[52%] p-6 flex flex-col justify-between">
                                        <div>
                                            <Link
                                                to={`/user/${post.author?._id || post.author?.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="flex items-center gap-3 mb-5 group/author w-fit"
                                            >
                                                <div className="relative">
                                                    <img
                                                        className="w-10 h-10 rounded-full object-cover bg-surface-variant ring-2 ring-transparent group-hover/author:ring-primary transition-all duration-200"
                                                        alt={post.author?.username}
                                                        src={post.author?.profilePicture || `https://ui-avatars.com/api/?name=${post.author?.username || 'User'}&background=random`}
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-on-surface group-hover/author:text-primary transition-colors">@{post.author?.username}</h3>
                                                    <p className="text-xs text-on-surface-variant">Tap to view profile</p>
                                                </div>
                                            </Link>
                                            {post.title && <h4 className="font-bold text-base mb-2">{post.title}</h4>}
                                            <p className="text-on-surface-variant leading-relaxed mb-5 italic text-sm">"{post.caption}"</p>
                                            <div className="flex flex-wrap gap-2 mb-6">
                                                {post.tags?.map((tag, i) => (
                                                    <span key={i} className="bg-primary-container/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase">#{tag}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between pt-4 border-t border-surface-variant/30">
                                            <div className="flex gap-4">
                                                <button onClick={() => handleLike(post._id)} className="flex items-center gap-1.5 text-on-surface-variant hover:text-error transition-colors">
                                                    <span className="material-symbols-outlined text-xl">favorite</span>
                                                    <span className="text-sm font-semibold">{post.likes?.length || 0}</span>
                                                </button>
                                                <button className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors">
                                                    <span className="material-symbols-outlined text-xl">chat_bubble</span>
                                                    <span className="text-sm font-semibold">{post.comments?.length || 0}</span>
                                                </button>
                                            </div>
                                            <button className="text-on-surface-variant hover:text-primary transition-colors">
                                                <span className="material-symbols-outlined">share</span>
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))
                        )}
                    </div>
                </div>
            </main>

            {/* Right Sidebar - Trending */}
            <aside className="fixed right-0 top-0 h-full w-80 hidden xl:flex flex-col bg-surface-container-low border-l border-outline-variant/10 z-20">
                {/* Header */}
                <div className="px-5 pt-24 pb-3 shrink-0">
                    <div className="flex items-center justify-between mb-1">
                        <h2 className="text-base font-black text-on-surface tracking-tight">Trending Destinations</h2>
                        <span className="text-[10px] font-bold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {trending.length} places
                        </span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant font-medium">Handpicked by the community</p>
                </div>

                {/* Scrollable list */}
                <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-thin">
                    {trending.map((d, i) => (
                        <button
                            key={d.slug}
                            onClick={() => handleDestinationClick(d)}
                            disabled={navSlug === d.slug}
                            className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-surface-container transition-all duration-200 group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40 active:scale-[0.98]"
                        >
                            {/* Rank badge */}
                            <span className={`shrink-0 w-5 text-center text-[10px] font-black tabular-nums ${
                                i < 3 ? 'text-primary' : 'text-on-surface-variant/50'
                            }`}>
                                {i < 3 ? ['🥇','🥈','🥉'][i] : `${i + 1}`}
                            </span>

                            {/* Thumbnail */}
                            <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-md">
                                <img
                                    src={d.image}
                                    alt={d.locationLabel}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    loading="lazy"
                                    decoding="async"
                                />
                                {navSlug === d.slug && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-white text-base animate-spin">progress_activity</span>
                                    </div>
                                )}
                            </div>

                            {/* Text */}
                            <div className="flex-1 min-w-0">
                                <p className="font-black text-sm text-on-surface leading-tight truncate group-hover:text-primary transition-colors">
                                    {d.name}
                                </p>
                                <p className="text-[11px] text-on-surface-variant font-semibold truncate">{d.country}</p>
                                <div className="flex items-center gap-1 mt-0.5">
                                    <span className="material-symbols-outlined text-amber-400 text-[13px]" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
                                    <span className="text-[11px] font-bold text-on-surface-variant">{d.rating?.toFixed(1) ?? '—'}</span>
                                </div>
                            </div>

                            {/* Arrow */}
                            <span className="material-symbols-outlined text-on-surface-variant/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all text-lg shrink-0">
                                chevron_right
                            </span>
                        </button>
                    ))}
                </div>

                {/* Editor's Choice — sticky footer */}
                <div className="shrink-0 mx-4 mb-4 mt-2 p-4 bg-gradient-to-br from-primary/10 to-teal-500/10 rounded-2xl border border-primary/15">
                    <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="material-symbols-outlined text-primary text-[15px]" style={{fontVariationSettings:"'FILL' 1"}}>auto_awesome</span>
                        <h4 className="font-black text-sm text-on-surface">Editor's Choice</h4>
                    </div>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed mb-2.5">
                        "The hidden fjords of Norway are this season's most understated luxury. Private, vast, and breathtakingly quiet."
                    </p>
                    <a className="text-primary text-[11px] font-black flex items-center gap-1 hover:underline" href="#">
                        Read the Article
                        <span className="material-symbols-outlined text-[12px]">arrow_outward</span>
                    </a>
                </div>
            </aside>

            {/* Contextual FAB */}
            <button onClick={() => window.location.href='/upload'} className="fixed bottom-24 right-6 lg:bottom-10 lg:right-96 z-40 bg-secondary-container text-on-secondary-container w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 group border border-outline-variant/20">
                <span className="material-symbols-outlined text-3xl group-hover:rotate-90 transition-transform duration-300">add_a_photo</span>
            </button>
        </Layout>
    );
}
