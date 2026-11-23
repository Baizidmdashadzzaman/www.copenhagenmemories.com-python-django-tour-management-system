'use client';

import React, { useState } from 'react';
import { X, Bike as BikeIcon, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { Bike } from '@/types';
import { submitBikeBooking } from '@/lib/api';

interface BikeBookingSheetProps {
  bike: Bike | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BikeBookingSheet({ bike, isOpen, onClose }: BikeBookingSheetProps) {
  const [days, setDays] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [includeHelmet, setIncludeHelmet] = useState(true);
  const [includeLock, setIncludeLock] = useState(true);
  const [pickupPoint, setPickupPoint] = useState('Borgergade 30, 1300 København');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  if (!isOpen || !bike) return null;

  const dailyRate = typeof bike.price === 'number' ? bike.price : parseFloat(bike.price || '24');
  const total = dailyRate * days * quantity;
  const bikeTitle = bike.title || (bike as any).name;

  const handleReserve = async () => {
    setIsSubmitting(true);
    const res = await submitBikeBooking({
      bike_id: bike.id,
      days,
      quantity,
      include_helmet: includeHelmet,
      include_lock: includeLock,
      pickup_location: pickupPoint,
      total_amount: total
    });
    setIsSubmitting(false);
    if (res.success && res.bookingNumber) {
      setConfirmedCode(res.bookingNumber);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[90vh] overflow-y-auto animate-sheet-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        {confirmedCode ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Bike Reservation Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Pick up your <strong>{bikeTitle}</strong> at {pickupPoint}.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Voucher Code</span>
              <p className="text-xl font-black text-brand tracking-wider">{confirmedCode}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {days} Day{days > 1 ? 's' : ''} • {quantity} Bicycle{quantity > 1 ? 's' : ''}
              </p>
            </div>
            <div className="pt-4">
              <button
                onClick={() => {
                  setConfirmedCode(null);
                  onClose();
                }}
                className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-2xl shadow-sm text-sm"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="pr-4">
                <span className="text-[11px] font-bold uppercase text-moss-600 tracking-wider">Instant Bike Rental</span>
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">{bikeTitle}</h3>
                <span className="text-xs text-slate-500">€{dailyRate} / day</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Rental Duration */}
            <div className="mt-4 space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-moss-600" />
                <span>Rental Period (Days)</span>
              </label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 5, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl border transition ${
                      days === d
                        ? 'border-moss-500 bg-moss-50 text-moss-700'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {d} {d === 1 ? 'Day' : 'Days'}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Bikes */}
            <div className="mt-4 flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="flex items-center space-x-2">
                <BikeIcon className="w-4 h-4 text-slate-600" />
                <span className="text-xs font-bold text-slate-800">Quantity</span>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 disabled:opacity-30"
                >
                  -
                </button>
                <span className="text-xs font-bold text-slate-900 w-4 text-center">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= 6}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700"
                >
                  +
                </button>
              </div>
            </div>

            {/* Pickup Location */}
            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-slate-600" />
                <span>Copenhagen Pickup Hub</span>
              </label>
              <select
                value={pickupPoint}
                onChange={(e) => setPickupPoint(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:outline-none"
              >
                <option value="Borgergade 30, 1300 København">Borgergade 30 (Central Station Hub)</option>
                <option value="Havnegade 31, 1058 København">Nyhavn Waterfront Hub</option>
                <option value="Nørrebro Lakes Hub">Nørrebro Lakes Hub</option>
              </select>
            </div>

            {/* Accessories */}
            <div className="mt-4 space-y-2">
              <span className="text-xs font-bold text-slate-800">Complimentary Accessories</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeHelmet}
                    onChange={(e) => setIncludeHelmet(e.target.checked)}
                    className="accent-brand rounded"
                  />
                  <span className="font-medium text-slate-700">Safety Helmet</span>
                </label>
                <label className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLock}
                    onChange={(e) => setIncludeLock(e.target.checked)}
                    className="accent-brand rounded"
                  />
                  <span className="font-medium text-slate-700">Heavy Chain Lock</span>
                </label>
              </div>
            </div>

            {/* Price & Action */}
            <div className="mt-5 pt-3 border-t border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-semibold block">Total ({days}d)</span>
                <span className="text-2xl font-black text-slate-900">€{total}</span>
              </div>
              <button
                onClick={handleReserve}
                disabled={isSubmitting}
                className="bg-moss-600 hover:bg-moss-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md text-sm active:scale-95 transition"
              >
                {isSubmitting ? 'Reserving...' : 'Reserve Bike'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
