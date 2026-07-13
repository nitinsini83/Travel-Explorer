import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { bookingAPI } from '../services/api';
import { Link } from 'react-router-dom';

export function UserBookingsContent({ embedded = false }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchBookings = async () => {
        try {
            const res = await bookingAPI.getUserBookings();
            setBookings(res.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load your bookings.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (id) => {
        if (!confirm('Are you sure you want to cancel this booking?')) return;
        try {
            await bookingAPI.deleteBooking(id);
            setBookings(bookings.filter(b => b._id !== id));
        } catch (err) {
            alert('Failed to cancel booking.');
        }
    };

    return (
            <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 md:px-8'}>
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/10 pb-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight">My Bookings</h1>
                        <p className="text-slate-600 dark:text-slate-300 font-medium mt-2">Manage your upcoming stays and trips.</p>
                    </div>
                    <Link to="/book" className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-slate-100 font-bold py-2 px-6 rounded-full transition-colors w-max">
                        Book Another Stay
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-20"><span className="material-symbols-outlined animate-spin text-4xl text-primary">sync</span></div>
                ) : error ? (
                    <p className="text-error font-bold text-center">{error}</p>
                ) : bookings.length === 0 ? (
                    <div className="bg-slate-100 dark:bg-slate-800 rounded-3xl p-12 text-center border border-outline-variant/10 max-w-2xl mx-auto mt-10">
                        <span className="material-symbols-outlined text-[80px] text-primary/20 mb-4">luggage</span>
                        <h2 className="text-2xl font-black text-on-surface mb-2">No bookings yet</h2>
                        <p className="text-on-surface-variant font-medium mb-8">It looks like you haven't booked any hotels yet. Ready to start your adventure?</p>
                        <Link to="/book" className="bg-primary text-white font-black py-4 px-8 rounded-full hover:bg-primary-container shadow-lg shadow-primary/20 transition-all">Explore Hotels</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {bookings.map(booking => (
                            <div key={booking._id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-outline-variant/20 flex flex-col relative overflow-hidden transition-all hover:shadow-xl">
                                <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-black text-xl text-on-surface line-clamp-1 flex-1 pr-2">{booking.hotelName}</h3>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                                        (booking.bookingStatus || booking.status) === 'confirmed'
                                            ? 'bg-green-100 text-green-800'
                                            : (booking.bookingStatus || booking.status) === 'cancelled'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                    }`}>{booking.bookingStatus || booking.status}</span>
                                </div>
                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-3 text-sm text-on-surface-variant font-medium bg-surface py-2 px-3 rounded-lg border border-outline-variant/10">
                                        <span className="material-symbols-outlined text-primary text-[18px]">calendar_today</span>
                                        <span>{new Date(booking.checkIn).toLocaleDateString()} &rarr; {new Date(booking.checkOut).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-on-surface-variant">Payment:</span>
                                        <span className={`font-black ${booking.paymentStatus === 'paid' ? 'text-green-700' : booking.paymentStatus === 'failed' ? 'text-error' : 'text-yellow-700'}`}>
                                            {booking.paymentStatus || 'pending'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-on-surface-variant">Guests:</span>
                                        <span className="font-bold text-on-surface">{booking.guests}</span>
                                    </div>
                                    <div className="flex justify-between text-sm bg-surface-variant/30 p-2 rounded items-center">
                                        <span className="text-on-surface-variant">Total:</span>
                                        <span className="font-black text-primary text-lg">₹{booking.totalPrice}</span>
                                    </div>
                                </div>
                                <div className="mt-auto pt-4 border-t border-outline-variant/10 flex justify-end">
                                    <button 
                                        onClick={() => handleCancel(booking._id)}
                                        className="text-error hover:bg-error/10 font-bold px-4 py-2 rounded-lg text-sm transition-colors">
                                        Cancel Booking
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
    );
}

export default function UserBookings() {
    return (
        <Layout>
            <main className="min-h-screen">
                <UserBookingsContent />
            </main>
        </Layout>
    );
}
