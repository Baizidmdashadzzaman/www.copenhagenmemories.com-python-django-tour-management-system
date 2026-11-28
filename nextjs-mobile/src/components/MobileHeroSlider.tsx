'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, ChevronLeft, Sparkles, MapPin, Bike } from 'lucide-react';
import { Slider } from '@/types';
import { resolveImageUrl } from '@/lib/api';

interface MobileHeroSliderProps {
  sliders: Slider[];
}

export default function MobileHeroSlider({ sliders }: MobileHeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeSliders = sliders.length > 0 ? sliders : [
    {
      id: 1,
      image: 'http://127.0.0.1:8000/media/sliders/359436fc-5d6e-4c49-a14c-33775419e09e.jpg',
      title: 'Experience Copenhagen Like a Local',
      subtitle: 'Guided tours, bike rentals & authentic hygge',
      button_text: 'Explore Tours',
      link_url: '/tours'
    }
  ];

  // Auto-play timer
  useEffect(() => {
    if (isPaused || activeSliders.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSliders.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, activeSliders.length]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + activeSliders.length) % activeSliders.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % activeSliders.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) {
      // Swiped left -> next
      setCurrentIndex((prev) => (prev + 1) % activeSliders.length);
    } else if (diff < -45) {
      // Swiped right -> prev
      setCurrentIndex((prev) => (prev - 1 + activeSliders.length) % activeSliders.length);
    }
    touchStartX.current = null;
  };

  const currentSlider = activeSliders[currentIndex];
  const defaultTitles = [
    { title: 'Discover Nyhavn & Beyond', subtitle: 'Guided walking & bike tours with passionate locals' },
    { title: 'Cycle the World’s Bike Capital', subtitle: 'Step-through cruisers & Bosch e-bikes delivered to you' },
    { title: 'Scenic Canal & Harbor Cruises', subtitle: 'Experience royal palaces and Little Mermaid from water' },
    { title: 'Authentic Danish Hygge Food', subtitle: 'Taste smørrebrød, warm cinnamon rolls & craft beers' }
  ];
  const fallbackMeta = defaultTitles[currentIndex % defaultTitles.length];

  const slideTitle = currentSlider.title || fallbackMeta.title;
  const slideSubtitle = currentSlider.subtitle || fallbackMeta.subtitle;
  const slideButton = currentSlider.button_text || 'Explore Tours';
  const slideLink = currentSlider.link_url || '/tours';

  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-card-soft bg-slate-900 h-52 sm:h-56 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Images with smooth cross-fade */}
      {activeSliders.map((s, idx) => (
        <div
          key={s.id || idx}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={resolveImageUrl(s.image)}
            alt={s.title || 'Copenhagen Experience'}
            className={`w-full h-full object-cover ${idx === currentIndex ? 'animate-ken-burns' : ''}`}
          />
        </div>
      ))}

      {/* Dark Mobile Gradient Layer */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />

      {/* Numerical Counter Badge (e.g. 01 / 04) */}
      <div className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/90 border border-white/10 tracking-widest">
        0{currentIndex + 1} / 0{activeSliders.length}
      </div>

      {/* Subtle Slide Navigation Buttons */}
      {activeSliders.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-xs text-white/80 hover:text-white flex items-center justify-center transition active:scale-90"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-xs text-white/80 hover:text-white flex items-center justify-center transition active:scale-90"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Slide Content Overlay */}
      <div className="absolute inset-0 z-20 flex flex-col justify-end p-4 text-white space-y-1.5">
        <span className="inline-flex items-center space-x-1 bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider w-fit shadow-xs">
          <Sparkles className="w-2.5 h-2.5" />
          <span>Official Copenhagen Experiences</span>
        </span>

        <h2 className="text-lg sm:text-xl font-black leading-tight text-white drop-shadow-sm line-clamp-1">
          {slideTitle}
        </h2>

        <p className="text-xs text-slate-200 line-clamp-1 drop-shadow-xs">
          {slideSubtitle}
        </p>

        {/* Action Button & Indicator Dots */}
        <div className="pt-1 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Link
              href={slideLink}
              className="bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1"
            >
              <span>{slideButton}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/bikes"
              className="bg-brand hover:bg-brand-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1"
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Rent Bike</span>
            </Link>
          </div>

          {/* Indicator Dots */}
          <div className="flex items-center space-x-1.5 pr-1">
            {activeSliders.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === currentIndex ? 'w-5 bg-brand' : 'w-1.5 bg-white/50'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
