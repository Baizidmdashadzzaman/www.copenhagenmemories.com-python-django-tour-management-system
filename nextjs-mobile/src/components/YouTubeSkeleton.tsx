import React from 'react';

// YouTube-like instant shimmer skeleton component for preloaded layouts
export function ShimmerBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden bg-slate-200/80 rounded-xl before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent ${className}`}
    />
  );
}

export function CategoryPillSkeleton() {
  return (
    <div className="flex space-x-2.5 overflow-x-hidden px-4 py-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <ShimmerBlock key={i} className="h-9 w-24 flex-shrink-0 rounded-full" />
      ))}
    </div>
  );
}

export function HeroBannerSkeleton() {
  return (
    <div className="px-4 py-2">
      <ShimmerBlock className="h-44 w-full rounded-2xl" />
    </div>
  );
}

export function TourCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm space-y-3">
      <ShimmerBlock className="h-40 w-full rounded-xl" />
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <ShimmerBlock className="h-4 w-28 rounded" />
          <ShimmerBlock className="h-4 w-12 rounded" />
        </div>
        <ShimmerBlock className="h-5 w-4/5 rounded" />
        <div className="flex space-x-2 pt-1">
          <ShimmerBlock className="h-4 w-20 rounded" />
          <ShimmerBlock className="h-4 w-24 rounded" />
        </div>
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-slate-100">
        <ShimmerBlock className="h-6 w-16 rounded" />
        <ShimmerBlock className="h-8 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function BikeCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm space-y-3">
      <ShimmerBlock className="h-36 w-full rounded-xl" />
      <div className="space-y-2">
        <ShimmerBlock className="h-5 w-3/4 rounded" />
        <ShimmerBlock className="h-4 w-1/2 rounded" />
      </div>
      <div className="flex justify-between items-center pt-2">
        <ShimmerBlock className="h-5 w-20 rounded" />
        <ShimmerBlock className="h-8 w-20 rounded-xl" />
      </div>
    </div>
  );
}

export function GridProductSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-sm space-y-2">
          <ShimmerBlock className="h-32 w-full rounded-xl" />
          <ShimmerBlock className="h-4 w-3/4 rounded" />
          <div className="flex justify-between items-center pt-1">
            <ShimmerBlock className="h-4 w-12 rounded" />
            <ShimmerBlock className="h-6 w-14 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Full page skeleton representing instant YouTube-style App Shell loading
export function FullHomePageSkeleton() {
  return (
    <div className="space-y-4 pb-20 animate-fade-in">
      <HeroBannerSkeleton />
      <CategoryPillSkeleton />
      <div className="px-4 space-y-2">
        <div className="flex justify-between items-center">
          <ShimmerBlock className="h-6 w-36 rounded" />
          <ShimmerBlock className="h-4 w-16 rounded" />
        </div>
        <div className="space-y-3 pt-1">
          <TourCardSkeleton />
          <TourCardSkeleton />
        </div>
      </div>
    </div>
  );
}
