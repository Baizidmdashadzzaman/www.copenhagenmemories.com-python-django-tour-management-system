'use client';

import React from 'react';
import Link from 'next/link';
import { WifiOff, RotateCcw, Home, Compass } from 'lucide-react';

export default function OfflineFallbackPage() {
  return (
    <div className="p-6 text-center space-y-4 pt-16 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
        <WifiOff className="w-8 h-8" />
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-black text-slate-900">You Are Currently Offline</h1>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          No internet connection detected. But don&apos;t worry — your preloaded Copenhagen tours,
          bikes, and saved vouchers are available in cache!
        </p>
      </div>

      <div className="pt-4 flex flex-col space-y-2 max-w-xs mx-auto">
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-brand text-white font-bold py-3 rounded-2xl shadow-xs text-xs flex items-center justify-center space-x-2 active:scale-95 transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Reconnecting</span>
        </button>

        <Link
          href="/"
          className="w-full bg-slate-100 text-slate-700 font-bold py-3 rounded-2xl text-xs flex items-center justify-center space-x-2 active:scale-95 transition"
        >
          <Home className="w-4 h-4" />
          <span>View Cached Home Shell</span>
        </Link>
      </div>
    </div>
  );
}
