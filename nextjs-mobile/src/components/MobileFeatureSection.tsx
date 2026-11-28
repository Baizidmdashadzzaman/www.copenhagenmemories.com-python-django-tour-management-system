'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Clock, Zap, ChevronRight, Heart, MapPin, Award } from 'lucide-react';
import { FeatureSection, Tour } from '@/types';
import { resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface MobileFeatureSectionProps {
  sections: FeatureSection[];
  onBookTour: (tour: Tour) => void;
}

export default function MobileFeatureSection({ sections, onBookTour }: MobileFeatureSectionProps) {
  const { wishlistIds, toggleWishlist } = useAuth();

  if (!sections || sections.length === 0) return null;

  return (
    <div className="space-y-6">
      {sections.map((sec) => {
        const tours = sec.tours || [];
        if (tours.length === 0) return null;

        return (
          <section key={sec.id} className="space-y-3">
            <div className="px-4 flex justify-between items-baseline">
              <div>
                <span className="text-[10px] font-black uppercase text-brand tracking-wider block">
                  {sec.short_description || 'Curated Selection'}
                </span>
                <h2 className="text-base font-black text-slate-900 tracking-tight">
                  {sec.title}
                </h2>
                {sec.description && (
                  <p className="text-[11px] text-slate-500">{sec.description}</p>
                )}
              </div>
              <Link href="/tours" className="text-xs font-bold text-brand flex items-center flex-shrink-0">
                <span>View All</span>
                <ChevronRight className="w-3 h-3 ml-0.5" />
              </Link>
            </div>

            {/* Horizontal Swipeable Tours Scroll */}
            <div className="flex space-x-3 overflow-x-auto px-4 pb-2 scrollbar-none">
              {tours.map((tour) => {
                const isFav = wishlistIds.includes(tour.id);
                const tourPrice = typeof tour.base_price === 'number' ? tour.base_price : parseFloat(tour.base_price || '0');
                const currency = tour.currency || 'USD';
                const locationText = tour.city
                  ? `${tour.city.name}${tour.city.country_name ? `, ${tour.city.country_name}` : ''}`
                  : tour.destination_region?.name || tour.meeting_point || 'Copenhagen';

                return (
                  <div
                    key={tour.id}
                    className="w-64 flex-shrink-0 bg-white rounded-3xl p-3 border border-slate-100 shadow-card-soft flex flex-col justify-between space-y-2.5 transition active:scale-[0.99]"
                  >
                    {/* Thumbnail */}
                    <Link href={`/tours/${tour.slug_id || tour.id}`} className="relative rounded-2xl overflow-hidden h-36 bg-slate-100 block">
                      <img
                        src={resolveImageUrl(tour.main_image)}
                        alt={tour.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                      {/* Featured / Bestseller or Rating */}
                      <div className="absolute top-2 left-2 flex items-center space-x-1">
                        {tour.is_featured ? (
                          <span className="bg-sky-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center space-x-0.5 shadow-xs">
                            <Award className="w-2.5 h-2.5" />
                            <span>Featured</span>
                          </span>
                        ) : tour.is_bestseller ? (
                          <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center space-x-0.5 shadow-xs">
                            <Star className="w-2.5 h-2.5 fill-white" />
                            <span>Bestseller</span>
                          </span>
                        ) : null}
                      </div>

                      {/* Wishlist */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(tour.id);
                        }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-700 active:scale-90 transition shadow-xs"
                        aria-label="Wishlist"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition ${
                            isFav ? 'text-brand fill-brand' : 'text-slate-600'
                          }`}
                        />
                      </button>

                      {/* Duration Tag */}
                      {(tour.duration_text || tour.duration_hours) && (
                        <div className="absolute bottom-2 left-2 bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] text-white flex items-center space-x-1 font-medium">
                          <Clock className="w-3 h-3" />
                          <span>{tour.duration_text || `${tour.duration_hours} hrs`}</span>
                        </div>
                      )}
                    </Link>

                    {/* Rating, Title & Location */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1 text-[10px]">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {tour.calculated_average_rating > 0 ? (
                          <>
                            <span className="font-bold text-slate-900">{tour.calculated_average_rating.toFixed(1)}</span>
                            <span className="text-slate-400">({tour.calculated_total_reviews} Reviews)</span>
                          </>
                        ) : (
                          <span className="text-slate-400">No reviews yet</span>
                        )}
                      </div>

                      <Link href={`/tours/${tour.slug_id || tour.id}`}>
                        <h3 className="text-xs font-bold text-slate-900 line-clamp-2 hover:text-brand leading-snug">
                          {tour.title}
                        </h3>
                      </Link>

                      <p className="text-[10px] text-slate-500 flex items-center space-x-1 truncate">
                        <MapPin className="w-3 h-3 text-brand flex-shrink-0" />
                        <span className="truncate">{locationText}</span>
                      </p>
                    </div>

                    {/* Price & Action */}
                    <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline space-x-1">
                          <span className="text-sm font-black text-brand">{tourPrice} {currency}</span>
                          <span className="text-[9px] text-slate-400">/ Person</span>
                        </div>
                        {tour.before_discount_price_statue === 'active' && tour.before_discount_price && (
                          <span className="text-[10px] text-slate-400 line-through block">
                            {tour.before_discount_price} {currency}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => onBookTour(tour)}
                        className="bg-brand hover:bg-brand-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Book</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
