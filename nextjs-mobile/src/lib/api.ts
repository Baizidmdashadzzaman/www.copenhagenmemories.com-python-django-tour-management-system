import { HomePageData, Tour, Bike, Souvenir, PickupLocation, BlogPost, SiteConfigResponse, CmsPage } from '@/types';
import {
  MOCK_HOME_DATA,
  MOCK_TOURS,
  MOCK_BIKES,
  MOCK_SOUVENIRS
} from './mock-data';

function getApiBase(): string {
  if (typeof window !== 'undefined') {
    // Use same-origin Next.js rewrite (/api/* -> Django /api/*) so desktop, localhost, and mobile LAN all work without CORS issues
    return '/api';
  }
  const backend = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000';
  return `${backend.replace(/\/$/, '')}/api`;
}

// Helper to normalize Django /media/ image URLs to go through Next.js same-origin /media/:path* proxy
export function resolveImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return 'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=800&auto=format&fit=crop&q=80';
  }
  const trimmed = url.trim();
  const mediaIdx = trimmed.indexOf('/media/');
  if (mediaIdx !== -1) {
    return trimmed.slice(mediaIdx);
  }
  if (trimmed.startsWith('media/')) {
    return `/${trimmed}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  return `/media/${trimmed}`;
}

interface CacheEntry<T> {
  data: T;
  hash: string;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();
const inFlightRequests = new Map<string, Promise<any>>();
const REVALIDATE_COOLDOWN_MS = 10_000; // Skip redundant network calls within 10s tab switches
const CACHE_KEY_PREFIX = 'cph_offline_v2_';

/** Clear all cached API responses (memory + localStorage) without touching auth/cart. */
export function clearApiCache(): void {
  memoryCache.clear();
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_KEY_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

/**
 * Mobile equivalent of Ctrl+Shift+R:
 * Clears API cache, deletes all Service Worker Cache Storage, unregisters SWs, and reloads.
 */
export async function hardReloadApp(): Promise<void> {
  clearApiCache();
  if (typeof window === 'undefined') return;
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // ignore cleanup errors and proceed to reload
  }
  window.location.reload();
}

function fastHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function getCachedEntry<T>(key: string): CacheEntry<T> | null {
  const mem = memoryCache.get(key);
  if (mem) return mem as CacheEntry<T>;
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.data === undefined) return null;
    const entry: CacheEntry<T> = {
      data: parsed.data,
      hash: parsed.hash || fastHash(JSON.stringify(parsed.data)),
      timestamp: parsed.timestamp || 0
    };
    memoryCache.set(key, entry);
    return entry;
  } catch {
    return null;
  }
}

function saveToCache<T>(key: string, data: T, precomputedHash?: string): CacheEntry<T> {
  const hash = precomputedHash || fastHash(JSON.stringify(data));
  const entry: CacheEntry<T> = { data, hash, timestamp: Date.now() };
  memoryCache.set(key, entry);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`${CACHE_KEY_PREFIX}${key}`, JSON.stringify(entry));
    } catch (err) {
      console.warn('[Cache] Storage quota or error:', err);
    }
  }
  return entry;
}

async function fetchWithSmartCache<T>(
  cacheKey: string,
  fetcher: () => Promise<T | null>,
  fallback: T,
  onUpdate?: (fresh: T) => void
): Promise<T> {
  const cached = getCachedEntry<T>(cacheKey);

  const revalidate = async (): Promise<T | null> => {
    const existing = inFlightRequests.get(cacheKey);
    if (existing) return existing;

    const req = (async () => {
      try {
        const fresh = await fetcher();
        if (fresh === null || fresh === undefined) return null;
        const freshHash = fastHash(JSON.stringify(fresh));
        const latest = getCachedEntry<T>(cacheKey);
        if (!latest || latest.hash !== freshHash) {
          saveToCache(cacheKey, fresh, freshHash);
          if (latest && onUpdate) {
            onUpdate(fresh);
          }
        } else {
          // Data unchanged: only refresh timestamp in memory so we avoid redundant fetches
          latest.timestamp = Date.now();
        }
        return fresh;
      } catch {
        return null;
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    })();

    inFlightRequests.set(cacheKey, req);
    return req;
  };

  if (cached) {
    // Return cached immediately; only revalidate in background if cooldown elapsed
    if (Date.now() - cached.timestamp > REVALIDATE_COOLDOWN_MS) {
      void revalidate();
    }
    return cached.data;
  }

  const fresh = await revalidate();
  return fresh !== null ? fresh : fallback;
}

function extractApiError(errData: any, fallback: string): string {
  if (!errData) return fallback;
  if (typeof errData.detail === 'string') return errData.detail;
  if (typeof errData.message === 'string') return errData.message;
  if (typeof errData === 'object') {
    const firstKey = Object.keys(errData)[0];
    if (firstKey) {
      const val = errData[firstKey];
      if (Array.isArray(val) && val.length > 0) return `${firstKey}: ${val[0]}`;
      if (typeof val === 'string') return `${firstKey}: ${val}`;
    }
  }
  return fallback;
}

// 1. Fetch Real Home Page Aggregator (Instant Cache + Change-Only Revalidation)
export function getCachedHomePageData(): HomePageData | null {
  return getCachedEntry<HomePageData>('home_page')?.data || null;
}

export async function fetchHomePageData(onUpdate?: (fresh: HomePageData) => void): Promise<HomePageData> {
  return fetchWithSmartCache<HomePageData>(
    'home_page',
    async () => {
      const res = await fetch(`${getApiBase()}/home/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      return res.ok ? await res.json() : null;
    },
    MOCK_HOME_DATA,
    onUpdate
  );
}

