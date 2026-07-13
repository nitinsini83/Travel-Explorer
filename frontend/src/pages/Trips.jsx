import React from 'react';
import Layout from '../components/layout/Layout';
import { DiscoverContent } from './Discover';
import { UserBookingsContent } from './UserBookings';

export default function Trips() {
  // Clean UX: one place for search + bookings.
  // Desktop shows both; mobile keeps it stacked.
  return (
    <Layout>
      <main className="min-h-screen max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-on-surface tracking-tight">Trips</h1>
          <p className="text-on-surface-variant font-medium mt-2">
            Search stays, book, and manage your confirmed trips.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-outline-variant/20 overflow-hidden">
            <div className="p-6 border-b border-outline-variant/20">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">Find a stay</p>
              <p className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1">Hotels, restaurants & attractions</p>
            </div>
            <div className="p-6">
              <DiscoverContent embedded />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-outline-variant/20 overflow-hidden">
            <div className="p-6 border-b border-outline-variant/20">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">Your trips</p>
              <p className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1">Bookings & status</p>
            </div>
            <div className="p-6">
              <UserBookingsContent embedded />
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}

