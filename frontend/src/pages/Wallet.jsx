import React, { useState } from 'react';
import Layout from '../components/layout/Layout';

export default function Wallet() {
    const [amount, setAmount] = useState('100');
    const [fromCurrency, setFromCurrency] = useState('JPY');
    const [toCurrency, setToCurrency] = useState('USD');

    // Mock exchange rate logic
    const rates = { JPY: 0.0067, USD: 1, EUR: 1.08, GBP: 1.26, AUD: 0.65 };
    const convert = () => {
        const usdValue = amount * (rates[fromCurrency] || 1);
        return (usdValue / (rates[toCurrency] || 1)).toFixed(2);
    };

    const expenses = [
        { id: 1, category: 'Food & Dining', amount: 350, icon: 'restaurant', color: 'bg-orange-500' },
        { id: 2, category: 'Accommodation', amount: 800, icon: 'hotel', color: 'bg-blue-500' },
        { id: 3, category: 'Flights & Transit', amount: 450, icon: 'flight', color: 'bg-teal-500' },
        { id: 4, category: 'Attractions', amount: 150, icon: 'local_activity', color: 'bg-pink-500' },
    ];
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <Layout>
            <main className="pt-24 pb-24 lg:pb-12 px-4 md:px-8 max-w-7xl mx-auto min-h-screen">
                <div className="space-y-8">
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-on-surface flex items-center gap-2">
                            <span className="material-symbols-outlined text-4xl text-emerald-500">account_balance_wallet</span>
                            Trip Expense Tracker
                        </h1>
                        <p className="text-on-surface-variant mt-1">Manage budgets, track daily spending, and convert currency instantly.</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Currency Converter */}
                        <div className="col-span-1 lg:col-span-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-outline-variant/20 p-6 flex flex-col">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="material-symbols-outlined text-emerald-500">currency_exchange</span> Currency Converter
                            </h2>
                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-outline-variant/30">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">You Send</label>
                                    <div className="flex justify-between items-center">
                                        <input 
                                            type="number" 
                                            value={amount} 
                                            onChange={e => setAmount(e.target.value)}
                                            className="bg-transparent text-2xl font-bold w-full outline-none focus:ring-0 p-0 text-on-surface"
                                        />
                                        <select 
                                            value={fromCurrency} 
                                            onChange={e => setFromCurrency(e.target.value)}
                                            className="bg-slate-200 dark:bg-slate-700 font-bold px-3 py-1 rounded-lg outline-none text-on-surface"
                                        >
                                            {Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-center -my-2 relative z-10">
                                    <button className="bg-emerald-500 text-white rounded-full p-2 shadow-md hover:bg-emerald-600 transition" onClick={() => {const temp = fromCurrency; setFromCurrency(toCurrency); setToCurrency(temp)}}>
                                        <span className="material-symbols-outlined">swap_vert</span>
                                    </button>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-outline-variant/30">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">You Get</label>
                                    <div className="flex justify-between items-center">
                                        <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{convert()}</span>
                                        <select 
                                            value={toCurrency} 
                                            onChange={e => setToCurrency(e.target.value)}
                                            className="bg-slate-200 dark:bg-slate-700 font-bold px-3 py-1 rounded-lg outline-none text-on-surface"
                                        >
                                            {Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <p className="text-xs text-center text-slate-500 mt-4">Real-time mid-market exchange rate</p>
                            </div>
                        </div>

                        {/* Expense Tracker */}
                        <div className="col-span-1 lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-outline-variant/20 p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <span className="material-symbols-outlined text-blue-500">pie_chart</span> Spending Habits
                                </h2>
                                <button className="btn-primary py-1.5 px-3 text-sm rounded-full flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[18px]">add</span> Add Expense
                                </button>
                            </div>

                            <div className="flex flex-col md:flex-row gap-8 items-center h-[280px]">
                                {/* Visual Pie Chart Mock */}
                                <div className="relative w-48 h-48 rounded-full border-[16px] border-slate-100 dark:border-slate-700 flex items-center justify-center dashboard-pie">
                                    <div className="text-center">
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Spent</p>
                                        <p className="text-2xl font-headline font-bold text-on-surface">${total}</p>
                                    </div>
                                </div>

                                <div className="flex-1 w-full space-y-4">
                                    {expenses.map(exp => (
                                        <div key={exp.id} className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${exp.color} shadow-sm`}>
                                                <span className="material-symbols-outlined text-[20px]">{exp.icon}</span>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="font-bold text-sm text-on-surface">{exp.category}</span>
                                                    <span className="font-bold text-sm text-on-surface">${exp.amount}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                                                    <div className={`${exp.color} h-2 rounded-full`} style={{ width: `${(exp.amount/total)*100}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <style jsx>{`
                .dashboard-pie {
                    /* Pseudo pie effect using conic-gradient */
                    background: conic-gradient(
                        #f97316 0% 20%, /* Orange */
                        #3b82f6 20% 65%, /* Blue */
                        #14b8a6 65% 90%, /* Teal */
                        #ec4899 90% 100% /* Pink */
                    );
                    border: none;
                }
                .dashboard-pie::before {
                    content: '';
                    position: absolute;
                    width: 70%;
                    height: 70%;
                    background: var(--color-surface, #fff); /* Match surface */
                    border-radius: 50%;
                }
                @media (prefers-color-scheme: dark) {
                    .dashboard-pie::before {
                        background: #1e293b; /* slate-800 */
                    }
                }
                .dashboard-pie > div {
                    position: relative;
                    z-index: 10;
                }
            `}</style>
        </Layout>
    );
}
