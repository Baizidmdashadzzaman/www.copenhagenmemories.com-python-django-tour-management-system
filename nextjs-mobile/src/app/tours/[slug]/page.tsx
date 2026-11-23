'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Star,
  Clock,
  Users,
  MapPin,
  Heart,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
  Share2,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { Tour } from '@/types';
import { fetchTourDetail, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import BookingBottomSheet from '@/components/modals/BookingBottomSheet';

export default function MobileTourDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { wishlistIds, toggleWishlist } = useAuth();

  useEffect(() => {
    fetchTourDetail(slug)
      .then((data) => {
        setTour(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading || !tour) {
    return (
      <div className="p-4 space-y-4 animate-pulse">
        <div className="h-64 bg-slate-200 rounded-3xl" />
        <div className="h-6 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-1/2 bg-slate-200 rounded" />
        <div className="h-32 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  const isFav = wishlistIds.includes(tour.id);
  const allImages = [
    tour.main_image,
    ...(tour.images?.map((img) => img.image) || [])
  ].filter(Boolean);

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: tour.title,
        text: `Check out ${tour.title} in Copenhagen!`,
        url: window.location.href
      }).catch(() => {});
    }
  };

  const price = typeof tour.base_price === 'number' ? tour.base_price : parseFloat(tour.base_price || '0');

  return (
    <div className="relative pb-24 animate-fade-in">
      {/* Top Floating Navigation Bar */}
      <div className="absolute top-3 left-4 right-4 z-20 flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-800 shadow-md active:scale-95 transition"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleShare}
            className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-800 shadow-md active:scale-95 transition"
            aria-label="Share tour"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleWishlist(tour.id)}
            className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-800 shadow-md active:scale-95 transition"
            aria-label="Save to wishlist"
          >
            <Heart
              className={`w-5 h-5 transition ${
                isFav ? 'text-brand fill-brand' : 'text-slate-600'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Hero Image Slider / Gallery */}
      <div className="relative h-72 w-full bg-slate-900 overflow-hidden">
        <img
          src={resolveImageUrl(allImages[activeImageIndex] || tour.main_image)}
          alt={tour.title}
          className="w-full h-full object-cover transition duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-transparent to-black/35" />

        {/* Thumbnail gallery selector */}
        {allImages.length > 1 && (
          <div className="absolute bottom-4 left-4 right-4 z-10 flex space-x-2 overflow-x-auto scrollbar-none">
            {allImages.slice(0, 6).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`w-11 h-11 rounded-xl overflow-hidden border-2 flex-shrink-0 transition ${
                  i === activeImageIndex ? 'border-brand scale-105 shadow-md' : 'border-white/70 opacity-80'
                }`}
              >
                <img
                  src={resolveImageUrl(img)}
                  alt="Thumb"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="px-4 -mt-3 relative z-10 space-y-4">
        {/* Main Info Card */}
        <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-brand uppercase tracking-wider">
              {tour.category?.name || 'Copenhagen Tour'}
            </span>
            <div className="flex items-center space-x-1 text-xs font-bold text-slate-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{tour.calculated_average_rating > 0 ? tour.calculated_average_rating : 5.0}</span>
              <span className="text-slate-400 font-normal">
                ({tour.calculated_total_reviews > 0 ? tour.calculated_total_reviews : 12})
              </span>
            </div>
          </div>

          <h1 className="text-lg font-black text-slate-900 leading-snug">{tour.title}</h1>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="bg-slate-50 p-2 rounded-xl">
              <Clock className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Duration</span>
              <span className="text-xs font-bold text-slate-800">
                {tour.duration_hours ? `${tour.duration_hours} hrs` : '2.5 hrs'}
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <Users className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Group Size</span>
              <span className="text-xs font-bold text-slate-800">
                {tour.max_participants ? `Max ${tour.max_participants}` : 'Small Group'}
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <MapPin className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Location</span>
              <span className="text-xs font-bold text-slate-800 truncate block">
                {tour.city?.name || 'Copenhagen'}
              </span>
            </div>
          </div>
        </div>

        {/* Meeting Point Card */}
        {tour.meeting_point && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 flex items-start space-x-3">
            <MapPin className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Meeting Point</span>
              <span className="text-slate-600 leading-relaxed block mt-0.5">{tour.meeting_point}</span>
            </div>
          </div>
        )}

        {/* Overview & Description */}
        <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Experience Overview</h2>
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
            {tour.description || tour.short_description || 'Join our passionate storytelling guides on an unforgettable Copenhagen discovery.'}
          </p>
        </div>

        {/* Highlights */}
        {tour.highlights && tour.highlights.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Highlights</h2>
            <ul className="space-y-2">
              {tour.highlights.map((hl) => (
                <li key={hl.id} className="flex items-start space-x-2.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-moss-600 flex-shrink-0 mt-0.5" />
                  <span>{hl.highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* What's Included & Excluded */}
        {((tour.included_items && tour.included_items.length > 0) || (tour.excluded_items && tour.excluded_items.length > 0)) && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">What’s Included</h2>
            <div className="space-y-2 text-xs">
              {tour.included_items?.map((inc) => (
                <div key={inc.id} className="flex items-center space-x-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>{inc.item}</span>
                </div>
              ))}
              {tour.excluded_items?.map((exc) => (
                <div key={exc.id} className="flex items-center space-x-2 text-slate-400">
                  <XCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{exc.item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Itinerary Steps */}
        {tour.itinerary_steps && tour.itinerary_steps.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Itinerary</h2>
            <div className="space-y-3 pl-2 border-l-2 border-brand-200">
              {tour.itinerary_steps.map((step, idx) => (
                <div key={step.id || idx} className="relative pl-3 space-y-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand absolute -left-[19px] top-1" />
                  <h4 className="text-xs font-bold text-slate-900">{step.title}</h4>
                  <p className="text-[11px] text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Satisfaction Guarantee Badge */}
        <div className="bg-brand-50 border border-brand-100 rounded-3xl p-4 flex items-center space-x-3 text-brand-900">
          <ShieldCheck className="w-8 h-8 text-brand flex-shrink-0" />
          <div className="text-xs">
            <p className="font-bold">Official Copenhagen Booking Guarantee</p>
            <p className="text-brand-800 text-[11px]">Free cancellation up to 24h before tour starts.</p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Booking Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-2.5 flex items-center justify-between shadow-mobile-tab">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Price</span>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900">€{price}</span>
            <span className="text-xs text-slate-500">/ person</span>
          </div>
        </div>

        <button
          onClick={() => setIsBookingOpen(true)}
          className="bg-brand hover:bg-brand-600 text-white font-bold px-6 py-3 rounded-2xl shadow-md text-xs active:scale-95 transition flex items-center space-x-2"
        >
          <Zap className="w-4 h-4" />
          <span>Book Experience</span>
        </button>
      </div>

      {/* Instant Booking Bottom Sheet Modal */}
      <BookingBottomSheet
        tour={tour}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
}