// 2. Fetch Real Tours List (Instant Cache + Change-Only Revalidation)
export function getCachedTours(categorySlug?: string, searchQuery?: string, cityId?: string): Tour[] | null {
  const cacheKey = `tours_${categorySlug || 'all'}_${searchQuery || ''}_${cityId || ''}`;
  return getCachedEntry<Tour[]>(cacheKey)?.data || null;
}

export async function fetchTours(
  categorySlug?: string,
  searchQuery?: string,
  cityId?: string,
  onUpdate?: (fresh: Tour[]) => void
): Promise<Tour[]> {
  const cacheKey = `tours_${categorySlug || 'all'}_${searchQuery || ''}_${cityId || ''}`;

  let fallback = MOCK_TOURS;
  if (categorySlug && categorySlug !== 'all') {
    fallback = fallback.filter((t) => t.category?.slug === categorySlug);
  }
  if (cityId) {
    fallback = fallback.filter((t) => String(t.city?.id) === String(cityId));
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    fallback = fallback.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.short_description && t.short_description.toLowerCase().includes(q))
    );
  }

  return fetchWithSmartCache<Tour[]>(
    cacheKey,
    async () => {
      const query = new URLSearchParams();
      if (categorySlug && categorySlug !== 'all') query.set('category', categorySlug);
      if (searchQuery) query.set('search', searchQuery);
      if (cityId) query.set('city', cityId);

      const res = await fetch(`${getApiBase()}/tours/?${query.toString()}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    fallback,
    onUpdate
  );
}

// 3. Fetch Real Tour Detail by ID or Slug (Instant Cache + Change-Only Revalidation)
export function getCachedTourDetail(tourIdOrSlug: string | number): Tour | null {
  return getCachedEntry<Tour>(`tour_${tourIdOrSlug}`)?.data || null;
}

export async function fetchTourDetail(
  tourIdOrSlug: string | number,
  onUpdate?: (fresh: Tour) => void
): Promise<Tour | null> {
  const cacheKey = `tour_${tourIdOrSlug}`;
  const id = typeof tourIdOrSlug === 'number' ? tourIdOrSlug : parseInt(String(tourIdOrSlug).split('-').pop() || '0');
  const fallback = MOCK_TOURS.find((t) => t.id === id || t.slug === tourIdOrSlug || t.slug_id === tourIdOrSlug) || MOCK_TOURS[0];

  return fetchWithSmartCache<Tour>(
    cacheKey,
    async () => {
      const res = await fetch(`${getApiBase()}/tours/${tourIdOrSlug}/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      return res.ok ? await res.json() : null;
    },
    fallback,
    onUpdate
  );
}

