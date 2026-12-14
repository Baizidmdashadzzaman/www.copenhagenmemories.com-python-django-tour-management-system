'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  User,
  Heart,
  Calendar,
  Bike as BikeIcon,
  LogOut,
  LogIn,
  ShieldCheck,
  QrCode,
  CheckCircle2,
  RefreshCw,
  Globe,
  Headphones
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Tour } from '@/types';
import { fetchTours, hardReloadApp, clearApiCache, resolveImageUrl } from '@/lib/api';
import { MOCK_TOURS } from '@/lib/mock-data';

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'bookings' | 'bikes' | 'wishlist' | 'settings') || 'bookings';

  const { user, isAuthenticated, logout, setIsAuthModalOpen, wishlistIds, toggleWishlist } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [cacheRefreshed, setCacheRefreshed] = useState(false);
  const [isHardReloading, setIsHardReloading] = useState(false);
  const [allTours, setAllTours] = useState<Tour[]>(MOCK_TOURS);

  React.useEffect(() => {
    fetchTours().then((t) => {
      if (t && t.length > 0) setAllTours(t);
    }).catch(() => {});
  }, []);

  const wishlistedTours = allTours.filter((t) => wishlistIds.includes(t.id));

  const handleClearCache = () => {
    clearApiCache();
    setCacheRefreshed(true);
    setTimeout(() => setCacheRefreshed(false), 2000);
  };

  const handleHardReload = async () => {
    setIsHardReloading(true);
    await hardReloadApp();
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 animate-fade-in">
      {/* Customer Profile Banner */}
      <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-card-soft flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-brand-50 border border-brand-200 text-brand flex items-center justify-center font-bold text-lg">
            {isAuthenticated && user?.first_name ? user.first_name[0].toUpperCase() : <User className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {isAuthenticated ? `${user?.first_name} ${user?.last_name}` : 'Welcome, Traveler'}
            </h2>
            <p className="text-[11px] text-slate-400">
              {isAuthenticated ? user?.email : 'Sign in to access saved vouchers & sync'}
            </p>
          </div>
        </div>

        {isAuthenticated ? (
          <button
            onClick={logout}
            className="p-2 text-slate-400 hover:text-rose-600 bg-slate-50 rounded-xl"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="bg-brand text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-200/60 p-1 rounded-2xl text-center text-xs font-bold">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`py-2 rounded-xl transition ${
            activeTab === 'bookings' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Tours
        </button>
        <button
          onClick={() => setActiveTab('bikes')}
          className={`py-2 rounded-xl transition ${
            activeTab === 'bikes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Bikes
        </button>
        <button
          onClick={() => setActiveTab('wishlist')}
          className={`py-2 rounded-xl transition ${
            activeTab === 'wishlist' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Saved ({wishlistIds.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`py-2 rounded-xl transition ${
            activeTab === 'settings' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Settings
        </button>
      </div>

      {/* 1. Tour Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-3">
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-card-soft space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Confirmed Pass
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  Nyhavn Harbor & Historic Old Town Walking Tour
                </h3>
                <p className="text-xs text-slate-500">Tomorrow at 10:00 AM • 2 Adults</p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-800">
                <QrCode className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Voucher Pass Code:</span>
              <span className="font-mono font-black text-brand tracking-wider">CPH-894211</span>
            </div>

            <div className="flex items-center space-x-2 text-[11px] text-slate-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Show this digital code to your guide at Nyhavn 1</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Bike Bookings Tab */}
      {activeTab === 'bikes' && (
        <div className="space-y-3">
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-card-soft space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-moss-700 uppercase bg-moss-50 px-2 py-0.5 rounded-full border border-moss-200">
                  Active Rental
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">Nordic Glide E-Bike</h3>
                <p className="text-xs text-slate-500">2 Days • Nyhavn Main Hub</p>
              </div>
              <div className="w-10 h-10 bg-moss-50 rounded-xl flex items-center justify-center text-moss-600">
                <BikeIcon className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Pickup Token:</span>
              <span className="font-mono font-black text-moss-700 tracking-wider">BIKE-381920</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Wishlist Tab */}
      {activeTab === 'wishlist' && (
        <div className="space-y-3">
          {wishlistedTours.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center space-y-2 border border-slate-100">
              <Heart className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-700">No saved tours yet</p>
              <p className="text-[11px] text-slate-400">Tap the heart on any tour to save it for later</p>
              <Link href="/tours" className="text-xs font-bold text-brand inline-block mt-2">
                Browse Experiences
              </Link>
            </div>
          ) : (
            wishlistedTours.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl p-3 border border-slate-100 shadow-card-soft flex items-center space-x-3"
              >
                <img
                  src={resolveImageUrl(t.main_image || (t as any).featured_image)}
                  alt={t.title}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{t.title}</h4>
                  <p className="text-xs font-bold text-brand mt-0.5">€{t.base_price || (t as any).price}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Link
                    href={`/tours/${t.slug_id || t.id}`}
                    className="bg-brand text-white text-[11px] font-bold px-3 py-1.5 rounded-xl"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => toggleWishlist(t.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 4. App Settings Tab */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-card-soft space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
            Mobile App & PWA Settings
          </h3>

          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="pt-2 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-800">Hard Reload App</p>
                <p className="text-[11px] text-slate-400">
                  Clear UI &amp; PWA cache and fetch latest version
                </p>
              </div>
              <button
                onClick={handleHardReload}
                disabled={isHardReloading}
                className="bg-brand hover:bg-brand-600 disabled:opacity-60 text-white font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 active:scale-95 transition shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isHardReloading ? 'animate-spin' : ''}`} />
                <span>{isHardReloading ? 'Reloading...' : 'Hard Reload'}</span>
              </button>
            </div>

            <div className="pt-3 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-800">Preload Offline Cache</p>
                <p className="text-[11px] text-slate-400">Clear saved API data without reloading</p>
              </div>
              <button
                onClick={handleClearCache}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-xl flex items-center space-x-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{cacheRefreshed ? 'Cleared!' : 'Re-sync'}</span>
              </button>
            </div>

            <div className="pt-3 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-800">Language</p>
                <p className="text-[11px] text-slate-400">Default app language</p>
              </div>
              <span className="font-bold text-slate-700 flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span>English (EN)</span>
              </span>
            </div>

            <div className="pt-3 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-800">Currency</p>
                <p className="text-[11px] text-slate-400">Auto-detected</p>
              </div>
              <span className="font-bold text-slate-700">EUR (€) / DKK (kr)</span>
            </div>

            <div className="pt-3 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-800">Customer Support</p>
                <p className="text-[11px] text-slate-400">Available 8am - 8pm CET</p>
              </div>
              <a
                href="mailto:support@copenhagenmemories.com"
                className="text-brand font-bold flex items-center space-x-1"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Contact</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MobileAccountPage() {
  return (
    <Suspense fallback={<div className="p-4 space-y-3"><div className="h-24 bg-slate-200 rounded-3xl animate-pulse" /></div>}>
      <AccountContent />
    </Suspense>
  );
}
