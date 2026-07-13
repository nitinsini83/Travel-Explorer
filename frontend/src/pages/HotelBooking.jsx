import React, { useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';

export default function HotelBooking() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    
    const hotelName = location.state?.hotelName || 'Selected Hotel';
    
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const PRICE_PER_NIGHT = 2000;

    const calculateDays = () => {
        if (!checkIn || !checkOut) return 0;
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        return diffDays > 0 ? diffDays : 0;
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setError('');
        
        const days = calculateDays();
        if (days <= 0) {
            setError("Check-out date must be after check-in date.");
            return;
        }

        setLoading(true);
        const totalPrice = days * PRICE_PER_NIGHT * guests;

        try {
            navigate('/payment', {
                state: {
                    bookingDraft: {
                        hotelId: id,
                        hotelName,
                        checkIn,
                        checkOut,
                        guests,
                        totalPrice,
                    }
                }
            });
        } catch (err) {
            setError('Failed to start payment.');
        } finally {
            setLoading(false);
        }
    };

    const days = calculateDays();
    const total = days * PRICE_PER_NIGHT * guests;

    return (
        <Layout>
            <main className="pt-24 pb-20 px-4 md:px-8 max-w-4xl mx-auto min-h-screen">
                <div className="mb-6">
                    <Link to={`/book/hotel/${id}`} className="flex items-center gap-2 text-primary hover:text-primary-container transition-colors font-bold w-max">
                        <span className="material-symbols-outlined">arrow_back</span>
                        Back to details
                    </Link>
                </div>
                
                <h1 className="text-4xl font-black text-on-surface mb-2">Complete Your Booking</h1>
                <p className="text-on-surface-variant font-medium mb-10">Secure your stay at <span className="text-primary font-bold">{hotelName}</span></p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-xl border border-outline-variant/20">
                        <h2 className="text-xl font-bold text-on-surface mb-6 border-b border-outline-variant/10 pb-4">Booking Details</h2>
                        {error && (
                            <div className="bg-error/20 text-error px-4 py-3 rounded-lg mb-6 text-sm">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleBooking} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-on-surface mb-2">Check-in Date</label>
                                <input 
                                    type="date" 
                                    className="w-full bg-surface py-3 px-4 rounded-xl border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                    value={checkIn}
                                    onChange={(e) => setCheckIn(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    required 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-on-surface mb-2">Check-out Date</label>
                                <input 
                                    type="date" 
                                    className="w-full bg-surface py-3 px-4 rounded-xl border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                    value={checkOut}
                                    onChange={(e) => setCheckOut(e.target.value)}
                                    min={checkIn || new Date().toISOString().split('T')[0]}
                                    required 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-on-surface mb-2">Number of Guests</label>
                                <div className="flex items-center gap-4">
                                    <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} className="bg-surface-variant w-12 h-12 rounded-full flex items-center justify-center font-black text-on-surface hover:bg-outline-variant/20 transition-colors material-symbols-outlined">remove</button>
                                    <span className="text-xl font-black">{guests}</span>
                                    <button type="button" onClick={() => setGuests(guests + 1)} className="bg-surface-variant w-12 h-12 rounded-full flex items-center justify-center font-black text-on-surface hover:bg-outline-variant/20 transition-colors material-symbols-outlined">add</button>
                                </div>
                            </div>
                            <button 
                                disabled={loading || days <= 0}
                                type="submit" 
                                className="w-full bg-primary hover:bg-primary-container text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg shadow-primary/30 mt-8 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2">
                                {loading && <span className="material-symbols-outlined animate-spin">sync</span>}
                                {loading ? 'Processing...' : 'Confirm Booking'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-surface-container p-8 rounded-[2rem] border border-outline-variant/10 h-fit">
                        <h2 className="text-xl font-bold text-on-surface mb-6 border-b border-outline-variant/10 pb-4">Fare Summary</h2>
                        <div className="space-y-4 mb-6 text-on-surface">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-on-surface-variant font-medium">Base Price (1 Room)</span>
                                <span className="font-bold">₹{PRICE_PER_NIGHT} /night</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-on-surface-variant font-medium">Duration</span>
                                <span className="font-bold">{days} Night(s)</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-on-surface-variant font-medium">Guests</span>
                                <span className="font-bold">{guests} Person(s)</span>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-outline-variant/10 flex justify-between items-center">
                            <span className="font-bold text-on-surface text-lg">Total Amount</span>
                            <span className="text-3xl font-black text-primary">₹{total > 0 ? total : 0}</span>
                        </div>
                        <p className="text-xs text-on-surface-variant text-center mt-6 flex items-center gap-1 justify-center">
                            <span className="material-symbols-outlined text-[14px]">lock</span> Secure transaction. No hidden fees.
                        </p>
                    </div>
                </div>
            </main>
        </Layout>
    );
}
