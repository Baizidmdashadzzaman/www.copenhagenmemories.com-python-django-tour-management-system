'use client';

import React, { useEffect, useState } from 'react';
import {
  Bike as BikeIcon,
  Zap,
  MapPin,
  CheckCircle2,
  Calendar,
  Sparkles,
  Gauge
} from 'lucide-react';
import { Bike } from '@/types';
import { fetchBikes, getCachedBikes, resolveImageUrl } from '@/lib/api';
import BikeBookingSheet from '@/components/modals/BikeBookingSheet';
import { BikeCardSkeleton } from '@/components/YouTubeSkeleton';

export default function MobileBikesPage() {
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBike, setSelectedBike] = useState<Bike | null>(null);

  useEffect(() => {
    const cached = getCachedBikes();
    if (cached) {
      setBikes(cached);
      setLoading(false);
    }

    fetchBikes((fresh) => {
      setBikes(fresh);
    })
      .then((res) => {
        setBikes(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const cleanDescription = (html?: string) => {
    if (!html) return 'Comfortable Danish bicycles optimized for smooth urban cycling.';
    return html.replace(/<[^>]*>/g, '').trim();
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 animate-fade-in">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-1.5 text-moss-600">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-xs font-bold uppercase tracking-wider">Copenhagen Bike Fleet</span>
        </div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Bike Rentals</h1>
        <p className="text-xs text-slate-500">
          City cruisers, electric bikes & child bikes ready for pickup
        </p>
      </div>

      {/* Highlights bar */}
      <div className="bg-moss-50 border border-moss-200/60 rounded-2xl p-3 flex items-center justify-between text-moss-800 text-[11px] font-semibold">
        <div className="flex items-center space-x-1.5">
          <CheckCircle2 className="w-4 h-4 text-moss-600 flex-shrink-0" />
          <span>Includes Helmet & Lock</span>
        </div>
        <span>•</span>
        <div className="flex items-center space-x-1.5">
          <MapPin className="w-4 h-4 text-moss-600 flex-shrink-0" />
          <span>Central Pickup Hubs</span>
        </div>
      </div>

      {/* Bike Fleet Cards */}
      {loading ? (
        <div className="space-y-3">
          <BikeCardSkeleton />
          <BikeCardSkeleton />
        </div>
      ) : bikes.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center space-y-2 border border-slate-100">
          <BikeIcon className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">No bikes currently available</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bikes.map((bike) => {
            const price = typeof bike.price === 'number' ? bike.price : parseFloat(bike.price || '24');
            const bikeTitle = bike.title || (bike as any).name;

            return (
              <div
                key={bike.id}
                className="bg-white rounded-3xl p-3.5 border border-slate-100 shadow-card-soft space-y-3"
              >
                <div className="relative rounded-2xl overflow-hidden h-44 bg-slate-100">
                  <img
                    src={resolveImageUrl(bike.image)}
                    alt={bikeTitle}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-slate-900 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs">
                    {bike.is_electric ? '⚡ Electric E-Bike' : 'Classic City Bike'}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 bg-moss-600 text-white px-2 py-0.5 rounded-lg text-[10px] font-bold">
                    In Stock Today
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{bikeTitle}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {cleanDescription(bike.description || bike.shortdescription)}
                  </p>
                </div>

                {/* Specs / Features */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-700">
                  {bike.gear_info && (
                    <div className="flex items-center space-x-1.5 bg-slate-50 p-2 rounded-xl">
                      <Zap className="w-3.5 h-3.5 text-moss-600 flex-shrink-0" />
                      <span>{bike.gear_info}</span>
                    </div>
                  )}
                  {bike.top_speed_info && (
                    <div className="flex items-center space-x-1.5 bg-slate-50 p-2 rounded-xl">
                      <Gauge className="w-3.5 h-3.5 text-moss-600 flex-shrink-0" />
                      <span>{bike.top_speed_info}</span>
                    </div>
                  )}
                  {bike.pickup_location && (
                    <div className="flex items-center space-x-1.5 bg-slate-50 p-2 rounded-xl col-span-2 truncate">
                      <MapPin className="w-3.5 h-3.5 text-moss-600 flex-shrink-0" />
                      <span className="truncate">{bike.pickup_location}</span>
                    </div>
                  )}
                </div>

                {/* Addons preview */}
                {bike.addons && bike.addons.length > 0 && (
                  <div className="text-[10px] text-slate-500 pt-0.5 flex items-center space-x-1">
                    <span className="font-semibold text-slate-700">Available add-ons:</span>
                    <span>{bike.addons.map((a) => `${a.addon?.title || 'Addon'} (USD ${a.price})`).join(', ')}</span>
                  </div>
                )}

                {/* Pricing & Reservation */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-xl font-black text-slate-900">USD {price}</span>
                      <span className="text-xs text-slate-500">/ 24 hours</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedBike(bike)}
                    className="bg-moss-600 hover:bg-moss-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Reserve Bike</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bike Rental Bottom Sheet */}
      <BikeBookingSheet
        bike={selectedBike}
        isOpen={!!selectedBike}
        onClose={() => setSelectedBike(null)}
      />
    </div>
  );
}
