import React from 'react';
import { Link } from 'react-router-dom';

export default function DestinationCard({ destination, variant = 'grid', isLoading = false }) {
  const href = `/destination/${destination.slug}`;
  const heightClass = variant === 'featured' ? 'h-[450px]' : variant === 'sidebar' ? 'h-40' : 'h-56';

  return (
    <Link
      to={href}
      state={{ destination }}
      aria-label={`Explore ${destination.locationLabel}`}
      className={[
        'relative block overflow-hidden group rounded-[2rem] shadow-lg border border-outline-variant/10',
        'focus:outline-none focus:ring-2 focus:ring-primary/60',
        isLoading ? 'pointer-events-none' : '',
      ].join(' ')}
    >
      <div className={`relative ${heightClass}`}>
        <img
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          alt={destination.locationLabel}
          src={destination.image}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="bg-black/45 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 flex items-center gap-2">
            <span className="text-white font-black tracking-tight">Explore</span>
            <span className="material-symbols-outlined text-white text-[20px]">arrow_forward</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 p-6 w-full">
          <p className="text-white font-black text-2xl leading-tight">{destination.name}</p>
          <p className="text-white/80 text-sm font-semibold tracking-wide uppercase">{destination.country}</p>
        </div>

        {isLoading ? (
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-3xl animate-spin">progress_activity</span>
          </div>
        ) : null}
      </div>
    </Link>
  );
}