// 4. Validate Coupon
export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ valid: boolean; code?: string; discount_type?: string; discount_value?: number; calculated_discount?: number; message?: string }> {
  try {
    const res = await fetch(`${getApiBase()}/coupons/validate/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await res.json();
    return data;
  } catch {
    return { valid: false, message: 'Unable to validate coupon right now.' };
  }
}

// 5. Submit Tour Booking (matches BookingCreateSerializer)
export async function submitTourBooking(bookingData: {
  tour_id: number;
  tour_type?: 'normal' | 'private';
  tour_date: string;
  tour_time?: string;
  tour_time_slot?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  country?: string;
  special_requirements?: string;
  pickup_location?: string;
  customer_notes?: string;
  coupon_code?: string;
  participants: Array<{
    participant_type: string;
    first_name?: string;
    last_name?: string;
    age?: number | null;
    email?: string;
    phone?: string;
    special_requirements?: string;
  }>;
}): Promise<{ success: boolean; bookingNumber?: string; paymentUrl?: string | null; booking?: any; message: string }> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cph_auth_token') : null;
    const res = await fetch(`${getApiBase()}/bookings/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {})
      },
      body: JSON.stringify(bookingData)
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        success: true,
        bookingNumber: data.booking_number,
        paymentUrl: data.payment_url || null,
        booking: data.booking,
        message: data.message || 'Tour booking confirmed!'
      };
    }

    return {
      success: false,
      message: extractApiError(data, 'Could not complete booking. Please check your details.')
    };
  } catch {
    return {
      success: false,
      message: 'Network error connecting to booking server. Please try again.'
    };
  }
}

// 6. Fetch Real Bikes List (Instant Cache + Change-Only Revalidation)
export function getCachedBikes(): Bike[] | null {
  return getCachedEntry<Bike[]>('bikes_list')?.data || null;
}

export async function fetchBikes(onUpdate?: (fresh: Bike[]) => void): Promise<Bike[]> {
  return fetchWithSmartCache<Bike[]>(
    'bikes_list',
    async () => {
      const res = await fetch(`${getApiBase()}/bikes/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    MOCK_BIKES,
    onUpdate
  );
}

// 7. Fetch Real Bike Detail
export async function fetchBikeDetail(bikeId: string | number): Promise<Bike | null> {
  try {
    const res = await fetch(`${getApiBase()}/bikes/${bikeId}/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return MOCK_BIKES.find((b) => b.id === Number(bikeId)) || MOCK_BIKES[0];
}

// 8. Submit Bike Booking (matches BikeBookingCreateSerializer)
export async function submitBikeBooking(data: {
  bike_id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  other_info?: string;
  start_date: string;
  end_date: string;
  start_time?: string;
  end_time?: string;
  bike_quantity: number;
  addons?: Array<{ addon_id: number; quantity: number }>;
}): Promise<{ success: boolean; bookingNumber?: string; paymentUrl?: string | null; booking?: any; message: string }> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cph_auth_token') : null;
    const res = await fetch(`${getApiBase()}/bikes/book/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {})
      },
      body: JSON.stringify(data)
    });

    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        success: true,
        bookingNumber: json.booking_number,
        paymentUrl: json.payment_url || null,
        booking: json.booking,
        message: json.message || 'Bike reserved!'
      };
    }

    return {
      success: false,
      message: extractApiError(json, 'Could not reserve bike. Please check your details.')
    };
  } catch {
    return {
      success: false,
      message: 'Network error connecting to booking server. Please try again.'
    };
  }
}

// 9. Fetch Real Souvenirs List & Detail & Pickup Locations (Instant Cache + Change-Only Revalidation)
export function getCachedSouvenirs(): Souvenir[] | null {
  return getCachedEntry<Souvenir[]>('souvenirs_list')?.data || null;
}

export async function fetchSouvenirs(onUpdate?: (fresh: Souvenir[]) => void): Promise<Souvenir[]> {
  return fetchWithSmartCache<Souvenir[]>(
    'souvenirs_list',
    async () => {
      const res = await fetch(`${getApiBase()}/souvenirs/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    MOCK_SOUVENIRS,
    onUpdate
  );
}

export async function fetchSouvenirDetail(idOrSlug: string | number): Promise<Souvenir | null> {
  try {
    const res = await fetch(`${getApiBase()}/souvenirs/${idOrSlug}/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return MOCK_SOUVENIRS.find((s) => s.id === Number(idOrSlug) || s.slug_id === String(idOrSlug)) || null;
}

export async function fetchPickupLocations(): Promise<PickupLocation[]> {
  try {
    const res = await fetch(`${getApiBase()}/souvenirs/pickup-locations/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    }
  } catch {}
  return [];
}

// 10. Submit Souvenir Cart Checkout (matches SouvenirOrderCreateSerializer)
export async function submitCartCheckout(data: {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  delivery_method: 'delivery' | 'pickup';
  address?: string;
  city?: string;
  postal_code?: string;
  pickup_location_id?: number | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
  items: Array<{ souvenir_id: number; quantity: number }>;
}): Promise<{ success: boolean; orderNumber?: string; order?: any; message: string }> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cph_auth_token') : null;
    const res = await fetch(`${getApiBase()}/cart/checkout/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {})
      },
      body: JSON.stringify(data)
    });

    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        success: true,
        orderNumber: json.order_number,
        order: json.order,
        message: json.message || 'Order placed successfully!'
      };
    }

    return {
      success: false,
      message: extractApiError(json, 'Could not place order. Please check your details.')
    };
  } catch {
    return {
      success: false,
      message: 'Network error connecting to order server. Please try again.'
    };
  }
}

// 11. Blogs, Contact & Newsletter
export async function fetchBlogs(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${getApiBase()}/blogs/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    }
  } catch {}
  return [];
}

export async function submitContact(data: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch(`${getApiBase()}/contact/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      return { success: true, message: json.message || 'Enquiry sent successfully!' };
    }
    return { success: false, message: extractApiError(json, 'Could not send enquiry.') };
  } catch {
    return { success: false, message: 'Network error sending enquiry.' };
  }
}

