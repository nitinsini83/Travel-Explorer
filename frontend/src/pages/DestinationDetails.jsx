import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { getDestinationBySlug } from '../data/destinations';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function useSavedDestinations() {
  const [saved, setSaved] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('saved_destinations') || '[]'));
    } catch {
      return new Set();
    }
  });

  const toggle = (slug) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      localStorage.setItem('saved_destinations', JSON.stringify([...next]));
      return next;
    });
  };

  return { saved, toggle };
}

export default function DestinationDetails() {
  const { slug } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const { saved, toggle } = useSavedDestinations();
  const [buttonBusy, setButtonBusy] = useState(false);

  const destination = useMemo(() => {
    const fromState = loc.state?.destination;
    if (fromState?.slug === slug) return fromState;
    return getDestinationBySlug(slug);
  }, [loc.state, slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!destination) {
    return (
      <Layout>
        <main className="pt-24 pb-24 px-4 md:px-8 max-w-5xl mx-auto">
          <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 text-center">
            <span className="material-symbols-outlined text-5xl text-error mb-3">travel_explore</span>
            <h1 className="text-2xl font-black text-on-surface mb-2">Destination not found</h1>
            <p className="text-on-surface-variant mb-6">Try exploring from the homepage again.</p>
            <Link to="/" className="btn-primary px-6 py-3 rounded-xl font-black inline-flex items-center gap-2">
              <span className="material-symbols-outlined">arrow_back</span>
              Back to Home
            </Link>
          </div>
        </main>
      </Layout>
    );
  }

  const isSaved = saved.has(destination.slug);
  const center = destination.coords ? [destination.coords.lat, destination.coords.lng] : null;

  const handlePlanTrip = async () => {
    setButtonBusy(true);
    // tiny UX delay for click/transition feel
    await new Promise((r) => setTimeout(r, 250));
    nav('/planner', { state: { destination } });
  };

  return (
    <Layout>
      <main className="pt-20 pb-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link to="/" className="text-sm font-bold text-on-surface-variant hover:text-primary flex items-center gap-1">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back
          </Link>
          <button
            onClick={() => toggle(destination.slug)}
            className={[
              'px-4 py-2 rounded-xl font-black text-sm border',
              isSaved
                ? 'bg-secondary-container text-on-secondary-container border-outline-variant/20'
                : 'bg-surface-container-low text-on-surface border-outline-variant/20 hover:bg-surface-container',
            ].join(' ')}
          >
            <span className="material-symbols-outlined text-[18px] align-[-3px] mr-2">
              {isSaved ? 'bookmark' : 'bookmark_add'}
            </span>
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>

        {/* Hero */}
        <section className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-outline-variant/10">
          <div className="relative h-[320px] md:h-[460px]">
            <img
              className="absolute inset-0 w-full h-full object-cover"
              alt={destination.locationLabel}
              src={destination.image}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 md:p-10">
              <div className="inline-flex items-center gap-2 bg-black/35 text-white px-3 py-1 rounded-full text-xs font-black tracking-widest uppercase border border-white/10">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                {destination.country}
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white mt-4 leading-tight">
                {destination.name}
              </h1>
              <p className="text-white/80 mt-3 max-w-2xl text-base md:text-lg">{destination.description}</p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handlePlanTrip}
                  disabled={buttonBusy}
                  className="bg-primary text-white px-6 py-4 rounded-xl font-black shadow-xl shadow-primary/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">{buttonBusy ? 'sync' : 'calendar_month'}</span>
                  {buttonBusy ? 'Opening Planner…' : 'Plan Trip'}
                </button>
                <Link
                  to="/discover"
                  className="bg-white/10 text-white px-6 py-4 rounded-xl font-black border border-white/15 hover:bg-white/15 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">travel_explore</span>
                  Explore Nearby
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-surface-container-low rounded-3xl p-6 md:p-8 border border-outline-variant/15">
              <h2 className="text-2xl font-black text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">attractions</span>
                Popular attractions
              </h2>
              <ul className="mt-4 space-y-3 text-on-surface-variant">
                {destination.popularAttractions.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">check_circle</span>
                    <span className="font-semibold">{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface-container-low rounded-3xl p-6 md:p-8 border border-outline-variant/15">
              <h2 className="text-2xl font-black text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">tips_and_updates</span>
                Travel tips
              </h2>
              <ul className="mt-4 space-y-3 text-on-surface-variant">
                {destination.travelTips.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">bolt</span>
                    <span className="font-semibold">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface-container-low rounded-3xl p-6 md:p-8 border border-outline-variant/15">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-black text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">star</span>
                  Ratings & reviews
                </h2>
                <div className="text-sm font-black text-on-surface">
                  {destination.rating} / 5
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {destination.reviews.map((r, idx) => (
                  <div
                    key={`${r.author}-${idx}`}
                    className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10"
                  >
                    <p className="text-on-surface font-black">@{r.author}</p>
                    <p className="text-on-surface-variant mt-2 font-medium">“{r.text}”</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-8">
            <div className="bg-surface-container-low rounded-3xl p-6 border border-outline-variant/15">
              <h3 className="text-xl font-black text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">map</span>
                Map preview
              </h3>
              {center ? (
                <div className="mt-4 rounded-2xl overflow-hidden border border-outline-variant/15 h-[260px]">
                  <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={center}>
                      <Popup>{destination.locationLabel}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              ) : (
                <p className="text-on-surface-variant mt-3 text-sm">Map is unavailable for this destination.</p>
              )}
            </div>

            <div className="bg-surface-container-low rounded-3xl p-6 border border-outline-variant/15">
              <h3 className="text-xl font-black text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">checklist</span>
                Quick actions
              </h3>
              <div className="mt-4 flex flex-col gap-3">
                <Link
                  to="/discover"
                  className="btn-primary rounded-xl py-3 px-4 font-black flex items-center justify-between"
                >
                  Discover hotels & food
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
                <Link
                  to="/ai-guide"
                  className="bg-surface-container-lowest rounded-xl py-3 px-4 font-black border border-outline-variant/15 text-on-surface flex items-center justify-between hover:bg-surface-container transition-colors"
                >
                  Ask AI guide
                  <span className="material-symbols-outlined">smart_toy</span>
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </Layout>
  );
}

