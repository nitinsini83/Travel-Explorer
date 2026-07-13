import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import axios from 'axios';

export default function Weather() {
    const [destination, setDestination] = useState('Kyoto');
    const [dates, setDates] = useState('Oct 12 - Oct 18');
    const [isGenerating, setIsGenerating] = useState(false);
    const [weatherSummary, setWeatherSummary] = useState('intermittent rain and mild temperatures');

    const [forecast, setForecast] = useState([
        { day: 'Mon', temp: '18°C', condition: 'Sunny', icon: 'light_mode', isToday: true },
        { day: 'Tue', temp: '16°C', condition: 'Partly Cloudy', icon: 'partly_cloudy_day', isToday: false },
        { day: 'Wed', temp: '15°C', condition: 'Rain', icon: 'rainy', isToday: false },
        { day: 'Thu', temp: '17°C', condition: 'Cloudy', icon: 'cloud', isToday: false },
        { day: 'Fri', temp: '19°C', condition: 'Sunny', icon: 'light_mode', isToday: false },
    ]);

    const handleGetWeather = async () => {
        setIsGenerating(true);
        try {
            let lat, lng;
            try {
                const fallbackGeo = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1`);
                if (fallbackGeo.data.results && fallbackGeo.data.results.length > 0) {
                    lat = fallbackGeo.data.results[0].latitude;
                    lng = fallbackGeo.data.results[0].longitude;
                } else {
                    lat = 35.0116; // Kyoto default
                    lng = 135.7681;
                }
            } catch (err) {
                console.warn("Geocoding failed, using default:", err.message);
                lat = 35.0116; // Kyoto default
                lng = 135.7681;
            }

            // Using GET request with Open-Meteo Weather API
            const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`);
            
            const daily = weatherRes.data.daily;
            if (daily) {
                const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const conditions = {
                    0: { cond: 'Sunny', icon: 'light_mode' },
                    1: { cond: 'Mostly Sunny', icon: 'light_mode'},
                    2: { cond: 'Partly Cloudy', icon: 'partly_cloudy_day' },
                    3: { cond: 'Cloudy', icon: 'cloud' },
                    45: { cond: 'Foggy', icon: 'foggy' },
                    48: { cond: 'Foggy', icon: 'foggy' },
                    51: { cond: 'Drizzle', icon: 'rainy' },
                    53: { cond: 'Drizzle', icon: 'rainy' },
                    55: { cond: 'Drizzle', icon: 'rainy' },
                    61: { cond: 'Rain', icon: 'rainy' },
                    63: { cond: 'Rain', icon: 'rainy' },
                    65: { cond: 'Heavy Rain', icon: 'rainy' },
                    71: { cond: 'Snow', icon: 'ac_unit' },
                    73: { cond: 'Snow', icon: 'ac_unit' },
                    75: { cond: 'Heavy Snow', icon: 'ac_unit' },
                    95: { cond: 'Thunderstorm', icon: 'thunderstorm' },
                };

                const newForecast = daily.time.slice(0, 5).map((dateStr, idx) => {
                    const d = new Date(dateStr);
                    const code = daily.weathercode[idx];
                    const temp = Math.round(daily.temperature_2m_max[idx]);
                    const mapped = conditions[code] || { cond: 'Clear', icon: 'light_mode' };
                    return {
                        day: daysOfWeek[d.getDay()],
                        temp: `${temp}°C`,
                        condition: mapped.cond,
                        icon: mapped.icon,
                        isToday: idx === 0
                    };
                });
                setForecast(newForecast);
                if (newForecast.length > 0) {
                    setWeatherSummary(`${newForecast[0]?.condition?.toLowerCase()} and temperatures around ${newForecast[0]?.temp}`);
                }
            }
        } catch (err) {
            console.error("Weather API Error:", err);
        } finally {
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        handleGetWeather();
    }, []);

    const packingCategories = [
        {
            title: 'Clothing', items: [
                { name: 'Light Jackets', checked: true },
                { name: 'Comfortable Sneakers', checked: true },
                { name: 'T-shirts (short & long)', checked: false },
                { name: 'Raincoat / Umbrella', checked: false }
            ]
        },
        {
            title: 'Essentials', items: [
                { name: 'Passport & Visa', checked: true },
                { name: 'Universal Adapter', checked: false },
                { name: 'Portable Charger', checked: true },
            ]
        }
    ];

    return (
        <Layout>
            <main className="pt-24 pb-24 lg:pb-12 px-4 md:px-8 max-w-7xl mx-auto min-h-screen">
                <div className="space-y-8">
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-on-surface flex items-center gap-2">
                            <span className="material-symbols-outlined text-4xl text-amber-500">thermostat</span>
                            Weather & Packing Guide
                        </h1>
                        <p className="text-on-surface-variant mt-1">AI-generated checklist tailored to real-time weather forecasts.</p>
                    </div>

                    {/* Search Bar */}
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-outline-variant/20 flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-1 flex items-center gap-3 w-full bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-outline-variant/30 focus-within:border-primary transition-colors">
                            <span className="material-symbols-outlined text-slate-400">location_on</span>
                            <input type="text" value={destination} onChange={e => setDestination(e.target.value)} className="bg-transparent w-full outline-none font-semibold text-on-surface" placeholder="Destinaton..." />
                        </div>
                        <div className="flex-1 flex items-center gap-3 w-full bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-outline-variant/30 focus-within:border-primary transition-colors">
                            <span className="material-symbols-outlined text-slate-400">calendar_today</span>
                            <input type="text" value={dates} onChange={e => setDates(e.target.value)} className="bg-transparent w-full outline-none font-semibold text-on-surface" placeholder="Dates..." />
                        </div>
                        <button 
                            className="btn-primary w-full md:w-auto px-6 py-3 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap"
                            onClick={handleGetWeather}
                        >
                            {isGenerating ? 'Generating...' : <>
                                <span className="material-symbols-outlined">auto_awesome</span> Get Guide
                            </>}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        {/* Forecast Section */}
                        <div className="col-span-1 lg:col-span-2 space-y-6">
                            <h2 className="text-xl font-bold flex items-center gap-2 text-on-surface">
                                <span className="material-symbols-outlined text-blue-500">cloud</span> Live Forecast
                            </h2>
                            <div className="space-y-3">
                                {forecast.map((day, idx) => (
                                    <div key={idx} className={`p-4 rounded-2xl flex items-center justify-between transition-all duration-300 ${day.isToday ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg' : 'bg-white dark:bg-slate-800 border border-outline-variant/20 hover:border-blue-300'}`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${day.isToday ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                                                <span className={`material-symbols-outlined text-2xl ${day.isToday ? 'text-white' : day.icon === 'light_mode' ? 'text-amber-500' : 'text-blue-400'}`}>
                                                    {day.icon}
                                                </span>
                                            </div>
                                            <div>
                                                <p className={`font-bold text-lg ${day.isToday ? 'text-white' : 'text-on-surface'}`}>{day.day}</p>
                                                <p className={`text-sm ${day.isToday ? 'text-blue-100' : 'text-on-surface-variant'}`}>{day.condition}</p>
                                            </div>
                                        </div>
                                        <span className={`text-2xl font-headline font-bold ${day.isToday ? 'text-white' : 'text-on-surface'}`}>{day.temp}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Packing Guide Section */}
                        <div className="col-span-1 lg:col-span-3 space-y-6">
                            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-outline-variant/20 shadow-sm h-full shadow-lg relative overflow-hidden">
                                {/* Decorative blob */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/20 dark:bg-amber-900/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="flex items-center gap-3 mb-6 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 p-4 rounded-2xl">
                                        <span className="material-symbols-outlined text-2xl">info</span>
                                        <p className="text-sm font-medium">Based on the forecast of <strong className="font-bold">{weatherSummary}</strong> in {destination.split(',')[0]}, here is your AI-curated packing list.</p>
                                    </div>

                                    {/* Checklist */}
                                    <div className="space-y-8 flex-1">
                                        {packingCategories.map(cat => (
                                            <div key={cat.title}>
                                                <h3 className="font-bold text-lg text-on-surface mb-4 pb-2 border-b border-outline-variant/20 flex items-center gap-2">
                                                    {cat.title}
                                                </h3>
                                                <div className="space-y-3">
                                                    {cat.items.map((item, idx) => (
                                                        <label key={idx} className="flex items-center gap-3 group cursor-pointer">
                                                            <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors border-2 ${item.checked ? 'bg-primary border-primary text-white' : 'border-slate-300 dark:border-slate-600 group-hover:border-primary'}`}>
                                                                {item.checked && <span className="material-symbols-outlined text-[16px] font-bold">check</span>}
                                                            </div>
                                                            <span className={`text-base font-medium transition-colors ${item.checked ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
                                                                {item.name}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </Layout>
    );
}