export async function subscribeNewsletter(email: string): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch(`${getApiBase()}/newsletter/subscribe/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      return { success: true, message: json.message || 'Subscribed!' };
    }
    return { success: false, message: extractApiError(json, 'Could not subscribe.') };
  } catch {
    return { success: false, message: 'Network error subscribing.' };
  }
}

// 12. AI Chat Assistant
export async function sendAiChatMessage(message: string): Promise<string> {
  try {
    const res = await fetch(`${getApiBase()}/ai-chat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    if (res.ok) {
      const data = await res.json();
      return data.reply || data.response || 'I am your Copenhagen guide! How can I assist with your trip?';
    }
  } catch {
    console.warn('[API] AI Chat offline fallback');
  }

  const lower = message.toLowerCase();
  if (lower.includes('bike') || lower.includes('rent')) {
    return 'Copenhagen has over 380 km of designated cycle lanes! You can rent our City Cruiser or E-Bike directly in the Bikes tab.';
  }
  if (lower.includes('nyhavn') || lower.includes('canal') || lower.includes('boat')) {
    return 'Nyhavn is Copenhagen’s iconic 17th-century canal. We have daily walking tours, boat tours, and bike tours departing from Nyhavn 1!';
  }
  if (lower.includes('food') || lower.includes('smørrebrød') || lower.includes('beer')) {
    return 'Try our Iconic Food by Bike tour to taste traditional smørrebrød, hot dogs, and artisan Danish pastries at Torvehallerne!';
  }
  return 'Hej! Welcome to Copenhagen Memories. I can recommend guided bike and walking tours, canal cruises, and authentic souvenirs. What would you like to explore?';
}

// 13. Site Config (DB Logo, Company Info, Email, Phone, Address, CVR)
export function getCachedSiteConfig(): SiteConfigResponse | null {
  return getCachedEntry<SiteConfigResponse>('site_config')?.data || null;
}

export async function fetchSiteConfig(
  onUpdate?: (fresh: SiteConfigResponse) => void
): Promise<SiteConfigResponse> {
  return fetchWithSmartCache<SiteConfigResponse>(
    'site_config',
    async () => {
      const res = await fetch(`${getApiBase()}/config/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      return res.ok ? await res.json() : null;
    },
    {
      settings: {
        site_name: 'Copenhagen Memories',
        site_email: 'contact@copenhagenmemories.com',
        site_phone: '+4566772790',
        site_address: 'Borgergade 30, 1300 Copenhagen'
      }
    },
    onUpdate
  );
}

// 14. CMS Static Pages (About Us, Terms, GDPR, Return Policy, Careers, etc.)
export function getCachedPages(): CmsPage[] | null {
  return getCachedEntry<CmsPage[]>('cms_pages')?.data || null;
}

export async function fetchPages(onUpdate?: (fresh: CmsPage[]) => void): Promise<CmsPage[]> {
  return fetchWithSmartCache<CmsPage[]>(
    'cms_pages',
    async () => {
      const res = await fetch(`${getApiBase()}/pages/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    [],
    onUpdate
  );
}

export function getCachedPageDetail(slug: string): CmsPage | null {
  return getCachedEntry<CmsPage>(`cms_page_${slug}`)?.data || null;
}

export async function fetchPageDetail(
  slug: string,
  onUpdate?: (fresh: CmsPage) => void
): Promise<CmsPage | null> {
  return fetchWithSmartCache<CmsPage | null>(
    `cms_page_${slug}`,
    async () => {
      const res = await fetch(`${getApiBase()}/pages/${slug}/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      return res.ok ? await res.json() : null;
    },
    null,
    onUpdate
  );
}
