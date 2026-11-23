'use client';

import React, { useState } from 'react';
import { X, Calendar, Clock, Users, Tag, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Tour } from '@/types';
import { submitTourBooking } from '@/lib/api';

interface BookingBottomSheetProps {
  tour: Tour | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingBottomSheet({ tour, isOpen, onClose }: BookingBottomSheetProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ number: string } | null>(null);

  if (!isOpen || !tour) return null;

  const adultPrice = typeof tour.base_price === 'number' ? tour.base_price : parseFloat((tour.base_price as any) || (tour as any).price || '49');
  const childPrice = Math.round(adultPrice * 0.6); // 40% discount for children
  const rawTotal = adults * adultPrice + children * childPrice;
  const discountAmount = Math.round((rawTotal * discountPercent) / 100);
  const finalTotal = rawTotal - discountAmount;

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    const clean = couponCode.trim().toUpperCase();
    if (clean === 'COPENHAGEN10' || clean === 'WELCOME10') {
      setDiscountPercent(10);
      setCouponApplied(true);
      setCouponError('');
    } else if (clean === 'HYGGE20') {
      setDiscountPercent(20);
      setCouponApplied(true);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code. Try WELCOME10');
      setCouponApplied(false);
    }
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    const res = await submitTourBooking({
      tour_id: tour.id,
      date: selectedDate,
      time_slot: selectedTime,
      adults,
      children,
      total_amount: finalTotal,
      coupon_code: couponApplied ? couponCode : undefined
    });

    setIsSubmitting(false);
    if (res.success && res.bookingNumber) {
      setBookingResult({ number: res.bookingNumber });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[90vh] overflow-y-auto animate-sheet-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grab Handle */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        {bookingResult ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Booking Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Your guided experience for <strong>{tour.title}</strong> is reserved.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Voucher Code</span>
              <p className="text-xl font-black text-brand tracking-wider">{bookingResult.number}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {selectedDate} at {selectedTime} • {adults + children} guests
              </p>
            </div>
            <div className="pt-4">
              <button
                onClick={() => {
                  setBookingResult(null);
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
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="pr-4">
                <span className="text-[11px] font-bold uppercase text-brand tracking-wider">Fast Mobile Booking</span>
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">{tour.title}</h3>
                <span className="text-xs text-slate-500">€{adultPrice} per adult</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Date Selection */}
            <div className="mt-4 space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-brand" />
                <span>Select Tour Date</span>
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </div>

            {/* Time Slot Selection */}
            <div className="mt-4 space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-brand" />
                <span>Select Time Slot</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['10:00 AM', '01:30 PM', '04:00 PM'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`py-2 px-2.5 text-xs font-semibold rounded-xl border transition ${
                      selectedTime === slot
                        ? 'border-brand bg-brand-50 text-brand shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Participants */}
            <div className="mt-4 space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-brand" />
                <span>Guests & Tickets</span>
              </label>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-3">
                {/* Adults */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Adults (12+)</p>
                    <p className="text-[11px] text-slate-500">€{adultPrice} each</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      disabled={adults <= 1}
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 disabled:opacity-30 active:scale-95"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-900 w-4 text-center">{adults}</span>
                    <button
                      type="button"
                      disabled={adults >= 12}
                      onClick={() => setAdults((a) => a + 1)}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Children (3-11)</p>
                    <p className="text-[11px] text-slate-500">€{childPrice} (40% off)</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      disabled={children <= 0}
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 disabled:opacity-30 active:scale-95"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-900 w-4 text-center">{children}</span>
                    <button
                      type="button"
                      disabled={children >= 8}
                      onClick={() => setChildren((c) => c + 1)}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Promo Code */}
            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Tag className="w-4 h-4 text-brand" />
                <span>Promo Code</span>
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Enter WELCOME10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs uppercase font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-xl active:scale-95 transition"
                >
                  Apply
                </button>
              </div>
              {couponApplied && (
                <p className="text-[11px] text-emerald-600 font-medium">✓ {discountPercent}% discount applied!</p>
              )}
              {couponError && <p className="text-[11px] text-rose-500">{couponError}</p>}
            </div>

            {/* Price Summary & Instant Action */}
            <div className="mt-5 pt-3 border-t border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>Subtotal ({adults + children} tickets)</span>
                <span>€{rawTotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-xs text-emerald-600 font-semibold">
                  <span>Discount</span>
                  <span>-€{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[11px] text-slate-500 uppercase font-semibold block">Total Amount</span>
                  <span className="text-2xl font-black text-slate-900">€{finalTotal}</span>
                </div>
                <button
                  onClick={handleConfirmBooking}
                  disabled={isSubmitting}
                  className="bg-brand hover:bg-brand-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md text-sm active:scale-95 transition flex items-center space-x-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Reserving...' : 'Instant Book'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
