'use client';

import React, { useEffect, useState } from 'react';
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
  Maximize2,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Phone,
  Mail,
  Building2,
  FileText,
  Info,
  RefreshCw
} from 'lucide-react';
import { CmsPage, SiteSettings } from '@/types';
import {
  fetchPages,
  fetchSiteConfig,
  getCachedPages,
  getCachedSiteConfig,
  hardReloadApp,
  resolveImageUrl
} from '@/lib/api';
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
  const { wishlistIds, user, isAuthenticated } = useAuth();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [forceMobileFrame, setForceMobileFrame] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [cmsPages, setCmsPages] = useState<CmsPage[]>([]);

  useEffect(() => {
    const cachedConfig = getCachedSiteConfig();
    if (cachedConfig?.settings) setSiteSettings(cachedConfig.settings);
    fetchSiteConfig((fresh) => {
      if (fresh?.settings) setSiteSettings(fresh.settings);
    })
      .then((res) => {
        if (res?.settings) setSiteSettings(res.settings);
      })
      .catch(() => {});

    const cachedPages = getCachedPages();
    if (cachedPages) setCmsPages(cachedPages);
    fetchPages((fresh) => setCmsPages(fresh))
      .then((res) => setCmsPages(res))
      .catch(() => {});
  }, []);

  const logoSrc = siteSettings?.site_logo ? resolveImageUrl(siteSettings.site_logo) : null;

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
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-start antialiased text-slate-800">
      <ServiceWorkerRegister />

      {/* Frame Switcher for Desktop Testers */}
      <aside aria-label="Desktop Preview Controls" className="hidden lg:flex fixed top-4 right-4 z-50 bg-slate-800/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs items-center space-x-2 shadow-lg border border-slate-700">
        <span className="text-[11px] text-slate-400">Preview:</span>
        <button
          onClick={() => setForceMobileFrame(!forceMobileFrame)}
          className="flex items-center space-x-1.5 font-semibold text-brand-300 hover:text-white transition"
        >
          {forceMobileFrame ? <Maximize2 className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
          <span>{forceMobileFrame ? 'Full Width' : 'Phone Frame'}</span>
        </button>
      </aside>

      {/* Mobile Device Container */}
      <div
        className={`w-full bg-[#F8FAFC] min-h-screen flex flex-col relative transition-all duration-300 ${
          forceMobileFrame
            ? 'max-w-[430px] my-6 rounded-[44px] shadow-2xl border-[10px] border-slate-800 overflow-hidden ring-1 ring-slate-700/50'
            : 'max-w-md shadow-2xl'
        }`}
      >
        {/* Modern Native Glassmorphic Top App Bar */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl px-4 pt-safe pb-2.5 border-b border-slate-200/60 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="w-9 h-9 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 flex items-center justify-center transition active:scale-90"
              aria-label="Open app menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link href="/" className="flex items-center space-x-2 group">
              {logoSrc ? (
                <>
                <img
                  src={logoSrc}
                  alt={siteSettings?.site_name || 'Copenhagen Memories'}
                  className="h-9 w-auto max-w-[110px] object-contain group-active:scale-95 transition"
                />
                <div>
                    <div className="flex items-center space-x-1">
                      <span className="text-sm font-black text-slate-900 tracking-tight">Copenhagen</span>
                      <span className="text-sm font-black text-brand">Memories</span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider leading-none" style={{letterSpacing: '0.89px'}}>
                      Local Guided Tour Company
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-brand to-brand-700 text-white flex items-center justify-center shadow-brand-glow group-active:scale-95 transition">
                    <Compass className="w-4 h-4 animate-float" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-1">
                      <span className="text-sm font-black text-slate-900 tracking-tight">Copenhagen</span>
                      <span className="text-sm font-black text-brand">Memories</span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider leading-none">
                      Local Guided Tour Company
                    </p>
                  </div>
                </>
              )}
            </Link>
          </div>

          {/* Quick Header Pills */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 text-slate-600 hover:text-brand bg-slate-100 hover:bg-slate-200/80 rounded-2xl flex items-center justify-center transition active:scale-90"
              aria-label="Search tours and experiences"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsAiOpen(true)}
              className="w-9 h-9 text-brand bg-brand-50 hover:bg-brand-100 rounded-2xl flex items-center justify-center transition relative active:scale-90 border border-brand-200/50"
              aria-label="Ask AI Copenhagen Guide"
            >
              <Bot className="w-4 h-4" />
              <span className="w-2 h-2 bg-emerald-500 rounded-full absolute top-1.5 right-1.5 ring-2 ring-white animate-pulse" />
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="w-9 h-9 text-slate-700 hover:text-brand bg-slate-100 hover:bg-slate-200/80 rounded-2xl flex items-center justify-center transition relative active:scale-90"
              aria-label="Shopping cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs animate-nav-pop">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 pb-24 overflow-x-hidden">{children}</main>

        {/* Floating Glassmorphic Bottom App Dock */}
        <div className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto px-3 pb-2.5 pointer-events-none">
          <nav
            aria-label="Bottom Navigation"
            className="pointer-events-auto bg-white/90 backdrop-blur-xl border border-white/70 shadow-mobile-tab rounded-3xl px-2 py-1.5 flex justify-around items-center"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              if (isActive) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    className="relative -mt-5 flex flex-col items-center group px-1.5"
                  >
                    <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-brand-glow bg-gradient-to-br from-brand to-brand-700 text-white scale-105 animate-nav-pop group-active:scale-90">
                      <Icon className="w-5 h-5 stroke-[2.3px]" />
                      {item.badge && (
                        <span className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] mt-1 tracking-tight font-extrabold text-brand">
                      {item.label}
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className="relative flex flex-col items-center py-1 px-2.5 rounded-2xl transition-all duration-150 active:scale-90 text-slate-400 hover:text-slate-700"
                >
                  <div className="relative">
                    <Icon className="w-5 h-5 stroke-[1.8px] transition" />
                    {item.badge && (
                      <span className="absolute -top-1.5 -right-2 bg-brand text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] mt-0.5 tracking-tight font-medium text-slate-500">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Slide-up Modern App Drawer / Menu Sheet */}
        {isMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end justify-center animate-fade-in"
            onClick={() => setIsMenuOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet animate-sheet-up space-y-4 max-h-[86vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto" />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={siteSettings?.site_name || 'Copenhagen Memories'}
                      className="h-10 w-auto max-w-[90px] object-contain"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand to-brand-700 text-white flex items-center justify-center shadow-brand-glow">
                      <Compass className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      {isAuthenticated && user
                        ? `Hej, ${user.first_name || user.username}!`
                        : siteSettings?.site_name || 'Copenhagen Memories'}
                    </h3>
                    <p className="text-[11px] text-slate-500">Explore Copenhagen like a local</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick App Navigation Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/tours"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-brand-50 border border-brand-100 rounded-2xl p-3 flex items-center space-x-2.5 active:scale-95 transition"
                >
                  <MapPin className="w-5 h-5 text-brand" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Guided Tours</p>
                    <p className="text-[10px] text-slate-500">Walk, Bike & Canal</p>
                  </div>
                </Link>
                <Link
                  href="/bikes"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-moss-50 border border-moss-100 rounded-2xl p-3 flex items-center space-x-2.5 active:scale-95 transition"
                >
                  <Bike className="w-5 h-5 text-moss-700" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Bike Rentals</p>
                    <p className="text-[10px] text-slate-500">City & E-Bikes</p>
                  </div>
                </Link>
                <Link
                  href="/souvenirs"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-amber-50 border border-amber-100 rounded-2xl p-3 flex items-center space-x-2.5 active:scale-95 transition"
                >
                  <ShoppingBag className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Souvenirs</p>
                    <p className="text-[10px] text-slate-500">Danish Keepsakes</p>
                  </div>
                </Link>
                <Link
                  href="/account?tab=wishlist"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-rose-50 border border-rose-100 rounded-2xl p-3 flex items-center space-x-2.5 active:scale-95 transition"
                >
                  <Heart className="w-5 h-5 text-rose-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Saved ({wishlistIds.length})</p>
                    <p className="text-[10px] text-slate-500">Your Wishlist</p>
                  </div>
                </Link>
              </div>

              <div className="space-y-1.5 pt-1">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsAiOpen(true);
                  }}
                  className="w-full bg-slate-900 text-white rounded-2xl p-3 flex items-center justify-between active:scale-[0.98] transition"
                >
                  <div className="flex items-center space-x-2.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold">Ask AI Copenhagen Travel Guide</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <Link
                  href="/account"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl p-3 flex items-center justify-between active:scale-[0.98] transition"
                >
                  <div className="flex items-center space-x-2.5">
                    <ShieldCheck className="w-4 h-4 text-brand" />
                    <span className="text-xs font-bold">My Bookings, Orders & Profile</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                <button
                  type="button"
                  onClick={() => hardReloadApp()}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl p-3 flex items-center justify-between active:scale-[0.98] transition"
                >
                  <div className="flex items-center space-x-2.5">
                    <RefreshCw className="w-4 h-4 text-brand" />
                    <span className="text-xs font-bold">Hard Reload App (Clear Cache)</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Static CMS Pages (About Us, Terms, GDPR, Return Policy, etc.) */}
              {cmsPages.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center space-x-1">
                    <Info className="w-3 h-3" />
                    <span>About & Policies</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {cmsPages.map((p) => (
                      <Link
                        key={p.id}
                        href={`/pages/${p.slug}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-200/70 rounded-xl px-3 py-2 flex items-center space-x-2 text-xs font-semibold text-slate-700 active:scale-95 transition"
                      >
                        <FileText className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                        <span className="truncate">{p.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Company Contact Info from DB */}
              {siteSettings && (
                <div className="pt-2 border-t border-slate-100 bg-slate-50/80 rounded-2xl p-3 space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Company Info & Support
                  </span>
                  {siteSettings.site_phone && (
                    <a
                      href={`tel:${siteSettings.site_phone}`}
                      className="flex items-center space-x-2 text-xs font-semibold text-slate-800 hover:text-brand"
                    >
                      <Phone className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                      <span>{siteSettings.site_phone}</span>
                    </a>
                  )}
                  {siteSettings.site_email && (
                    <a
                      href={`mailto:${siteSettings.site_email}`}
                      className="flex items-center space-x-2 text-xs font-semibold text-slate-800 hover:text-brand"
                    >
                      <Mail className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                      <span className="truncate">{siteSettings.site_email}</span>
                    </a>
                  )}
                  {siteSettings.site_address && (
                    <div className="flex items-center space-x-2 text-[11px] text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                      <span>{siteSettings.site_address}</span>
                    </div>
                  )}
                  {siteSettings.cvr_number && (
                    <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>CVR: {siteSettings.cvr_number}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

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
