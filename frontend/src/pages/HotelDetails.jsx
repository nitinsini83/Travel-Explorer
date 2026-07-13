import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { bookingAPI, placeAPI } from '../services/api';

export default function HotelDetails() {
    const { id } = useParams();
    const [hotel, setHotel] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetailsAndPhotos = async () => {
            try {
                // Google place ids usually start with "ChIJ"
                if (id.startsWith('ChIJ')) {
                    const { data } = await placeAPI.getGooglePlaceDetails(id);
                    setHotel({
                        name: data.name,
                        rating: data.rating,
                        location: { formatted_address: data.address },
                        categories: [{ name: 'Hotel' }],
                        imageUrl: data.photos?.[0]?.url || null,
                    });
                    setPhotos((data.photos || []).map((p) => p.url));
                } else {
                    const [detailsRes, photosRes] = await Promise.all([
                        bookingAPI.getHotelDetails(id),
                        bookingAPI.getHotelPhotos(id).catch(() => ({ data: [] }))
                    ]);
                    setHotel(detailsRes.data);
                    const formattedPhotos = (photosRes.data || []).map((photo) => `${photo.prefix}original${photo.suffix}`);
                    setPhotos(formattedPhotos);
                }
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError('Failed to load hotel details.');
                setLoading(false);
            }
        };

        fetchDetailsAndPhotos();
    }, [id]);

    if (loading) return (
        <Layout>
            <div className="flex h-screen items-center justify-center bg-surface"><p className="text-xl font-bold">Loading Hotel Details...</p></div>
        </Layout>
    );

    if (error) return (
        <Layout>
            <div className="flex h-screen items-center justify-center"><p className="text-xl font-bold text-error">{error}</p></div>
        </Layout>
    );

    if (!hotel) return null;

    const address = hotel.location?.formatted_address || hotel.location?.address || 'No address provided';

    return (
        <Layout>
            <main className="pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto min-h-screen">
                <div className="mb-6 flex items-center gap-4">
                    <Link to="/book" className="flex items-center gap-2 text-primary hover:text-primary-container transition-colors font-bold bg-primary/10 px-4 py-2 rounded-full">
                        <span className="material-symbols-outlined">arrow_back</span>
                        Back to Search
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Photos Grid */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-surface-variant rounded-[2rem] overflow-hidden aspect-[16/9] shadow-lg relative group">
                            {hotel.imageUrl || photos.length > 0 ? (
                                <img src={hotel.imageUrl || photos[0]} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            ) : (
                                <div className="w-full h-full flex flex-col justify-center items-center">
                                    <span className="material-symbols-outlined text-[80px] text-on-surface-variant/50">image</span>
                                    <p className="text-on-surface-variant font-medium mt-2">No images available</p>
                                </div>
                            )}
                            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full font-bold shadow-xl border border-white/20">
                                {hotel.categories?.[0]?.name || 'Place'}
                            </div>
                        </div>
                        {photos.length > 1 && (
                            <div className="grid grid-cols-3 gap-4">
                                {photos.slice(1, 4).map((photo, idx) => (
                                    <div key={idx} className="bg-surface-variant rounded-2xl overflow-hidden aspect-video shadow-sm">
                                        <img src={photo} alt={`${hotel.name} ${idx+2}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500 cursor-pointer" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details and Booking */}
                    <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-xl border border-outline-variant/20 flex flex-col sticky top-28 h-fit">
                        <h1 className="text-3xl font-black text-on-surface mb-2">{hotel.name}</h1>
                        <p className="text-on-surface-variant flex items-start gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary mt-0.5">location_on</span>
                            <span>{address}</span>
                        </p>
                        
                        <div className="space-y-4 mb-8 flex-1">
                            {hotel.rating && (
                                <div className="flex items-center gap-3">
                                    <div className="bg-green-100 text-green-800 w-10 h-10 rounded-full flex items-center justify-center font-black text-lg">
                                        {hotel.rating}
                                    </div>
                                    <span className="font-bold text-on-surface">Rating</span>
                                </div>
                            )}
                            {hotel.price && (
                                <div className="flex items-center gap-3">
                                    <span className="bg-primary/20 text-primary w-10 h-10 rounded-full flex items-center justify-center border border-primary/30">
                                        <span className="material-symbols-outlined">payments</span>
                                    </span>
                                    <div>
                                        <p className="font-black text-on-surface">Price Tier: {'$'.repeat(hotel.price)}</p>
                                        <p className="text-xs text-on-surface-variant">(Relative indicator)</p>
                                    </div>
                                </div>
                            )}
                            <div className="bg-surface-variant p-4 rounded-xl mt-4">
                                <p className="text-sm font-medium text-on-surface mb-1 flex items-center gap-2 text-primary">
                                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                                    AI Highlights
                                </p>
                                <p className="text-sm text-on-surface-variant">Great location for travelers interested in exploring the city center and nightlife.</p>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-outline-variant/30 mt-auto">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <p className="text-xs text-on-surface-variant uppercase font-bold tracking-widest">Base Rate</p>
                                    <p className="text-2xl font-black text-on-surface">₹2000 <span className="text-sm font-medium text-on-surface-variant">/night</span></p>
                                </div>
                            </div>
                            <Link to={`/book/hotel/${id}/checkout`} state={{ hotelName: hotel.name, hotelAddress: address }} className="w-full block text-center bg-primary hover:bg-primary-container text-white py-4 rounded-xl font-black text-lg transition-all active:scale-[0.98] shadow-lg shadow-primary/30 hover:shadow-xl">
                                {
                                    hotel.categories?.[0]?.name?.toLowerCase().includes('restaurant') || hotel.categories?.[0]?.name?.toLowerCase().includes('café') ? 'Book Table' :
                                    hotel.categories?.[0]?.name?.toLowerCase().includes('museum') || hotel.categories?.[0]?.name?.toLowerCase().includes('monument') || hotel.categories?.[0]?.name?.toLowerCase().includes('historic') ? 'Get Tickets / Pass' :
                                    'Book Room'
                                }
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </Layout>
    );
}
