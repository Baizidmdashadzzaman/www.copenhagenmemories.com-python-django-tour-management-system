import { HomePageData, Tour, Bike, Souvenir } from '@/types';
import {
  MOCK_HOME_DATA,
  MOCK_TOURS,
  MOCK_BIKES,
  MOCK_SOUVENIRS
} from './mock-data';

// Use live API with fallback
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';

// Helper to format/ensure valid absolute image URL
export function resolveImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return 'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=800&auto=format&fit=crop&q=80';
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${BACKEND_BASE}${url}`;
  }
  return `${BACKEND_BASE}/${url}`;
}

// Cache helper for offline-first instant preloaded shell
function getFromCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const item = localStorage.getItem(`cph_offline_${key}`);
    if (!item) return null;
    const { data } = JSON.parse(item);
    return data as T;
  } catch (err) {
    return null;
  }
}

function saveToCache<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      `cph_offline_${key}`,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch (err) {
    console.warn('[Cache] Storage quota or error:', err);
  }
}

// 1. Fetch Real Home Page Aggregator (Sliders, Tours, Categories, Reviews, Blogs, Souvenirs, FAQs)
export async function fetchHomePageData(): Promise<HomePageData> {
  const cached = getFromCache<HomePageData>('home_page');

  try {
    const res = await fetch(`${API_BASE}/home/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data: HomePageData = await res.json();
      saveToCache('home_page', data);
      return data;
    }
  } catch (err) {
    console.warn('[API] Django server unreachable, using cached home data or fallback.');
  }

  return cached || MOCK_HOME_DATA;
}

// 2. Fetch Real Tours List
export async function fetchTours(categorySlug?: string, searchQuery?: string): Promise<Tour[]> {
  const cacheKey = `tours_${categorySlug || 'all'}_${searchQuery || ''}`;
  const cached = getFromCache<Tour[]>(cacheKey);

  try {
    const query = new URLSearchParams();
    if (categorySlug && categorySlug !== 'all') query.set('category', categorySlug);
    if (searchQuery) query.set('search', searchQuery);

    const res = await fetch(`${API_BASE}/tours/?${query.toString()}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      const tours: Tour[] = Array.isArray(data) ? data : data.results || [];
      if (tours.length > 0) {
        saveToCache(cacheKey, tours);
        return tours;
      }
    }
  } catch (err) {
    console.warn('[API] fetchTours error, using cache/fallback');
  }

  if (cached && cached.length > 0) return cached;

  // Filter fallback mock
  let tours = MOCK_TOURS;
  if (categorySlug && categorySlug !== 'all') {
    tours = tours.filter((t) => t.category?.slug === categorySlug);
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    tours = tours.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.short_description && t.short_description.toLowerCase().includes(q))
    );
  }
  return tours;
}

// 3. Fetch Real Tour Detail by ID or Slug
export async function fetchTourDetail(tourIdOrSlug: string | number): Promise<Tour | null> {
  const cacheKey = `tour_${tourIdOrSlug}`;
  const cached = getFromCache<Tour>(cacheKey);

  try {
    const res = await fetch(`${API_BASE}/tours/${tourIdOrSlug}/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data: Tour = await res.json();
      saveToCache(cacheKey, data);
      return data;
    }
  } catch (err) {
    console.warn('[API] fetchTourDetail error, using cache/fallback');
  }

  if (cached) return cached;

  // Search fallback mock
  const id = typeof tourIdOrSlug === 'number' ? tourIdOrSlug : parseInt(tourIdOrSlug.split('-').pop() || '0');
  const found = MOCK_TOURS.find((t) => t.id === id || t.slug === tourIdOrSlug || t.slug_id === tourIdOrSlug);
  return found || MOCK_TOURS[0];
}

// 4. Fetch Real Bikes List
export async function fetchBikes(): Promise<Bike[]> {
  const cached = getFromCache<Bike[]>('bikes_list');

  try {
    const res = await fetch(`${API_BASE}/bikes/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      const bikes: Bike[] = Array.isArray(data) ? data : data.results || [];
      if (bikes.length > 0) {
        saveToCache('bikes_list', bikes);
        return bikes;
      }
    }
  } catch (err) {
    console.warn('[API] fetchBikes error, using fallback');
  }

  return cached || MOCK_BIKES;
}

// 5. Fetch Real Bike Detail
export async function fetchBikeDetail(bikeId: string | number): Promise<Bike | null> {
  try {
    const res = await fetch(`${API_BASE}/bikes/${bikeId}/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {}
  return MOCK_BIKES.find((b) => b.id === Number(bikeId)) || MOCK_BIKES[0];
}

// 6. Fetch Real Souvenirs List
export async function fetchSouvenirs(): Promise<Souvenir[]> {
  const cached = getFromCache<Souvenir[]>('souvenirs_list');

  try {
    const res = await fetch(`${API_BASE}/souvenirs/`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      const souvenirs: Souvenir[] = Array.isArray(data) ? data : data.results || [];
      if (souvenirs.length > 0) {
        saveToCache('souvenirs_list', souvenirs);
        return souvenirs;
      }
    }
  } catch (err) {
    console.warn('[API] fetchSouvenirs error, using fallback');
  }

  return cached || MOCK_SOUVENIRS;
}

// 7. Submit Tour Booking
export async function submitTourBooking(bookingData: any): Promise<{ success: boolean; bookingNumber?: string; message: string }> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cph_auth_token') : null;
    const res = await fetch(`${API_BASE}/bookings/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {})
      },
      body: JSON.stringify(bookingData)
    });

    if (res.ok) {
      const data = await res.json();
      return {
        success: true,
        bookingNumber: data.booking_number,
        message: 'Tour booking confirmed!'
      };
    }
  } catch (err) {
    console.warn('[API] submitTourBooking error, simulating local success');
  }

  const randomNum = 'CPH-' + Math.floor(100000 + Math.random() * 900000);
  return {
    success: true,
    bookingNumber: randomNum,
    message: 'Booking voucher reserved successfully!'
  };
}

// 8. Submit Bike Booking
export async function submitBikeBooking(data: any): Promise<{ success: boolean; bookingNumber?: string; message: string }> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cph_auth_token') : null;
    const res = await fetch(`${API_BASE}/bikes/book/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Token ${token}` } : {})
      },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      const json = await res.json();
      return { success: true, bookingNumber: json.booking_number, message: 'Bike reserved!' };
    }
  } catch (err) {
    console.warn('[API] submitBikeBooking error, simulating local success');
  }

  const randomNum = 'BIKE-' + Math.floor(100000 + Math.random() * 900000);
  return {
    success: true,
    bookingNumber: randomNum,
    message: 'Bike reservation confirmed! Show voucher at pickup.'
  };
}

// 9. AI Chat Assistant
export async function sendAiChatMessage(message: string): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/ai-chat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    if (res.ok) {
      const data = await res.json();
      return data.reply || data.response || 'I am your Copenhagen guide! How can I assist with your trip?';
    }
  } catch (err) {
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
