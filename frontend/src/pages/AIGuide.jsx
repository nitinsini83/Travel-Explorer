import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';

import { bookingAPI, travelAPI } from '../services/api';

function getAiGuideErrorMessage(err) {
    const status = err?.response?.status;
    const backendMessage = err?.response?.data?.error;
    const details = err?.response?.data?.details;

    if (status === 401) {
        return 'Your session expired. Please log in again and retry.';
    }

    if (status === 404) {
        return 'AI Guide endpoint was not found. Please verify backend route configuration.';
    }

    if (!err?.response) {
        return 'Cannot reach AI Guide service. Ensure backend is running and API URL is correct.';
    }

    if (/api key not valid|api_key_invalid/i.test(details || backendMessage || '')) {
        return 'Gemini API key is invalid. Please update the ML service API key and retry.';
    }

    if (details) {
        return details;
    }

    return backendMessage || 'Failed to connect to AI Guide. Please try again.';
}

function parseGuestCount(text) {
    const m = text.match(/(\d+)\s*(guest|people|person|adult|adults|traveler|travellers|travelers)?/i);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) && n > 0 ? n : null;
}

function parseDate(text) {
    const trimmed = text.trim();
    const date = new Date(trimmed);
    if (Number.isNaN(date.getTime())) return null;
    return date.toISOString().slice(0, 10);
}

function formatTripDate(dateString) {
    const date = new Date(dateString);
    return !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : 'TBA';
}

function isHotelIntent(text) {
    return /(hotel|stay|room|book|booking|accommodation|resort|hostel)/i.test(text);
}

function getDateOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

function localFallbackReply(userMsg) {
    const msg = userMsg.toLowerCase();
    const routeMatch = msg.match(/([a-z\s]+)\s+to\s+([a-z\s]+)/i);
    if (routeMatch) {
        const from = routeMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase());
        const to = routeMatch[2].trim().replace(/\b\w/g, (c) => c.toUpperCase());
        return `Quick route guide: **${from} -> ${to}**
- Fastest: Overnight train or flight + cab
- Budget: Sleeper/3AC train
- Comfortable: Volvo bus (if available) or train 2AC
- Tip: Book 2-5 days early for better fares

Share your date + budget and I will suggest the best option.`;
    }
    if (isHotelIntent(userMsg)) {
        return "Hotel mode activated. I can be classy, chaotic, or both. Tell me the city and I will start hunting stays.";
    }
    if (/spooky|haunted|ghost/i.test(msg)) {
        return "Spooky trip? Elite choice. I respect the courage and questionable life decisions. Tell me the city and dates, and I will find eerie-but-cozy stays.";
    }
    if (/hi|hello|hey/.test(msg)) {
        return "Hey traveler. I have coffee, maps, and mild sarcasm. Want destination ideas or hotel hunt mode?";
    }
    return "I had a tiny network brain-freeze, but I am still here. Ask me about destinations or say 'find hotels in <city>' and we will roll.";
}

