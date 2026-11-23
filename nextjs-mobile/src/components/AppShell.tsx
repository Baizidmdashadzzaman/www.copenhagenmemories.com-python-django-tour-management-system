'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass,
  MapPin,
  Bike,
  ShoppingBag,
  User,
  Search,
  Bot,
  Heart,
  Smartphone,
  Maximize2
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import ServiceWorkerRegister from './ServiceWorkerRegister';
import CartSheet from './modals/CartSheet';
import SearchFilterSheet from './modals/SearchFilterSheet';
import AiTourGuideSheet from './modals/AiTourGuideSheet';
import AuthModal from './modals/AuthModal';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, setIsCartOpen } = useCart();
  const { wishlistIds } = useAuth();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [forceMobileFrame, setForceMobileFrame] = useState(false);

  const navItems = [
    { label: 'Explore', href: '/', icon: Compass },
    { label: 'Tours', href: '/tours', icon: MapPin },
    { label: 'Bikes', href: '/bikes', icon: Bike },
    { label: 'Shop', href: '/souvenirs', icon: ShoppingBag, badge: totalCount > 0 ? totalCount : null },
    { label: 'Account', href: '/account', icon: User },
  ];

  const handleApplyFilter = (category: string, search: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    router.push(`/tours?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-start antialiased text-slate-800">
      <ServiceWorkerRegister />

      {/* Frame Switcher for Desktop Testers */}
      <aside aria-label="Desktop Preview Controls" className="hidden lg:flex fixed top-4 right-4 z-50 bg-slate-800/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs items-center space-x-2 shadow-lg border border-slate-700">
        <span className="text-[11px] text-slate-400">Desktop Preview:</span>
        <button
          onClick={() => setForceMobileFrame(!forceMobileFrame)}
          className="flex items-center space-x-1.5 font-semibold text-brand-300 hover:text-white transition"
        >
          {forceMobileFrame ? <Maximize2 className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
          <span>{forceMobileFrame ? 'Full Width' : 'Phone Frame'}</span>
        </button>
      </aside>

      {/* Mobile Device Frame or Full Screen */}
      <div
        className={`w-full bg-[#F8FAFC] min-h-screen flex flex-col relative transition-all duration-300 ${
          forceMobileFrame
            ? 'max-w-[430px] my-6 rounded-[44px] shadow-2xl border-[10px] border-slate-800 overflow-hidden ring-1 ring-slate-700/50'
            : 'max-w-md shadow-2xl'
        }`}
      >
        {/* Dynamic Island / Mobile Status Bar Mockup */}
        <div className="w-full bg-white pt-2.5 px-6 flex items-center justify-between text-[11px] font-semibold text-slate-900 border-b border-slate-100 select-none">
          <span>9:41</span>
          <div className="w-20 h-4 bg-slate-900 rounded-full mx-auto" />
          <div className="flex items-center space-x-1.5 text-[10px]">
            <span>5G</span>
            <div className="w-4 h-2.5 border border-slate-900 rounded-xs p-0.5 flex">
              <div className="w-full h-full bg-slate-900 rounded-2xs" />
            </div>
          </div>
        </div>

        {/* Top App Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-brand text-white flex items-center justify-center font-black text-sm shadow-sm">
              🇩🇰
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="text-sm font-black text-slate-900 tracking-tight">Copenhagen</span>
                <span className="text-sm font-black text-brand">Memories</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-none">Guided Tours & Local Living</p>
            </div>
          </Link>

          {/* Quick Header Actions */}
          <div className="flex items-center space-x-1.5">
            {/* Quick Search */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-slate-600 hover:text-brand bg-slate-100 hover:bg-slate-200/80 rounded-full transition active:scale-95"
              aria-label="Search tours and experiences"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* AI Assistant Trigger */}
            <button
              onClick={() => setIsAiOpen(true)}
              className="p-2 text-brand bg-brand-50 hover:bg-brand-100 rounded-full transition relative active:scale-95"
              aria-label="Ask AI Copenhagen Guide"
            >
              <Bot className="w-4 h-4" />
              <span className="w-2 h-2 bg-emerald-500 rounded-full absolute top-1 right-1 ring-2 ring-white animate-pulse" />
            </button>

            {/* Wishlist Link */}
            <Link
              href="/account?tab=wishlist"
              className="p-2 text-slate-600 hover:text-brand bg-slate-100 hover:bg-slate-200/80 rounded-full transition relative active:scale-95"
              aria-label="Saved tours"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-moss-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 text-slate-600 hover:text-brand bg-slate-100 hover:bg-slate-200/80 rounded-full transition relative active:scale-95"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 pb-24 overflow-x-hidden">{children}</main>

        {/* App-like Bottom Navigation Tab Bar */}
        <nav aria-label="Bottom Navigation" className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-white/95 backdrop-blur-lg border-t border-slate-200/80 shadow-mobile-tab px-2 py-1.5 flex justify-around items-center">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`relative flex flex-col items-center py-1 px-3 rounded-2xl transition duration-150 active:scale-90 ${
                  isActive ? 'text-brand' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition ${isActive ? 'stroke-[2.4px]' : 'stroke-[1.8px]'}`} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-2 bg-brand text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] mt-0.5 tracking-tight ${
                    isActive ? 'font-bold text-brand' : 'font-medium text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 bg-brand rounded-full absolute -bottom-0.5" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Global Floating Modals */}
        <CartSheet />
        <SearchFilterSheet
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onApplyFilters={handleApplyFilter}
        />
        <AiTourGuideSheet
          isOpen={isAiOpen}
          onClose={() => setIsAiOpen(false)}
        />
        <AuthModal />
      </div>
    </div>
  );
}
