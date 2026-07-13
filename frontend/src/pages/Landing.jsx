import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Layout from '../components/layout/Layout';

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Custom Hook to lazy load background images when a section becomes visible
function useLazyBackground(ref, offset = '200px') {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsLoaded(true);
          observer.unobserve(el);
        }
      },
      { rootMargin: offset }
    );

    observer.observe(el);
    return () => {
      if (el) observer.unobserve(el);
    };
  }, [ref, offset]);

  return isLoaded;
}

export default function Landing() {
  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const aiGuideRef = useRef(null);
  const ctaRef = useRef(null);

  // Lazy load flags for background images (Hero is preloaded/eager)
  const featuresBgLoaded = useLazyBackground(featuresRef);
  const aiGuideBgLoaded = useLazyBackground(aiGuideRef);
  const ctaBgLoaded = useLazyBackground(ctaRef);

  useEffect(() => {
    // ── Apply Scroll-Snapping to HTML/Body Dynamically ──
    const html = document.documentElement;
    const body = document.body;

    // Apply snap classes
    html.classList.add('snap-y', 'snap-mandatory', 'scroll-smooth', 'h-screen', 'overflow-y-auto');
    body.classList.add('snap-y', 'snap-mandatory', 'scroll-smooth', 'h-screen', 'overflow-y-auto');

    // ── GSAP ScrollTrigger Animations ──
    const ctx = gsap.context(() => {
      // 1. Hero Load Animations (Tagline Staggered Reveal + CTA)
      gsap.fromTo('.hero-text-line',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, stagger: 0.3, ease: 'power4.out', delay: 0.2 }
      );
      gsap.fromTo('.hero-cta',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.8 }
      );

      // 2. Section 2 Features Animations
      ScrollTrigger.create({
        trigger: featuresRef.current,
        start: 'top 80%',
        onEnter: () => {
          gsap.fromTo('.features-header',
            { opacity: 0, y: -30 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }
          );
          gsap.fromTo('.feature-card',
            { opacity: 0, y: 60, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out', overwrite: 'auto' }
          );
        },
        onLeaveBack: () => {
          gsap.set(['.features-header', '.feature-card'], { opacity: 0, y: 60, scale: 0.95, overwrite: 'auto' });
        }
      });

      // 3. Section 3 AI Guide Highlight Animations
      ScrollTrigger.create({
        trigger: aiGuideRef.current,
        start: 'top 80%',
        onEnter: () => {
          gsap.fromTo('.ai-text-content',
            { opacity: 0, x: -40 },
            { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out', overwrite: 'auto' }
          );
          gsap.fromTo('.chat-bubble',
            { opacity: 0, y: 25, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.3, ease: 'back.out(1.4)', overwrite: 'auto' }
          );
        },
        onLeaveBack: () => {
          gsap.set(['.ai-text-content', '.chat-bubble'], { opacity: 0, y: 25, x: 0, scale: 0.95, overwrite: 'auto' });
        }
      });

      // 4. Section 4 Parallax Background & CTA Stagger
      gsap.fromTo('.cta-bg-image', 
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );

      ScrollTrigger.create({
        trigger: ctaRef.current,
        start: 'top 80%',
        onEnter: () => {
          gsap.fromTo('.cta-text-content',
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 1, ease: 'power2.out', overwrite: 'auto' }
          );
        },
        onLeaveBack: () => {
          gsap.set('.cta-text-content', { opacity: 0, y: 40, overwrite: 'auto' });
        }
      });

    }, containerRef);

    // Refresh ScrollTrigger to align coordinates
    ScrollTrigger.refresh();

    // Cleanup snap classes and kill ScrollTrigger instances
    return () => {
      html.classList.remove('snap-y', 'snap-mandatory', 'scroll-smooth', 'h-screen', 'overflow-y-auto');
      body.classList.remove('snap-y', 'snap-mandatory', 'scroll-smooth', 'h-screen', 'overflow-y-auto');
      ctx.revert();
    };
  }, []);

  /*
   * PLACEHOLDER IMAGE CONFIGURATION
   * NOTE: The Unsplash URLs below are placeholder images. They should eventually
   * be replaced with Cloudinary-hosted destination and feed asset URLs once integrated.
   */
  const IMAGES = {
    hero: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80&fit=crop",
    feature1: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80&fit=crop",
    feature2: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80&fit=crop",
    feature3: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=1200&q=80&fit=crop",
    aiGuide: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80&fit=crop",
    cta: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80&fit=crop"
  };

  return (
    <Layout noPadding>
      <div ref={containerRef} className="w-full bg-[#0f172a] text-slate-50">
        
        {/* ── Section 1: Hero ── */}
        <section
          ref={heroRef}
          className="snap-start w-full h-screen relative flex flex-col justify-center items-center text-center px-6 overflow-hidden bg-[#0f172a]"
          style={{
            backgroundImage: `url('${IMAGES.hero}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Overlay for contrast */}
          <div className="absolute inset-0 bg-black/50 z-10" />

          {/* Content */}
          <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center">
            <h1 className="hero-text-line text-4xl md:text-7xl font-black tracking-tight leading-none mb-4 select-none">
              Travel Explorer
            </h1>
            <p className="hero-text-line text-lg md:text-3xl font-medium tracking-wide bg-gradient-to-r from-teal-300 via-emerald-300 to-cyan-300 bg-clip-text text-transparent select-none mb-10 max-w-2xl">
              Discover the world, one story at a time.
            </p>
            <div className="hero-cta">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary-container transition-all transform active:scale-95 shadow-lg shadow-primary/30"
              >
                Get Started
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Section 2: Why Travel Explorer ── */}
        <section
          ref={featuresRef}
          className="snap-start w-full h-screen relative flex flex-col justify-center items-center px-6 overflow-hidden bg-[#0f172a]"
        >
          {/* Subtle background color as fallback or design backing */}
          <div className="absolute inset-0 bg-[#0f172a]" />

          {/* Content */}
          <div className="relative z-20 max-w-6xl w-full mx-auto flex flex-col items-center">
            <div className="features-header text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-3">
                Why Travel Explorer?
              </h2>
              <p className="text-slate-300 text-sm md:text-lg max-w-xl">
                A fully unified ecosystem designed for explorers, writers, and dreamers.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full">
              {/* Feature 1 */}
              <div
                className="feature-card flex flex-col justify-end h-[350px] md:h-[400px] p-6 rounded-3xl overflow-hidden relative group shadow-2xl bg-slate-900 border border-slate-800/40"
                style={
                  featuresBgLoaded
                    ? {
                        backgroundImage: `url('${IMAGES.feature1}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {}
                }
              >
                <div className="absolute inset-0 bg-black/60 z-10 transition-opacity duration-300 group-hover:opacity-50" />
                <div className="relative z-20">
                  <span className="material-symbols-outlined text-teal-400 text-4xl mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
                    share_reviews
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold mb-2">Social Sharing</h3>
                  <p className="text-slate-300 text-xs md:text-sm">
                    Pin your stories, post videos, and share your unique travel diaries with an authentic community.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div
                className="feature-card flex flex-col justify-end h-[350px] md:h-[400px] p-6 rounded-3xl overflow-hidden relative group shadow-2xl bg-slate-900 border border-slate-800/40"
                style={
                  featuresBgLoaded
                    ? {
                        backgroundImage: `url('${IMAGES.feature2}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {}
                }
              >
                <div className="absolute inset-0 bg-black/60 z-10 transition-opacity duration-300 group-hover:opacity-50" />
                <div className="relative z-20">
                  <span className="material-symbols-outlined text-teal-400 text-4xl mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
                    smart_toy
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold mb-2">AI Trip Planning</h3>
                  <p className="text-slate-300 text-xs md:text-sm">
                    Plan detailed itineraries instantly with an AI assistant that adapts to your style and preferences.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div
                className="feature-card flex flex-col justify-end h-[350px] md:h-[400px] p-6 rounded-3xl overflow-hidden relative group shadow-2xl bg-slate-900 border border-slate-800/40"
                style={
                  featuresBgLoaded
                    ? {
                        backgroundImage: `url('${IMAGES.feature3}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {}
                }
              >
                <div className="absolute inset-0 bg-black/60 z-10 transition-opacity duration-300 group-hover:opacity-50" />
                <div className="relative z-20">
                  <span className="material-symbols-outlined text-teal-400 text-4xl mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
                    hotel
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold mb-2">Hotel Booking</h3>
                  <p className="text-slate-300 text-xs md:text-sm">
                    Book handpicked stays directly inside the app with integrated, secure checkout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 3: AI Guide Highlight ── */}
        <section
          ref={aiGuideRef}
          className="snap-start w-full h-screen relative flex justify-center items-center px-6 overflow-hidden bg-[#0f172a]"
          style={
            aiGuideBgLoaded
              ? {
                  backgroundImage: `url('${IMAGES.aiGuide}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : {}
          }
        >
          {/* Overlay for contrast */}
          <div className="absolute inset-0 bg-black/65 z-10" />

          {/* Content */}
          <div className="relative z-20 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="ai-text-content lg:col-span-6 flex flex-col text-left">
              <div className="inline-flex items-center gap-1.5 mb-3">
                <span className="material-symbols-outlined text-teal-400 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                <span className="text-teal-400 text-xs md:text-sm font-black tracking-widest uppercase">
                  Feature Highlight
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-4 text-white">
                Meet Your Personal AI Guide
              </h2>
              <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
                Never feel lost in a new city. Our intelligent companion sits inside your pocket to translate local menus, generate dynamic 3-day itineraries, recommend hidden spots, and answer any city query in seconds.
              </p>
              <div>
                <Link
                  to="/ai-guide"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95"
                >
                  Try AI Guide
                  <span className="material-symbols-outlined text-sm">smart_toy</span>
                </Link>
              </div>
            </div>

            {/* Right Chat Column */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <div className="w-full max-w-[420px] rounded-3xl bg-slate-900/90 backdrop-blur-md border border-slate-700/35 overflow-hidden shadow-2xl flex flex-col h-[320px] md:h-[400px]">
                {/* Chat Header */}
                <div className="bg-slate-950/80 px-4 py-3 flex items-center justify-between border-b border-slate-800/40">
                  <div className="flex items-center gap-2.5">
                    <div className="relative w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center border border-teal-500/30">
                      <span className="material-symbols-outlined text-teal-400 text-lg">smart_toy</span>
                      <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 border border-slate-900 rounded-full animate-ping" />
                      <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 border border-slate-900 rounded-full" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white">Travel Assistant</h4>
                      <p className="text-[10px] text-teal-400 font-bold">Online</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-slate-400 text-lg">more_horiz</span>
                </div>

                {/* Chat bubbles */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 flex flex-col justify-end text-[11px] md:text-xs">
                  {/* Bubble 1 */}
                  <div className="chat-bubble flex flex-col items-end self-end max-w-[85%]">
                    <div className="bg-primary text-white px-3.5 py-2 rounded-2xl rounded-tr-none shadow-md">
                      Plan a quick 3-day trip to Kyoto!
                    </div>
                  </div>

                  {/* Bubble 2 */}
                  <div className="chat-bubble flex flex-col items-start self-start max-w-[85%]">
                    <div className="bg-slate-800 text-slate-100 px-3.5 py-2 rounded-2xl rounded-tl-none border border-slate-700/20 shadow-md">
                      Sure! Day 1: Explore Fushimi Inari and Kiyomizu-dera. Day 2: Bamboo groves in Arashiyama. Day 3: Kinkaku-ji (Golden Pavilion).
                    </div>
                  </div>

                  {/* Bubble 3 */}
                  <div className="chat-bubble flex flex-col items-end self-end max-w-[85%]">
                    <div className="bg-primary text-white px-3.5 py-2 rounded-2xl rounded-tr-none shadow-md">
                      Great! Where should we get lunch on Day 1?
                    </div>
                  </div>

                  {/* Bubble 4 */}
                  <div className="chat-bubble flex flex-col items-start self-start max-w-[85%]">
                    <div className="bg-slate-800 text-slate-100 px-3.5 py-2 rounded-2xl rounded-tl-none border border-slate-700/20 shadow-md">
                      Definitely try 'Omen' near Kiyomizu-dera for incredible handmade udon. Only a 5-minute walk! 🍜
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── Section 4: Final CTA ── */}
        <section
          ref={ctaRef}
          className="snap-start w-full h-screen relative flex justify-center items-center text-center px-6 overflow-hidden bg-[#0f172a]"
        >
          {/* Parallax Background */}
          <div
            className="cta-bg-image absolute inset-0 bg-[#0f172a] z-0"
            style={
              ctaBgLoaded
                ? {
                    backgroundImage: `url('${IMAGES.cta}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transform: 'scale(1.2)', // Scale up for parallax space
                  }
                : {}
            }
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/55 z-10" />

          {/* Content */}
          <div className="cta-text-content relative z-20 max-w-3xl mx-auto flex flex-col items-center">
            <h2 className="text-3xl md:text-6xl font-black tracking-tight leading-tight text-white mb-6">
              Write Your Own Adventure
            </h2>
            <p className="text-slate-200 text-sm md:text-xl font-medium tracking-wide mb-10 max-w-xl">
              Join a community of travelers documenting itineraries, sharing high-fidelity memories, and booking stays seamlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/register"
                className="px-8 py-4 bg-primary hover:bg-primary-container text-white font-bold rounded-xl transition-all transform active:scale-95 shadow-xl shadow-primary/35 min-w-[180px]"
              >
                Sign Up Now
              </Link>
              <Link
                to="/explore"
                className="px-8 py-4 bg-slate-800/80 hover:bg-slate-700/90 text-white font-bold rounded-xl transition-all transform active:scale-95 border border-slate-700/40 min-w-[180px] backdrop-blur-sm"
              >
                Explore Stories
              </Link>
            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
}
