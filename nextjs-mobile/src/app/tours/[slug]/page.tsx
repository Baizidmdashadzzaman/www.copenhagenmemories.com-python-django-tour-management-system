'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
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
  Award,
  Globe,
  HelpCircle,
  MessageSquare,
  Send
} from 'lucide-react';
import { Tour } from '@/types';
import { fetchTourDetail, getCachedTourDetail, resolveImageUrl, submitContact } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import BookingBottomSheet from '@/components/modals/BookingBottomSheet';

function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function MobileTourDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);

  // Enquiry form state (matches Enquire Us in tour_detail.html)
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqStatus, setEnqStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [enqSubmitting, setEnqSubmitting] = useState(false);

  const { wishlistIds, toggleWishlist } = useAuth();

  useEffect(() => {
    const cached = getCachedTourDetail(slug);
    if (cached) {
      setTour(cached);
      setLoading(false);
    }

    fetchTourDetail(slug, (fresh) => {
      setTour(fresh);
    })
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

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqSubmitting(true);
    setEnqStatus(null);
    const res = await submitContact({
      name: enqName,
      email: enqEmail,
      phone: enqPhone,
      subject: `Enquiry: ${tour.title}`,
      message: enqMessage
    });
    setEnqSubmitting(false);
    setEnqStatus({ ok: res.success, msg: res.message });
    if (res.success) {
      setEnqName('');
      setEnqEmail('');
      setEnqPhone('');
      setEnqMessage('');
    }
  };

  const price = typeof tour.base_price === 'number' ? tour.base_price : parseFloat(tour.base_price || '0');
  const privatePrice = tour.base_price_private != null
    ? (typeof tour.base_price_private === 'number' ? tour.base_price_private : parseFloat(tour.base_price_private || '0'))
    : null;
  const hasPrivateOption = tour.private_statue === 'yes';
  const currency = tour.currency || 'USD';

  return (
    <div className="relative pb-28 animate-fade-in">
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
            <div className="flex items-center space-x-1.5">
              <span className="text-[11px] font-bold text-brand uppercase tracking-wider">
                {tour.category?.name || 'Copenhagen Tour'}
              </span>
              {tour.is_featured && (
                <span className="bg-sky-100 text-sky-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-0.5">
                  <Award className="w-2.5 h-2.5" />
                  <span>Featured</span>
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1 text-xs font-bold text-slate-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {tour.calculated_average_rating > 0 ? (
                <>
                  <span>{tour.calculated_average_rating.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({tour.calculated_total_reviews})</span>
                </>
              ) : (
                <span className="text-slate-500 font-normal text-[10px]">No reviews yet</span>
              )}
            </div>
          </div>

          <h1 className="text-lg font-black text-slate-900 leading-snug">{tour.title}</h1>

          {/* Quick Info Grid (matches Tour Details sidebar in tour_detail.html) */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="bg-slate-50 p-2 rounded-xl">
              <Clock className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Duration</span>
              <span className="text-xs font-bold text-slate-800">
                {tour.duration_text || (tour.duration_hours ? `${tour.duration_hours} Hours` : '2.5 Hours')}
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <Users className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Participants</span>
              <span className="text-xs font-bold text-slate-800">
                {tour.min_participants || 1} - {tour.max_participants || 15}
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <MapPin className="w-4 h-4 text-brand mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Destination</span>
              <span className="text-xs font-bold text-slate-800 truncate block">
                {tour.city?.name || tour.destination_region?.name || 'Copenhagen'}
              </span>
            </div>
          </div>

          {/* Extra Tour Metadata */}
          {(tour.difficulty_level || tour.languages_offered || (tour.start_date && tour.end_date)) && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              {tour.start_date && tour.end_date && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Available Dates</span>
                  <span className="font-semibold text-slate-800">{tour.start_date} – {tour.end_date}</span>
                </div>
              )}
              {tour.difficulty_level && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Difficulty</span>
                  <span className="font-semibold text-slate-800 capitalize">{tour.difficulty_level}</span>
                </div>
              )}
              {tour.languages_offered && (
                <div className="flex justify-between">
                  <span className="text-slate-400 flex items-center space-x-1"><Globe className="w-3 h-3" /><span>Languages</span></span>
                  <span className="font-semibold text-slate-800">{tour.languages_offered}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Meeting Point Card */}
        {tour.meeting_point && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 flex items-start space-x-3">
            <MapPin className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
            <div className="text-xs flex-1">
              <span className="font-bold text-slate-900 block">Meeting Point</span>
              <span className="text-slate-600 leading-relaxed block mt-0.5">{tour.meeting_point}</span>
              {tour.meeting_point_latitude && tour.meeting_point_longitude && (
                <a
                  href={`https://maps.google.com/?q=${tour.meeting_point_latitude},${tour.meeting_point_longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand font-bold inline-block mt-1"
                >
                  Open in Google Maps →
                </a>
              )}
            </div>
          </div>
        )}

        {/* Overview & Description */}
        <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Description</h2>
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
            {stripHtml(tour.description) || tour.short_description || 'Join our passionate storytelling guides on an unforgettable Copenhagen discovery.'}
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
            <h2 className="text-sm font-bold text-slate-900">Includes & Excludes</h2>
            <div className="space-y-2 text-xs">
              {tour.included_items?.map((inc) => (
                <div key={inc.id} className="flex items-center space-x-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>{inc.item}</span>
                </div>
              ))}
              {tour.excluded_items?.map((exc) => (
                <div key={exc.id} className="flex items-center space-x-2 text-slate-400">
                  <XCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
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
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">
                      {step.step_number ? `${String(step.step_number).padStart(2, '0')}. ` : ''}{step.title}
                    </h4>
                    {step.duration_minutes && (
                      <span className="text-[10px] text-slate-400">{step.duration_minutes} min</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600">{stripHtml(step.description)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Requirements */}
        {tour.requirements && tour.requirements.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Requirements</h2>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {tour.requirements.map((req) => (
                <li key={req.id} className="flex items-start space-x-2">
                  <span className="text-brand font-bold">•</span>
                  <span>{req.requirement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tour FAQs */}
        {tour.faqs && tour.faqs.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-2.5">
            <div className="flex items-center space-x-1.5 text-brand">
              <HelpCircle className="w-4 h-4" />
              <h2 className="text-sm font-bold text-slate-900">Frequently Asked Questions</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {tour.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-2 first:pt-0 last:pb-0">
                    <button
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full flex justify-between items-start text-left text-xs font-bold text-slate-900 space-x-2"
                    >
                      <span>{faq.question}</span>
                      <span className="text-slate-400 font-mono">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{stripHtml(faq.answer)}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Customer Reviews */}
        {tour.reviews && tour.reviews.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Customer Reviews ({tour.calculated_total_reviews})
            </h2>
            <div className="space-y-2.5">
              {tour.reviews.map((rev) => (
                <div key={rev.id} className="bg-slate-50 rounded-2xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{rev.customer_name}</span>
                    <div className="flex items-center space-x-0.5 text-amber-500">
                      <Star className="w-3 h-3 fill-amber-500" />
                      <span className="text-[11px] font-bold text-slate-800">{rev.overall_rating}</span>
                    </div>
                  </div>
                  {rev.title && <p className="text-xs font-semibold text-slate-800">{rev.title}</p>}
                  <p className="text-[11px] text-slate-600">{rev.review}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Why Book With Us */}
        <div className="bg-brand-50 border border-brand-100 rounded-3xl p-4 space-y-2 text-brand-900">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-brand flex-shrink-0" />
            <span className="text-xs font-bold">Why Book With Us</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-brand-800">
            {tour.instant_confirmation && <span>✓ Instant Confirmation</span>}
            {tour.free_cancellation && <span>✓ Free Cancellation ({tour.cancellation_hours || 24}h)</span>}
            {tour.skip_the_line && <span>✓ Skip the Line</span>}
            {tour.live_guide && <span>✓ Live Tour Guide</span>}
            {tour.mobile_ticket && <span>✓ Mobile Ticket</span>}
            <span>✓ 24/7 Support</span>
          </div>
        </div>

        {/* Enquire Us Form (matches tour_detail.html) */}
        <form onSubmit={handleEnquiry} className="bg-white rounded-3xl p-4 shadow-card-soft border border-slate-100 space-y-2.5">
          <div className="flex items-center space-x-1.5 text-slate-900">
            <MessageSquare className="w-4 h-4 text-brand" />
            <h2 className="text-sm font-bold">Enquire Us</h2>
          </div>
          <input
            type="text"
            required
            placeholder="Your Name *"
            value={enqName}
            onChange={(e) => setEnqName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={enqEmail}
            onChange={(e) => setEnqEmail(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Phone (optional)"
            value={enqPhone}
            onChange={(e) => setEnqPhone(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Your Question *"
            value={enqMessage}
            onChange={(e) => setEnqMessage(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          {enqStatus && (
            <p className={`text-[11px] font-semibold ${enqStatus.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
              {enqStatus.msg}
            </p>
          )}
          <button
            type="submit"
            disabled={enqSubmitting}
            className="w-full bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center space-x-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{enqSubmitting ? 'Sending...' : 'Submit Enquiry'}</span>
          </button>
        </form>

        {/* Related Tours */}
        {tour.related_tours && tour.related_tours.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Related Tours</h2>
            <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-none">
              {tour.related_tours.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/tours/${rel.slug_id || rel.id}`}
                  className="w-48 flex-shrink-0 bg-white rounded-2xl p-2.5 border border-slate-100 shadow-card-soft space-y-1.5"
                >
                  <img
                    src={resolveImageUrl(rel.main_image)}
                    alt={rel.title}
                    className="w-full h-24 rounded-xl object-cover"
                  />
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2">{rel.title}</h4>
                  <span className="text-xs font-black text-brand block">
                    {rel.base_price} {rel.currency || 'USD'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Booking Bar */}
      <div className="fixed bottom-[82px] left-0 right-0 z-30 max-w-md mx-auto px-3">
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-2xl px-4 py-2.5 flex items-center justify-between shadow-mobile-tab">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Starts From</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-black text-brand">{price} {currency}</span>
            <span className="text-[10px] text-slate-500">/ Person</span>
          </div>
          {hasPrivateOption && privatePrice !== null && (
            <span className="text-[10px] font-bold text-slate-700 block">
              Private: {privatePrice} {currency} / Person
            </span>
          )}
          {tour.before_discount_price_statue === 'active' && tour.before_discount_price && (
            <span className="text-[10px] text-slate-400 line-through block">
              {currency} {tour.before_discount_price}
            </span>
          )}
        </div>

        <button
          onClick={() => setIsBookingOpen(true)}
          className="bg-brand hover:bg-brand-600 text-white font-bold px-5 py-3 rounded-2xl shadow-brand-glow text-xs active:scale-95 transition flex items-center space-x-2"
        >
          <Zap className="w-4 h-4" />
          <span>Book Your Tour</span>
        </button>
        </div>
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
