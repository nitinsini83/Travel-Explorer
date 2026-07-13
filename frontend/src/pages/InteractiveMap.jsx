import React, { useState } from 'react';
import Layout from '../components/layout/Layout';
import { placeAPI } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icon paths for Leaflet (webpack/vite asset handling)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function InteractiveMap() {
    const [places, setPlaces] = useState([]);
    const [query, setQuery] = useState('Tokyo');
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [mapCenter, setMapCenter] = useState({ lat: 35.6762, lng: 139.6503 });
    const [isLoading, setIsLoading] = useState(false);
    const [selectedPin, setSelectedPin] = useState(null);

    const fetchPlaces = async (lat, lng) => {
        setIsLoading(true);
        try {
            const { data } = await placeAPI.searchNearby(lat, lng);
            const merged = [...(data.hotels || []), ...(data.attractions || []), ...(data.restaurants || [])];
            setPlaces(merged);
        } catch (err) {
            console.error("Failed to load places", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAutocomplete = async (value) => {
        setQuery(value);
        if (value.trim().length < 2) {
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

    const handleSelect = async (suggestion) => {
        setQuery(suggestion.description);
        setSuggestions([]);
        setIsLoading(true);
        try {
            const { data } = await placeAPI.getGooglePlaceDetails(suggestion.id);
            const center = { lat: data.location.lat, lng: data.location.lng };
            setSelected({ id: data.id, name: data.name, ...center });
            setMapCenter(center);
            await fetchPlaces(center.lat, center.lng);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (selected?.lat && selected?.lng) {
            fetchPlaces(selected.lat, selected.lng);
        }
    };

    return (
        <Layout>
            <main className="h-screen flex flex-col pt-20 pb-20 lg:pb-0 lg:pt-0">
                <div className="p-4 md:p-6 bg-surface dark:bg-slate-900 border-b border-outline-variant/15">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-headline font-bold text-on-surface flex items-center gap-2">
                                <span className="material-symbols-outlined text-4xl text-primary">public</span>
                                Live Google Places Map
                            </h1>
                            <p className="text-on-surface-variant mt-1 text-sm">Autocomplete any city, then explore nearby hotels, attractions, and restaurants.</p>
                        </div>
                        
                        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto relative">
                            <input 
                                type="text" 
                                placeholder="Search city/place..." 
                                value={query}
                                onChange={e => handleAutocomplete(e.target.value)}
                                className="bg-surface-container-low rounded-xl px-4 py-2 outline-none w-full md:w-72 text-sm focus:ring-2 ring-primary"
                            />
                            <button disabled={isLoading} type="submit" className="btn-primary rounded-xl px-4 flex items-center gap-2 text-sm">
                                <span className={isLoading ? "material-symbols-outlined animate-spin" : "material-symbols-outlined"}>
                                    {isLoading ? 'sync' : 'search'}
                                </span>
                            </button>
                            {suggestions.length > 0 && (
                                <div className="absolute left-0 top-12 w-full bg-surface border border-outline-variant/20 rounded-xl shadow-lg overflow-hidden z-30">
                                    {suggestions.slice(0, 6).map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => handleSelect(s)}
                                            className="w-full text-left px-4 py-2 hover:bg-surface-container-low border-b border-outline-variant/10 last:border-b-0"
                                        >
                                            <p className="font-bold text-sm text-on-surface">{s.mainText}</p>
                                            <p className="text-xs text-on-surface-variant">{s.secondaryText}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </form>
                    </div>
                </div>
                
                <div className="flex-1 relative z-0">
                    <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {selected ? (
                            <Marker position={[selected.lat, selected.lng]}>
                                <Popup>{selected.name}</Popup>
                            </Marker>
                        ) : null}
                        {places.map((pin) => (
                            <Marker
                                key={pin.id}
                                position={[pin.location.lat, pin.location.lng]}
                                eventHandlers={{ click: () => setSelectedPin(pin) }}
                            />
                        ))}
                        {selectedPin ? (
                            <Popup
                                position={[selectedPin.location.lat, selectedPin.location.lng]}
                                eventHandlers={{ remove: () => setSelectedPin(null) }}
                            >
                                <div className="max-w-[220px]">
                                    <p className="font-black text-sm">{selectedPin.name}</p>
                                    <p className="text-xs text-slate-600">{selectedPin.vicinity}</p>
                                    <p className="text-xs font-bold mt-1 text-primary">{selectedPin.category}</p>
                                </div>
                            </Popup>
                        ) : null}
                    </MapContainer>
                </div>
            </main>
        </Layout>
    );
}
