'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Star,
  Clock,
  MapPin,
  Heart,
  SlidersHorizontal,
  Zap,
  CheckCircle2,
  X
} from 'lucide-react';
import { Tour, Category } from '@/types';
import { fetchTours, fetchHomePageData, getCachedTours, getCachedHomePageData, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import BookingBottomSheet from '@/components/modals/BookingBottomSheet';
import { TourCardSkeleton } from '@/components/YouTubeSkeleton';

function ToursContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialCity = searchParams.get('city') || '';

  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [cityFilter, setCityFilter] = useState(initialCity);
  const [selectedTourForBooking, setSelectedTourForBooking] = useState<Tour | null>(null);

  const { wishlistIds, toggleWishlist } = useAuth();

  useEffect(() => {
    const cachedHome = getCachedHomePageData();
    if (cachedHome?.categories) {
      setCategories(cachedHome.categories);
    }
    fetchHomePageData((fresh) => {
      if (fresh.categories) setCategories(fresh.categories);
    }).then((res) => {
      if (res?.categories) setCategories(res.categories);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const cached = getCachedTours(selectedCategory, searchQuery, cityFilter);
    if (cached) {
      setTours(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetchTours(selectedCategory, searchQuery, cityFilter, (fresh) => {
      setTours(fresh);
    })
      .then((res) => {
        setTours(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedCategory, searchQuery, cityFilter]);

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 animate-fade-in">
      {/* Title & Header */}
      <div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Copenhagen Tours</h1>
        <p className="text-xs text-slate-500">
          Guided walks, canal boat tours, royal palaces & bike experiences
        </p>
      </div>

      {/* Active Search Filter Badge */}
      {searchQuery && (
        <div className="flex items-center space-x-2 bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-xl text-xs text-brand w-fit">
          <span>Search: &ldquo;{searchQuery}&rdquo;</span>
          <button onClick={() => setSearchQuery('')} className="p-0.5 hover:text-brand-900">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Category Pills Bar */}
      <div className="flex space-x-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex-shrink-0 transition active:scale-95 ${
            selectedCategory === 'all'
              ? 'bg-brand text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          All Tours ({tours.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex-shrink-0 transition active:scale-95 flex items-center space-x-1.5 ${
              selectedCategory === cat.slug
                ? 'bg-brand text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            {cat.image && (
              <img
                src={resolveImageUrl(cat.image)}
                alt={cat.name}
                className="w-4 h-4 rounded-full object-cover"
              />
            )}
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Tour Cards List or Shimmer Skeletons */}
      {loading ? (
        <div className="space-y-3">
          <TourCardSkeleton />
          <TourCardSkeleton />
          <TourCardSkeleton />
        </div>
      ) : tours.length === 0 ? (
        <div className="py-16 text-center space-y-2 bg-white rounded-3xl p-6 border border-slate-100">
          <SlidersHorizontal className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No tours found</h3>
          <p className="text-xs text-slate-500">Try switching category or clearing the search</p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="text-xs font-bold text-brand mt-2"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {tours.map((tour) => {
            const isFav = wishlistIds.includes(tour.id);
            const price = typeof tour.base_price === 'number' ? tour.base_price : parseFloat(tour.base_price || '0');

            return (
              <div
                key={tour.id}
                className="bg-white rounded-3xl p-3 border border-slate-100 shadow-card-soft space-y-3 transition duration-150 active:scale-[0.99]"
              >
                {/* Image */}
                <div className="relative rounded-2xl overflow-hidden h-44 bg-slate-100">
                  <img
                    src={resolveImageUrl(tour.main_image)}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                  {/* Rating */}
                  <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-slate-900 px-2 py-0.5 rounded-full text-[11px] font-bold flex items-center space-x-1 shadow-xs">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{tour.calculated_average_rating > 0 ? tour.calculated_average_rating : 5.0}</span>
                    <span className="text-slate-400 font-normal">
                      ({tour.calculated_total_reviews > 0 ? tour.calculated_total_reviews : 12})
                    </span>
                  </div>

                  {/* Wishlist */}
                  <button
                    onClick={() => toggleWishlist(tour.id)}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-700 active:scale-90 transition shadow-xs"
                    aria-label="Wishlist"
                  >
                    <Heart
                      className={`w-4 h-4 transition ${
                        isFav ? 'text-brand fill-brand' : 'text-slate-600'
                      }`}
                    />
                  </button>

                  {/* Badges on image */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center space-x-1.5 text-[10px] text-white font-medium">
                    {tour.duration_hours && (
                      <span className="bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{tour.duration_hours} hrs</span>
                      </span>
                    )}
                    {tour.meeting_point && (
                      <span className="bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center space-x-1 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{tour.meeting_point}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Tour Info */}
                <div className="space-y-1">
                  <Link href={`/tours/${tour.slug_id || tour.id}`}>
                    <h2 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 hover:text-brand transition">
                      {tour.title}
                    </h2>
                  </Link>
                  {tour.short_description && (
                    <p className="text-xs text-slate-500 line-clamp-2">{tour.short_description}</p>
                  )}
                </div>

                {/* Free perks pills */}
                <div className="flex items-center space-x-2 text-[10px] text-slate-500 pt-0.5">
                  <span className="flex items-center space-x-0.5 text-emerald-600 font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Free cancel</span>
                  </span>
                  <span>•</span>
                  <span>Mobile voucher</span>
                  <span>•</span>
                  <span>Local guide</span>
                </div>

                {/* Pricing & Fast Action */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">From</span>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-lg font-black text-slate-900">€{price}</span>
                      {tour.before_discount_price && (
                        <span className="text-xs text-slate-400 line-through">
                          €{tour.before_discount_price}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/tours/${tour.slug_id || tour.id}`}
                      className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl"
                    >
                      Details
                    </Link>
                    <button
                      onClick={() => setSelectedTourForBooking(tour)}
                      className="bg-brand hover:bg-brand-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Book</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Sheet Modal */}
      <BookingBottomSheet
        tour={selectedTourForBooking}
        isOpen={!!selectedTourForBooking}
        onClose={() => setSelectedTourForBooking(null)}
      />
    </div>
  );
}

export default function MobileToursPage() {
  return (
    <Suspense fallback={<div className="p-4 space-y-3"><TourCardSkeleton /><TourCardSkeleton /></div>}>
      <ToursContent />
    </Suspense>
  );
}
