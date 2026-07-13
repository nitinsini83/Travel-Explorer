import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { recordViewOnce } from '../../utils/viewTracking';

export default function ExplorePostCard({
  post,
  colSpan,
  rowSpan,
  currentUserId,
  onViewsUpdate,
}) {
  const nav = useNavigate();
  const rootRef = useRef(null);
  const place = post.placeName || post.location;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !post._id || !currentUserId) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.35);
        if (!hit) return;
        recordViewOnce(post._id).then((data) => {
          if (data?.views != null) onViewsUpdate?.(post._id, data.views);
        });
        io.disconnect();
      },
      { threshold: [0, 0.35, 0.6] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [post._id, onViewsUpdate, currentUserId]);

  return (
    <article
      ref={rootRef}
      className={`group relative rounded-2xl overflow-hidden bg-surface-container-lowest border border-outline-variant/15 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer bento-card ${colSpan} ${rowSpan}`}
    >
      {/* Background image/video */}
      {post.isVideo ? (
        <video
          src={post.imageUrl}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          playsInline
          preload="metadata"
        />
      ) : (
        <img
          src={post.imageUrl}
          alt={place || 'Travel'}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
        />
      )}

      {/* Gradient overlay and text content that fades in on hover */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end p-3 md:p-4 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <h3 className="text-white font-black text-sm md:text-base leading-tight line-clamp-2 mb-1">
          {post.title || place}
        </h3>
        <p className="text-white/70 text-xs font-semibold uppercase tracking-wider line-clamp-1">
          {place}
        </p>
      </div>

      {/* Clickable overlay */}
      <button
        type="button"
        onClick={() => nav(`/post/${post._id}`)}
        className="absolute inset-0 z-0 w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        aria-label={`Open post from ${place}`}
      />

      <style>{`
        .bento-card {
          transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        }
        
        .bento-card:hover {
          transform: scale(1.02);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </article>
  );
}
