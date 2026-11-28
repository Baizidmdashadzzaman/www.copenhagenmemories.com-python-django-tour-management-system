'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Star,
  Clock,
  MapPin,
  Heart,
  ChevronRight,
  ShieldCheck,
  Zap,
  ShoppingBag,
  HelpCircle,
  Award,
  Users
} from 'lucide-react';
import { HomePageData, Tour } from '@/types';
import { fetchHomePageData, getCachedHomePageData, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { FullHomePageSkeleton } from '@/components/YouTubeSkeleton';
import BookingBottomSheet from '@/components/modals/BookingBottomSheet';
import MobileHeroSlider from '@/components/MobileHeroSlider';
import MobileSearchWidget from '@/components/MobileSearchWidget';
import MobileFeatureSection from '@/components/MobileFeatureSection';

function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function MobileHomePage() {
  const [data, setData] = useState<HomePageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTourForBooking, setSelectedTourForBooking] = useState<Tour | null>(null);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);

  const { wishlistIds, toggleWishlist } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    const cached = getCachedHomePageData();
    if (cached) {
      setData(cached);
      setLoading(false);
    }

    fetchHomePageData((fresh) => {
      setData(fresh);
    })
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  if (loading && !data) {
    return <FullHomePageSkeleton />;
  }

  const home = data!;
  const allTours = home.all_tours || [];
  const filteredTours =
    activeCategorySlug === 'all'
      ? allTours
      : allTours.filter((t) => t.category?.slug === activeCategorySlug);

  return (
    <div className="space-y-6 pb-6 animate-fade-in">
      {/* 1. Mobile Hero Slider (home_slider_lib.html) */}
      <section className="px-4 pt-3">
        <MobileHeroSlider sliders={home.sliders || []} />
      </section>

      {/* 2. Mobile Quick Search Widget (home_search_lib.html) */}
      <section className="px-4">
        <MobileSearchWidget />
      </section>

      {/* 3. Category Pills & Visual Thumbnails */}
      {home.categories && home.categories.length > 0 && (
        <section className="space-y-2">
          <div className="px-4 flex justify-between items-center">
            <h2 className="text-xs font-black uppercase text-slate-400 tracking-wider">
              Browse Categories
            </h2>
            <Link href="/tours" className="text-xs font-bold text-brand flex items-center">
              <span>View All</span>
              <ChevronRight className="w-3 h-3 ml-0.5" />
            </Link>
          </div>

          <div className="flex space-x-2.5 overflow-x-auto px-4 pb-1 scrollbar-none">
            <button
              onClick={() => setActiveCategorySlug('all')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex-shrink-0 transition active:scale-95 flex items-center space-x-1.5 ${
                activeCategorySlug === 'all'
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              <span>All Experiences</span>
            </button>
            {home.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategorySlug(cat.slug)}
                className={`px-3 py-1.5 rounded-2xl text-xs font-bold flex-shrink-0 transition active:scale-95 flex items-center space-x-2 ${
                  activeCategorySlug === cat.slug
                    ? 'bg-brand text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {cat.image && (
                  <img
                    src={resolveImageUrl(cat.image)}
                    alt={cat.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                )}
                <span>{cat.name}</span>
                {cat.tour_count !== undefined && cat.tour_count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeCategorySlug === cat.slug ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {cat.tour_count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. All Available Tours (home_tour_all_lib.html) */}
      <section className="px-4 space-y-3">
        <div className="flex justify-between items-baseline">
          <div>
            <span className="text-[10px] font-black uppercase text-brand tracking-wider block">
              Explore Our Tours
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              All Available Tours
            </h2>
            <p className="text-[11px] text-slate-500">
              {filteredTours.length} curated experiences in Copenhagen
            </p>
          </div>
          <Link href="/tours" className="text-xs font-bold text-brand flex items-center">
            <span>View All</span>
            <ChevronRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {filteredTours.map((tour, idx) => {
            const isFav = wishlistIds.includes(tour.id);
            const price = typeof tour.base_price === 'number' ? tour.base_price : parseFloat(tour.base_price || '0');
            const currency = tour.currency || 'USD';
            const locationText = tour.city
              ? `${tour.city.name}${tour.city.country_name ? `, ${tour.city.country_name}` : ''}`
              : tour.destination_region?.name || tour.meeting_point || 'Copenhagen';

            return (
              <div
                key={tour.id}
                style={{ animationDelay: `${Math.min(idx, 5) * 60}ms` }}
                className="bg-white rounded-3xl p-3 border border-slate-100 shadow-card-soft tour-card-press animate-card-enter flex flex-col space-y-3"
              >
                {/* Tour Image */}
                <Link href={`/tours/${tour.slug_id || tour.id}`} className="relative rounded-2xl overflow-hidden h-44 bg-slate-100 block">
                  <img
                    src={resolveImageUrl(tour.main_image)}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                  {/* Featured / Bestseller Badge */}
                  <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5">
                    {tour.is_featured ? (
                      <span className="bg-sky-500 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 shadow-xs">
                        <Award className="w-3 h-3" />
                        <span>Featured</span>
                      </span>
                    ) : tour.is_bestseller ? (
                      <span className="bg-emerald-500 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 shadow-xs">
                        <Star className="w-3 h-3 fill-white" />
                        <span>Bestseller</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(tour.id);
                    }}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-700 active:scale-90 transition shadow-xs"
                    aria-label="Save to wishlist"
                  >
                    <Heart
                      className={`w-4 h-4 transition ${
                        isFav ? 'text-brand fill-brand' : 'text-slate-600'
                      }`}
                    />
                  </button>

                  {/* Duration & Meeting Point Badges */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center space-x-1.5 text-[10px] text-white font-medium">
                    {(tour.duration_text || tour.duration_hours) && (
                      <span className="bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{tour.duration_text || `${tour.duration_hours} hrs`}</span>
                      </span>
                    )}
                    {tour.meeting_point && (
                      <span className="bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center space-x-1 truncate max-w-[185px]">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{tour.meeting_point}</span>
                      </span>
                    )}
                  </div>
                </Link>

                {/* Rating, Title, Location */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5 text-[11px]">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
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
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 hover:text-brand transition">
                      {tour.title}
                    </h3>
                  </Link>

                  <p className="text-[11px] text-slate-500 flex items-center space-x-1 truncate">
                    <MapPin className="w-3 h-3 text-brand flex-shrink-0" />
                    <span className="truncate">{locationText}</span>
                  </p>
                </div>

                {/* Pricing & Instant Action */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-base font-black text-brand">{price} {currency}</span>
                      <span className="text-[10px] text-slate-400">/ Person</span>
                    </div>
                    {tour.before_discount_price_statue === 'active' && tour.before_discount_price && (
                      <span className="text-[11px] text-slate-400 line-through block">
                        {currency} {tour.before_discount_price}
                      </span>
                    )}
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
                      <span>Book Now</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Meet Our Guides (home_teammembers_lib.html) */}
      {home.team_members && home.team_members.length > 0 && (
        <section className="space-y-3">
          <div className="px-4">
            <span className="text-[10px] font-black uppercase text-brand tracking-wider block">
              Tour Guides
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight flex items-center space-x-1.5">
              <Users className="w-4 h-4 text-brand" />
              <span>Meet Our Guides</span>
            </h2>
          </div>

          <div className="flex space-x-3 overflow-x-auto px-4 pb-2 scrollbar-none">
            {home.team_members.map((member) => (
              <div
                key={member.id}
                className="w-52 flex-shrink-0 bg-white rounded-3xl p-3 border border-slate-100 shadow-card-soft space-y-2.5"
              >
                <div className="h-44 rounded-2xl overflow-hidden bg-slate-100 relative">
                  <img
                    src={resolveImageUrl(member.image)}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-2 bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center space-x-0.5">
                    <span>5</span>
                    <Star className="w-2.5 h-2.5 fill-slate-900" />
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 truncate">{member.name}</h4>
                  {member.full_details && (
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                      {stripHtml(member.full_details)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Bike Rental Promo Card */}
      {home.bikes && home.bikes.length > 0 && (
        <section className="px-4">
          <div className="bg-gradient-to-r from-moss-500 to-moss-600 rounded-3xl p-4 text-white shadow-card-soft flex items-center justify-between">
            <div className="space-y-1.5 pr-2">
              <span className="bg-white/20 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block">
                Authentic Danish Cycling
              </span>
              <h3 className="text-base font-black leading-tight">
                Rent a {home.bikes[0].title}
              </h3>
              <p className="text-xs text-moss-100">
                {home.bikes[0].gear_info || '3 gears'} • From {home.bikes[0].price} USD / 24h
              </p>
              <div className="pt-1">
                <Link
                  href="/bikes"
                  className="inline-flex items-center space-x-1.5 bg-white text-moss-700 text-xs font-black px-3.5 py-1.5 rounded-xl shadow-xs active:scale-95 transition"
                >
                  <span>View Bike Fleet</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                src={resolveImageUrl(home.bikes[0].image)}
                alt={home.bikes[0].title}
                className="w-16 h-16 object-contain"
              />
            </div>
          </div>
        </section>
      )}

      {/* 7. Explore Souvenirs (home_souvenirs_lib.html) */}
      {home.souvenirs && home.souvenirs.length > 0 && (
        <section className="px-4 space-y-3">
          <div className="flex justify-between items-baseline">
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Explore Souvenirs
              </h2>
              <p className="text-[11px] text-slate-500">Authentic keepsakes & royal traditions</p>
            </div>
            <Link href="/souvenirs" className="text-xs font-bold text-brand">
              View All ({home.souvenirs.length})
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {home.souvenirs.slice(0, 4).map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-card-soft flex flex-col justify-between"
              >
                <div>
                  <Link href="/souvenirs" className="h-28 rounded-xl overflow-hidden bg-slate-100 mb-2 relative block">
                    <img
                      src={resolveImageUrl(s.image)}
                      alt={s.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {s.before_discount_price_statue === 'active' && s.before_discount_price && (
                      <span className="absolute top-1.5 left-1.5 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">
                        {s.before_discount_price_text || 'SALE'}
                      </span>
                    )}
                  </Link>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{s.title}</h4>
                  <span className={`text-[9px] font-bold ${s.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {s.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 mt-2">
                  <div>
                    <span className="text-xs font-black text-brand">USD {s.price}</span>
                    {s.before_discount_price_statue === 'active' && s.before_discount_price && (
                      <span className="text-[9px] text-slate-400 line-through block">USD {s.before_discount_price}</span>
                    )}
                  </div>
                  <button
                    disabled={s.stock <= 0}
                    onClick={() =>
                      addItem({
                        productId: s.id,
                        type: 'souvenir',
                        title: s.title,
                        price: typeof s.price === 'number' ? s.price : parseFloat(s.price || '0'),
                        image: resolveImageUrl(s.image),
                        quantity: 1
                      })
                    }
                    className="bg-slate-900 disabled:opacity-40 text-white text-[11px] font-bold p-1.5 rounded-lg active:scale-90 transition flex items-center space-x-1"
                    aria-label="Add to cart"
                  >
                    <ShoppingBag className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Discover Amazing Cities (home_city_lib.html) */}
      {home.cities && home.cities.length > 0 && (
        <section className="space-y-3">
          <div className="px-4 flex justify-between items-baseline">
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Discover Amazing Cities
              </h2>
              <p className="text-[11px] text-slate-500">Explore tours in popular cities</p>
            </div>
            <Link href="/tours" className="text-xs font-bold text-brand">
              View All
            </Link>
          </div>

          <div className="flex space-x-3 overflow-x-auto px-4 pb-2 scrollbar-none">
            {home.cities.map((city) => (
              <Link
                key={city.id}
                href={`/tours?city=${city.id}`}
                className="w-44 h-48 flex-shrink-0 rounded-3xl overflow-hidden relative shadow-card-soft block"
              >
                <img
                  src={resolveImageUrl(city.image)}
                  alt={city.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="text-sm font-black truncate">{city.name}</h4>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-[11px] text-white/90">{city.tour_count || 0} Tours</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 9. Curated Feature Sections (home_featuresection_lib.html) */}
      {home.feature_sections && home.feature_sections.length > 0 && (
        <MobileFeatureSection
          sections={home.feature_sections}
          onBookTour={(tour) => setSelectedTourForBooking(tour)}
        />
      )}

      {/* 10. Guest Reviews (home_review_lib.html) */}
      {home.customer_reviews && home.customer_reviews.length > 0 && (
        <section className="px-4 space-y-3">
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] font-black uppercase text-brand tracking-wider block">
                Guest Reviews
              </span>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                What Our Guests Say
              </h2>
            </div>
          </div>

          <div className="space-y-2.5">
            {home.customer_reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-3 border border-slate-100 shadow-card-soft space-y-2"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-1 text-amber-500">
                    {[...Array(Math.min(5, Math.max(1, rev.rating || 5)))].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-500" />
                    ))}
                    <span className="text-[11px] font-bold text-slate-700 ml-1">{rev.rating}</span>
                  </div>

                  {rev.provider && (
                    <span className="bg-brand-50 text-brand text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                      {rev.providerimage && (
                        <img
                          src={resolveImageUrl(rev.providerimage)}
                          alt={rev.provider}
                          className="w-3.5 h-3.5 object-contain rounded-full"
                        />
                      )}
                      <span>{rev.provider}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 italic leading-relaxed">
                  &ldquo;{rev.review}&rdquo;
                </p>

                <div className="border-t border-slate-100 pt-2 flex items-center space-x-2">
                  {rev.image ? (
                    <img
                      src={resolveImageUrl(rev.image)}
                      alt={rev.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-brand-50 text-brand flex items-center justify-center font-bold text-xs">
                      {rev.name?.[0] || 'G'}
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-bold text-slate-900 block leading-none">{rev.name}</span>
                    {rev.address && (
                      <span className="text-[10px] text-slate-400">{rev.address}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 11. FAQs Accordion (home_faq_lib.html) */}
      {home.faqs && home.faqs.length > 0 && (
        <section className="px-4 space-y-3">
          <div className="flex items-center space-x-1.5 text-brand">
            <HelpCircle className="w-4 h-4" />
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-3 border border-slate-100 shadow-card-soft divide-y divide-slate-100">
            {home.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-2.5 first:pt-1 last:pb-1">
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex justify-between items-start text-left text-xs font-bold text-slate-900 space-x-2"
                  >
                    <span>{faq.qus_en}</span>
                    <span className="text-slate-400 font-mono text-sm leading-none">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed animate-fade-in">
                      {stripHtml(faq.ans_en)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 12. Featured Blog Articles (home_blog_lib.html) */}
      {home.featured_blogs && home.featured_blogs.length > 0 && (
        <section className="px-4 space-y-3">
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] font-black uppercase text-brand tracking-wider block">
                Latest Articles
              </span>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Stay Updated on the Stories
              </h2>
            </div>
          </div>

          <div className="space-y-2.5">
            {home.featured_blogs.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-3 border border-slate-100 shadow-card-soft flex items-center space-x-3"
              >
                <img
                  src={resolveImageUrl(b.featured_image)}
                  alt={b.title}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-brand font-bold uppercase tracking-wider block">
                    Article
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                    {b.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{b.author_name || 'Copenhagen Memories'}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 13. Guarantees Badge Footer */}
      <section className="px-4 pt-2">
        <div className="bg-slate-100 rounded-2xl p-3.5 flex items-center justify-around text-center text-[10px] font-bold text-slate-600">
          <div className="flex flex-col items-center space-y-1">
            <ShieldCheck className="w-4 h-4 text-brand" />
            <span>Official Booking</span>
          </div>
          <div className="w-px h-6 bg-slate-300" />
          <div className="flex flex-col items-center space-y-1">
            <Clock className="w-4 h-4 text-brand" />
            <span>Free Cancel (24h)</span>
          </div>
          <div className="w-px h-6 bg-slate-300" />
          <div className="flex flex-col items-center space-y-1">
            <Zap className="w-4 h-4 text-brand" />
            <span>Instant Mobile Pass</span>
          </div>
        </div>
      </section>

      {/* Modal: Instant Tour Booking Bottom Sheet */}
      <BookingBottomSheet
        tour={selectedTourForBooking}
        isOpen={!!selectedTourForBooking}
        onClose={() => setSelectedTourForBooking(null)}
      />
    </div>
  );
}