export default function AIGuide() {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [itineraryLoading, setItineraryLoading] = useState(true);
    const [itineraries, setItineraries] = useState([]);
    const [bookingFlow, setBookingFlow] = useState({
        active: false,
        city: '',
        checkIn: '',
        checkOut: '',
        guests: ''
    });
    const [lastHotelContext, setLastHotelContext] = useState({ city: '' });

    useEffect(() => {
        const fetchItineraries = async () => {
            try {
                const res = await bookingAPI.getUserBookings();
                setItineraries(res.data || []);
            } catch (err) {
                if (err?.response?.status !== 401) {
                    console.error('Failed to load itineraries', err);
                }
                setItineraries([]);
            } finally {
                setItineraryLoading(false);
            }
        };
        fetchItineraries();
    }, []);

    const sendMessage = async (rawMessage) => {
        const userMsg = rawMessage.trim();
        if (!userMsg || loading) return;

        setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
        setInput('');

        // Hotel booking assistant flow
        if (bookingFlow.active || isHotelIntent(userMsg)) {
            const next = { ...bookingFlow, active: true };

            if (!next.city) {
                // If intent phrase includes "in <city>", auto-capture city.
                const cityMatch = userMsg.match(/\bin\s+([a-zA-Z\s]{2,})$/i);
                if (cityMatch?.[1]) {
                    next.city = cityMatch[1].trim();
                } else if (!isHotelIntent(userMsg)) {
                    next.city = userMsg;
                }
            } else if (!next.checkIn) {
                const d = parseDate(userMsg);
                if (d) next.checkIn = d;
            } else if (!next.checkOut) {
                const d = parseDate(userMsg);
                if (d) next.checkOut = d;
            } else if (!next.guests) {
                const g = parseGuestCount(userMsg);
                if (g) next.guests = String(g);
            }

            setBookingFlow(next);

            if (!next.city) {
                setMessages(prev => [...prev, {
                    text: "Nice. Let us hunt the perfect stay. First: which city are we raiding?",
                    sender: 'ai'
                }]);
                return;
            }
            if (!next.checkIn) {
                setMessages(prev => [...prev, {
                    text: `Sweet choice: **${next.city}**. Check-in date please (use YYYY-MM-DD so my tiny robot brain does not panic).`,
                    sender: 'ai'
                }]);
                return;
            }
            if (!next.checkOut) {
                setMessages(prev => [...prev, {
                    text: `Got it. Check-out date now (YYYY-MM-DD).`,
                    sender: 'ai'
                }]);
                return;
            }
            if (!next.guests) {
                setMessages(prev => [...prev, {
                    text: `How many guests are traveling?`,
                    sender: 'ai'
                }]);
                return;
            }

            setLoading(true);
            try {
                const hotelRes = await bookingAPI.searchHotels(next.city);
                const hotels = Array.isArray(hotelRes.data) ? hotelRes.data.slice(0, 8) : [];
                if (!hotels.length) {
                    setMessages(prev => [...prev, {
                        text: `I could not find hotels for **${next.city}** right now. Want to try another city?`,
                        sender: 'ai'
                    }]);
                } else {
                    setLastHotelContext({ city: next.city });
                    const lines = hotels.map((h, i) => {
                        const name = h.name || 'Hotel';
                        const addr = h.location?.formatted_address || h.location?.address || 'Address unavailable';
                        const rating = h.rating ? ` | Rating: ${h.rating}` : '';
                        return `${i + 1}. **${name}**${rating}\n   - ${addr}`;
                    });
                    setMessages(prev => [...prev, {
                        text: `Boom. Here are hotel options for **${next.city}**.\n\n**Trip details captured**\n- Check-in: ${next.checkIn}\n- Check-out: ${next.checkOut}\n- Guests: ${next.guests}\n\n**Top Hotels**\n${lines.join('\n')}\n\nWant me to narrow these by vibe (luxury, haunted, budget, party, romantic)?`,
                        sender: 'ai'
                    }]);
                }
            } catch (err) {
                setMessages(prev => [...prev, { text: getAiGuideErrorMessage(err), sender: 'ai' }]);
            } finally {
                setLoading(false);
                setBookingFlow({ active: false, city: '', checkIn: '', checkOut: '', guests: '' });
            }
            return;
        }

        setLoading(true);
        try {
            const res = await travelAPI.chatWithAI(userMsg);
            if (res.data?.fallback) {
                setMessages(prev => [...prev, { text: localFallbackReply(userMsg), sender: 'ai' }]);
            } else {
                setMessages(prev => [...prev, { text: res.data.response, destination: res.data.destination, sender: 'ai' }]);
            }
        } catch (err) {
            const parsed = getAiGuideErrorMessage(err);
            const fallback = localFallbackReply(userMsg);
            setMessages(prev => [...prev, {
                text: `${parsed}\n\n${fallback}`,
                sender: 'ai'
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        await sendMessage(input);
    };

    const lastAiMessage = [...messages].reverse().find((m) => m.sender === 'ai')?.text || '';
    let quickReplies = [];
    if (bookingFlow.active && !bookingFlow.city) {
        quickReplies = ['Chicago', 'Tokyo', 'Paris', 'Madrid'];
    } else if (bookingFlow.active && !bookingFlow.checkIn) {
        quickReplies = [getDateOffset(7), getDateOffset(14), getDateOffset(21)];
    } else if (bookingFlow.active && !bookingFlow.checkOut) {
        quickReplies = [getDateOffset(10), getDateOffset(17), getDateOffset(24)];
    } else if (bookingFlow.active && !bookingFlow.guests) {
        quickReplies = ['1 guest', '2 guests', '4 guests'];
    } else if (/narrow these by vibe/i.test(lastAiMessage) && lastHotelContext.city) {
        quickReplies = ['haunted', 'budget', 'luxury', 'romantic', 'party'];
    } else if (!messages.length) {
        quickReplies = ['Find hotels in Chicago', 'Show me spooky hotels in Chicago', 'Weekend stays in Tokyo'];
    }
    return (
        <Layout>
            <main className="pt-20 pb-24 lg:pb-0 min-h-screen grid grid-cols-1 md:grid-cols-12 gap-0">
                {/* Left: My Itineraries */}
                <section className="md:col-span-4 lg:col-span-3 border-r-0 md:border-r border-outline-variant/15 p-6 bg-surface-container-low/30 overflow-y-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="font-headline font-bold text-lg text-on-surface">My Itineraries</h3>
                        <button
                            onClick={() => navigate('/user-bookings')}
                            className="text-primary hover:scale-105 transition-transform"
                            type="button"
                        >
                            <span className="material-symbols-outlined">add_circle</span>
                        </button>
                    </div>
                    <div className="space-y-4">
                        {itineraryLoading ? (
                            <div className="p-4 bg-surface-container-highest rounded-xl border border-outline-variant/10 text-sm text-on-surface-variant">Loading itineraries...</div>
                        ) : itineraries.length === 0 ? (
                            <div className="p-4 bg-surface-container-highest rounded-xl border border-outline-variant/10 text-sm text-on-surface-variant">
                                No itineraries found yet. Create one by booking a stay or using the AI chat to plan a trip.
                            </div>
                        ) : (
                            itineraries.map((booking) => (
                                <div
                                    key={booking._id}
                                    onClick={() => navigate('/user-bookings')}
                                    className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-outline-variant/10 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <p className="text-xs font-bold text-secondary uppercase tracking-tighter mb-1">{booking.bookingStatus || booking.status || 'Upcoming'}</p>
                                    <h4 className="font-headline font-bold text-on-surface mb-2 leading-tight">{booking.hotelName || 'Planned itinerary'}</h4>
                                    <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                                        <span>{formatTripDate(booking.checkIn)} - {formatTripDate(booking.checkOut)}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Center: AI Chat Interface */}
                <section className="md:col-span-8 lg:col-span-6 flex flex-col h-[calc(100vh-5rem)] bg-surface relative">
                    <div className="px-6 py-4 flex items-center justify-between border-b border-outline-variant/10 bg-surface/80 backdrop-blur-md sticky top-0 z-20">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
                                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>auto_awesome</span>
                            </div>
                            <div>
                                <h2 className="font-headline font-bold text-on-surface">AI Travel Guide</h2>
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">Always Learning</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-8 hide-scrollbar">
                        {messages.length === 0 && (
                            <div className="text-center text-on-surface-variant font-medium mt-10">Start chatting with your personal AI travel guide!</div>
                        )}
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start gap-4'}`}>
                                {msg.sender === 'ai' && (
                                    <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container flex-shrink-0 mt-1">
                                        <span className="material-symbols-outlined text-sm">auto_awesome</span>
                                    </div>
                                )}
                                <div className={`max-w-[85%] ${msg.sender === 'user' ? 'bg-primary text-on-primary p-4 rounded-2xl rounded-tr-none shadow-lg' : 'space-y-4'}`}>
                                    {msg.sender === 'user' ? (
                                        <p className="text-sm leading-relaxed">{msg.text}</p>
                                    ) : (
                                        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none text-on-surface text-sm leading-relaxed prose prose-sm dark:prose-invert">
                                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                                            {msg.destination && <div className="mt-2 font-bold text-primary">Suggested: {msg.destination}</div>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {loading && <div className="text-sm text-primary">AI is thinking...</div>}
                    </div>

                    {quickReplies.length > 0 && (
                        <div className="px-6 pb-2">
                            <div className="max-w-3xl mx-auto flex flex-wrap gap-2">
                                {quickReplies.map((q) => (
                                    <button
                                        key={q}
                                        onClick={() => sendMessage(
                                            /^(haunted|budget|luxury|romantic|party)$/i.test(q) && lastHotelContext.city
                                                ? `${q} hotels in ${lastHotelContext.city}`
                                                : q
                                        )}
                                        className="px-3 py-1.5 text-xs font-bold rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="p-6 bg-surface/80 backdrop-blur-xl">
                        <div className="relative max-w-3xl mx-auto">
                            <div className="bg-surface-container-highest rounded-2xl p-2 flex items-center gap-2 shadow-inner">
                                <input 
                                    className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm py-3 px-1" 
                                    placeholder="Ask about destinations..." 
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                />
                                <button onClick={handleSend} className="bg-primary text-on-primary h-10 w-10 rounded-xl flex items-center justify-center hover:shadow-lg transition-all active:scale-95">
                                    <span className="material-symbols-outlined">send</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Right: Smart Recommendations */}
                <section className="hidden lg:block lg:col-span-3 p-6 bg-surface-container-low/30 overflow-y-auto">
                    <h3 className="font-headline font-bold text-lg text-on-surface mb-6">Smart Recommendations</h3>
                    <div className="space-y-6">
                        <div>
                            <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-4">Based on: Historical Sites</h4>
                            <div className="group relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer">
                                <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Rome" src="https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=400"/>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                                    <span className="text-white/70 text-[10px] font-bold">ROME, ITALY</span>
                                    <h5 className="text-white font-headline font-bold">The Eternal City</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </Layout>
    );
}
