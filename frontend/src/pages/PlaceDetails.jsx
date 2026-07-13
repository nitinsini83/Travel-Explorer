import React, { useMemo, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { placeAPI } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function PlaceDetails() {
    const { id } = useParams();
    const [placeInfo, setPlaceInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const fetchDetails = async () => {
            setLoading(true);
            try {
                const { data } = await placeAPI.getGooglePlaceDetails(id);
                setPlaceInfo(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load place details. It might be unavailable.');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) {
        return (
            <Layout>
                <div className="pt-24 min-h-screen flex items-center justify-center">
                    <p className="text-xl font-bold animate-pulse text-primary">Loading Tourist Place Details...</p>
                </div>
            </Layout>
        );
    }

    if (error || !placeInfo) {
        return (
            <Layout>
                <div className="pt-24 min-h-screen flex items-center justify-center flex-col">
                    <span className="material-symbols-outlined text-6xl text-error mb-4">error</span>
                    <p className="text-xl font-bold text-on-surface mb-6">{error || 'Place Details not found.'}</p>
                    <Link to="/discover" className="btn-primary py-3 px-6 rounded-xl font-bold">Go Back to Discover</Link>
                </div>
            </Layout>
        );
    }

    const lat = placeInfo.location?.lat;
    const lng = placeInfo.location?.lng;
    const category = placeInfo.category || 'attraction';
    const photos = placeInfo.photos || [];
    const activePhoto = photos[activeIndex];
    const description = `Explore ${placeInfo.name}, one of the standout ${category.replace('_', ' ')} spots in this area.`;
    const isHotel = category === 'hotel';
    const mapCenter = useMemo(() => ({ lat: lat || 0, lng: lng || 0 }), [lat, lng]);

    return (
        <Layout>
            <main className="pt-20 pb-20 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="mb-6 flex items-center text-sm font-bold text-on-surface-variant">
                    <Link to="/discover" className="hover:text-primary transition-colors flex items-center">
                        <span className="material-symbols-outlined text-[18px] mr-1">arrow_back</span>
                        Back to Guide
                    </Link>
                    <span className="mx-2">/</span>
                    <span className="text-primary">{placeInfo.name}</span>
                </div>

                <div className="bg-surface-container-low rounded-[2rem] p-6 md:p-10 shadow-lg border border-outline-variant/20 mb-10">
                    <div className="flex flex-col lg:flex-row gap-10">
                        <div className="flex-1">
                            <div className="inline-block px-3 py-1 bg-tertiary-container text-on-tertiary-container rounded-full text-xs font-black uppercase tracking-widest mb-4">
                                {category}
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-on-surface leading-tight mb-4">{placeInfo.name}</h1>
                            <p className="text-on-surface-variant text-lg mb-8 leading-relaxed max-w-3xl">
                                {description}
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="flex items-start gap-4 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm">
                                    <span className="material-symbols-outlined text-3xl text-primary">location_on</span>
                                    <div>
                                        <h4 className="font-bold text-on-surface mb-1">Location</h4>
                                        <p className="text-sm text-on-surface-variant">{placeInfo.address || 'Address unavailable'}</p>
                                    </div>
                                </div>
                                {placeInfo.rating && (
                                    <div className="flex items-start gap-4 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm">
                                        <span className="material-symbols-outlined text-3xl text-secondary">star</span>
                                        <div>
                                            <h4 className="font-bold text-on-surface mb-1">Rating</h4>
                                            <p className="text-sm text-on-surface-variant">{placeInfo.rating} / 5 ({placeInfo.userRatingsTotal} reviews)</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {isHotel ? (
                                <Link to={`/book/hotel/${placeInfo.id}`} className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-black">
                                    <span className="material-symbols-outlined">hotel</span>
                                    Book Now
                                </Link>
                            ) : null}
                            {placeInfo.openingHours?.length ? (
                                <div className="mt-6 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/10">
                                    <h4 className="font-bold text-on-surface mb-2">Opening Hours</h4>
                                    <ul className="text-sm text-on-surface-variant space-y-1">
                                        {placeInfo.openingHours.map((line) => (
                                            <li key={line}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}
                        </div>

                        {/* Interactive Map */}
                        {lat && lng ? (
                            <div className="lg:w-1/3 h-[300px] lg:h-auto rounded-3xl overflow-hidden shadow-md border border-outline-variant/20 relative z-0">
                                <MapContainer center={mapCenter} zoom={15} style={{ width: '100%', height: '100%', minHeight: 300 }}>
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <Marker position={[mapCenter.lat, mapCenter.lng]}>
                                        <Popup>{placeInfo.name}</Popup>
                                    </Marker>
                                </MapContainer>
                            </div>
                        ) : null}
                    </div>
                </div>

                {/* Image Gallery */}
                <div className="mb-12">
                    <h2 className="text-3xl font-black mb-6 flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-3xl">photo_library</span>
                        Photo Gallery
                    </h2>
                    
                    {photos.length > 0 ? (
                        <div className="space-y-4">
                            <div className="rounded-3xl overflow-hidden border border-outline-variant/20 shadow-lg h-[420px] bg-surface-container-lowest">
                                <img
                                    src={activePhoto?.url}
                                    alt={placeInfo.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {photos.map((photo, idx) => (
                                    <button
                                        key={photo.reference}
                                        onClick={() => setActiveIndex(idx)}
                                        className={`w-24 h-24 rounded-xl overflow-hidden border-2 ${idx === activeIndex ? 'border-primary' : 'border-outline-variant/20'}`}
                                    >
                                        <img src={photo.url} alt={`thumb-${idx + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-surface-container-lowest p-12 rounded-3xl border border-outline-variant/20 text-center">
                            <span className="material-symbols-outlined text-6xl text-on-surface-variant/50 mb-4">image_not_supported</span>
                            <h3 className="text-xl font-bold text-on-surface mb-2">No photos available</h3>
                            <p className="text-on-surface-variant">No photos returned by Google Places for this location.</p>
                        </div>
                    )}
                </div>
            </main>
        </Layout>
    );
}
