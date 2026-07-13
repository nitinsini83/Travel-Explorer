import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { bookingAPI, placeAPI } from '../services/api';

const TABS = [
  { id: 'hotels', label: 'Hotels', icon: 'hotel', pillClass: 'bg-primary text-on-primary shadow-md' },
  { id: 'restaurants', label: 'Restaurants', icon: 'restaurant', pillClass: 'bg-primary text-on-primary shadow-md' },
  { id: 'attractions', label: 'Attractions', icon: 'attractions', pillClass: 'bg-secondary text-on-secondary shadow-md' },
];

function getFallbackImage({ tab, city, id, categoryName }) {
  const tag = categoryName || tab;
  return `https://loremflickr.com/600/400/${encodeURIComponent(tag.toLowerCase())},${encodeURIComponent(
    (city || '').toLowerCase(),
  )}?random=${encodeURIComponent(id || Math.random().toString(16).slice(2))}`;
}

function PlaceCard({ place, tab, city }) {
  const id = place?.id;
  const categoryName = place?.types?.[0]?.replaceAll('_', ' ') || place?.category;
  const href = tab === 'hotels' ? `/book/hotel/${id}` : `/place/${id}`;
  const imgUrl = place.photoReference
    ? placeAPI.getPhotoUrl(place.photoReference, 900)
    : (place.imageUrl || null);

  return (
    <Link
      to={href}
      className="group flex flex-col bg-surface-container rounded-2xl overflow-hidden shadow-lg border border-outline-variant/10 hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
    >
      <div className="relative h-48 bg-surface-variant flex items-center justify-center overflow-hidden">
        <img
          src={imgUrl || getFallbackImage({ tab, city, id, categoryName })}
          alt={place.name}
          className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = getFallbackImage({ tab, city: '', id, categoryName: tab });
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-0"></div>

        {place.distance != null ? (
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-white shadow-sm z-10 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">map</span>
            {(place.distance / 1000).toFixed(1)} km
          </div>
        ) : null}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-black text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
          {place.name}
        </h3>
        <p className="text-sm font-medium text-on-surface-variant line-clamp-2 mt-2 flex-1 flex items-start gap-2">
          <span className="material-symbols-outlined text-[16px] mt-0.5 text-secondary">location_on</span>
          <span>{place.vicinity || 'Address not available'}</span>
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold line-clamp-1">
            {categoryName || (tab === 'hotels' ? 'Lodging' : 'Place')}
          </span>
          {tab === 'hotels' ? (
            <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
              Book Now
            </span>
          ) : (
            <span className="text-on-surface-variant text-xs font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">info</span>
              Details
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function mapLegacyPlace(item, fallbackCategory) {
  return {
    id: item.fsq_id || item.id || item.place_id || item.name,
    name: item.name || 'Place',
    rating: item.rating || null,
    vicinity: item.location?.formatted_address || item.location?.address || '',
    location: {
      lat: item.geocodes?.main?.latitude ?? item.latitude ?? null,
      lng: item.geocodes?.main?.longitude ?? item.longitude ?? null,
    },
    types: item.categories?.map((c) => c?.name?.toLowerCase()?.replace(/\s+/g, '_')).filter(Boolean) || [],
    category: fallbackCategory,
    photoReference: null,
    imageUrl: item.imageUrl || null,
  };
}

export function DiscoverContent({ embedded = false }) {
  const [city, setCity] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [activeTab, setActiveTab] = useState('hotels');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [resultsByTab, setResultsByTab] = useState({ hotels: [], restaurants: [], attractions: [] });

  const activeResults = useMemo(() => resultsByTab[activeTab] || [], [resultsByTab, activeTab]);

  const handleAutocomplete = async (value) => {
    setCity(value);
    if (!value || value.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const { data } = await placeAPI.autocomplete(value.trim());
      setSuggestions(data.suggestions || []);
    } catch {
      setSuggestions([]);
    }
  };

  const selectSuggestion = async (s) => {
    setCity(s.description);
    setSuggestions([]);
    setLoading(true);
    setError('');
    try {
      const { data } = await placeAPI.getGooglePlaceDetails(s.id);
      setSelectedLocation({
        id: data.id,
        description: s.description,
        lat: data.location?.lat,
        lng: data.location?.lng,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resolve selected location.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    let resolvedLocation = selectedLocation;
    if (!resolvedLocation?.lat || !resolvedLocation?.lng) {
      // Auto-pick the top suggestion to reduce extra clicks.
      let topSuggestion = suggestions[0];
      if (!topSuggestion && city.trim().length >= 2) {
        try {
          const { data } = await placeAPI.autocomplete(city.trim());
          topSuggestion = (data.suggestions || [])[0];
        } catch {
          // Ignore and show validation below.
        }
      }
      if (topSuggestion) {
        try {
          const { data } = await placeAPI.getGooglePlaceDetails(topSuggestion.id);
          resolvedLocation = {
            id: data.id,
            description: topSuggestion.description,
            lat: data.location?.lat,
            lng: data.location?.lng,
          };
          setSelectedLocation(resolvedLocation);
          setCity(topSuggestion.description);
          setSuggestions([]);
        } catch {
          // Fall through to error state if details resolution fails.
        }
      }
      // Hard fallback: geocode raw typed text.
      if ((!resolvedLocation?.lat || !resolvedLocation?.lng) && city.trim().length >= 2) {
        try {
          const { data } = await placeAPI.geocode(city.trim());
          resolvedLocation = {
            id: data.placeId || `geo-${city.trim()}`,
            description: data.description || city.trim(),
            lat: data.location?.lat,
            lng: data.location?.lng,
          };
          setSelectedLocation(resolvedLocation);
          setCity(resolvedLocation.description);
          setSuggestions([]);
        } catch {
          // No-op; validation below will show proper error.
        }
      }
    }

    if (!resolvedLocation?.lat || !resolvedLocation?.lng) {
      setError('Could not resolve this location. Please pick a suggestion from the list.');
      return;
    }
    setLoading(true);
    setSearched(true);
    setError('');

    try {
      const cityName = (resolvedLocation.description || city || '').split(',')[0].trim();

      // Hotels: always use booking endpoint (LiteAPI-first) so Hotels work even if Google billing is blocked.
      const hotelsPromise = cityName
        ? bookingAPI.searchHotels(cityName).then((r) => (r.data || []).map((x) => mapLegacyPlace(x, 'hotel')))
        : Promise.resolve([]);

      // Restaurants/Attractions: prefer Google nearby (best photos/details), fallback to booking endpoints.
      const googlePromise = placeAPI
        .searchNearby(resolvedLocation.lat, resolvedLocation.lng)
        .then((r) => ({
          restaurants: r.data?.restaurants || [],
          attractions: r.data?.attractions || [],
        }))
        .catch(() => ({ restaurants: [], attractions: [] }));

      const [{ restaurants, attractions }, hotels] = await Promise.all([googlePromise, hotelsPromise]);

      let finalRestaurants = restaurants;
      let finalAttractions = attractions;

      const needFallback = (finalRestaurants.length === 0 && finalAttractions.length === 0);
      if (needFallback && cityName) {
        try {
          const [r, a] = await Promise.all([
            bookingAPI.searchRestaurants(cityName),
            bookingAPI.searchAttractions(cityName),
          ]);
          finalRestaurants = (r.data || []).map((x) => mapLegacyPlace(x, 'restaurant'));
          finalAttractions = (a.data || []).map((x) => mapLegacyPlace(x, 'attraction'));
        } catch {
          // Keep empty; error message below will guide the user.
        }
      }

      if (!hotels.length && !finalRestaurants.length && !finalAttractions.length) {
        setError('No results found. If Google Places is blocked (billing), only Hotels may be available via LiteAPI.');
      }

      setResultsByTab({
        hotels,
        restaurants: finalRestaurants,
        attractions: finalAttractions,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch places.');
      setResultsByTab({ hotels: [], restaurants: [], attractions: [] });
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 md:px-8'}>
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight font-headline">
            Discover <span className="text-primary">Hotels</span>, <span className="text-primary">Restaurants</span> &{' '}
            <span className="text-secondary">Attractions</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-medium mt-2">
            Search one city and switch tabs to explore everything in one place.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/20 mb-10">
          <div className="p-6 md:p-10">
            <form onSubmit={handleSearch} className="max-w-4xl mx-auto space-y-6">
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-5 py-3 rounded-full font-black transition-colors flex items-center gap-2 ${
                      activeTab === t.id
                        ? t.pillClass
                        : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="bg-slate-100 dark:bg-slate-700 p-2 rounded-2xl flex items-center shadow-inner gap-2">
                <span className="material-symbols-outlined text-primary ml-4">location_city</span>
                <input
                  type="text"
                  className="flex-1 bg-transparent border-none py-4 px-2 text-on-surface focus:ring-0 text-lg"
                  placeholder="Search city/place and select suggestion"
                  value={city}
                  onChange={(e) => handleAutocomplete(e.target.value)}
                  required
                />
                <button
                  disabled={loading}
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-bold transition-transform active:scale-95 shadow-md flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Search'}
                </button>
              </div>
              {suggestions.length > 0 && (
                <div className="bg-surface rounded-2xl border border-outline-variant/20 overflow-hidden">
                  {suggestions.slice(0, 6).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left px-4 py-3 hover:bg-surface-container-low border-b border-outline-variant/10 last:border-b-0"
                    >
                      <p className="font-bold text-on-surface">{s.mainText}</p>
                      <p className="text-xs text-on-surface-variant">{s.secondaryText}</p>
                    </button>
                  ))}
                </div>
              )}
              {selectedLocation?.description && (
                <p className="text-xs text-on-surface-variant font-bold">
                  Selected location: {selectedLocation.description}
                </p>
              )}
            </form>
          </div>
        </div>

        {error ? (
          <div className="bg-error/20 border border-error text-error px-4 py-3 rounded-lg mb-8" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        ) : null}

        {searched ? (
          <div className="mb-8">
            <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Results for "{selectedLocation?.description || city}": {activeResults.length} found
              </h2>
              <p className="text-sm text-on-surface-variant font-bold">
                Tab: {TABS.find((t) => t.id === activeTab)?.label}
              </p>
            </div>

            {activeResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeResults.map((p, idx) => (
                  <PlaceCard key={p.id || idx} place={p} tab={activeTab} city={city} />
                ))}
              </div>
            ) : !loading && !error ? (
              <div className="text-center py-10 bg-surface-container rounded-2xl border border-outline-variant/10">
                <span className="material-symbols-outlined text-6xl text-on-surface-variant mb-4">search_off</span>
                <h3 className="text-xl font-bold text-on-surface">Nothing found</h3>
                <p className="text-on-surface-variant mt-2">Try another city or switch tabs.</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
  );
}

export default function Discover() {
  return (
    <Layout>
      <main className="min-h-screen">
        <DiscoverContent />
      </main>
    </Layout>
  );
}

