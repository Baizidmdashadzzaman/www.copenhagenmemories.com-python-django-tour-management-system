'use client';

import React, { useEffect, useState } from 'react';
import { X, Calendar, Clock, Users, Tag, CheckCircle2, ShieldCheck, User, Mail, Phone, ExternalLink } from 'lucide-react';
import { Tour } from '@/types';
import { submitTourBooking, validateCoupon } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface BookingBottomSheetProps {
  tour: Tour | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingBottomSheet({ tour, isOpen, onClose }: BookingBottomSheetProps) {
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specialReq, setSpecialReq] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingResult, setBookingResult] = useState<{ number: string; paymentUrl?: string | null } | null>(null);

  useEffect(() => {
    if (user) {
      const full = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '';
      if (!contactName && full) setContactName(full);
      if (!contactEmail && user.email) setContactEmail(user.email);
      if (!contactPhone && user.phone) setContactPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (tour) {
      const slots = tour.time_slots && tour.time_slots.length > 0
        ? tour.time_slots.map((s) => s.name)
        : ['10:00 AM', '01:30 PM', '04:00 PM'];
      setSelectedTime(slots[0]);
      setSubmitError('');
    }
  }, [tour]);

  if (!isOpen || !tour) return null;

  const currency = tour.currency || 'USD';
  const adultOption = tour.pricing_options?.find((p) => p.participant_type === 'adult');
  const childOption = tour.pricing_options?.find((p) => p.participant_type === 'child');

  const adultPrice = adultOption
    ? parseFloat(adultOption.price)
    : (typeof tour.base_price === 'number' ? tour.base_price : parseFloat((tour.base_price as any) || '49'));
  const childPrice = childOption
    ? parseFloat(childOption.price)
    : Math.round(adultPrice * 0.6);

  const rawTotal = adults * adultPrice + children * childPrice;
  const finalTotal = Math.max(0, rawTotal - discountAmount);

  const timeSlots = tour.time_slots && tour.time_slots.length > 0
    ? tour.time_slots.map((s) => s.name)
    : ['10:00 AM', '01:30 PM', '04:00 PM'];

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    const res = await validateCoupon(couponCode.trim(), rawTotal);
    if (res.valid) {
      setDiscountAmount(res.calculated_discount || 0);
      setCouponApplied(true);
      setCouponError('');
    } else {
      setDiscountAmount(0);
      setCouponApplied(false);
      setCouponError(res.message || 'Invalid or expired coupon code.');
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) {
      setSubmitError('Please enter your full name and email address.');
      return;
    }
    if (adults + children < 1) {
      setSubmitError('Please select at least 1 participant.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    const participants: Array<{ participant_type: string; first_name?: string; last_name?: string }> = [];
    const nameParts = contactName.trim().split(' ');
    const firstName = nameParts[0] || 'Guest';
    const lastName = nameParts.slice(1).join(' ') || '';

    for (let i = 0; i < adults; i++) {
      participants.push({
        participant_type: 'adult',
        first_name: i === 0 ? firstName : `Adult ${i + 1}`,
        last_name: i === 0 ? lastName : ''
      });
    }
    for (let i = 0; i < children; i++) {
      participants.push({
        participant_type: 'child',
        first_name: `Child ${i + 1}`,
        last_name: ''
      });
    }

    const res = await submitTourBooking({
      tour_id: tour.id,
      tour_date: selectedDate,
      tour_time: selectedTime,
      tour_time_slot: selectedTime,
      contact_name: contactName.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim(),
      special_requirements: specialReq.trim(),
      coupon_code: couponApplied ? couponCode.trim() : '',
      participants
    });

    setIsSubmitting(false);
    if (res.success && res.bookingNumber) {
      setBookingResult({ number: res.bookingNumber, paymentUrl: res.paymentUrl });
    } else {
      setSubmitError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[92vh] overflow-y-auto animate-sheet-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        {bookingResult ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Booking Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Your guided experience for <strong>{tour.title}</strong> is reserved.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Booking Number</span>
              <p className="text-xl font-black text-brand tracking-wider">{bookingResult.number}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {selectedDate} at {selectedTime} • {adults + children} guests
              </p>
            </div>
            {bookingResult.paymentUrl && (
              <a
                href={bookingResult.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-brand text-white font-bold py-3.5 rounded-2xl shadow-sm text-sm flex items-center justify-center space-x-2"
              >
                <span>Complete Payment</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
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
        ) : (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="pr-4">
                <span className="text-[11px] font-bold uppercase text-brand tracking-wider">Book Your Tour</span>
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">{tour.title}</h3>
                <span className="text-xs text-slate-500">{adultPrice} {currency} / adult</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Date Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-brand" />
                <span>Select Tour Date *</span>
              </label>
              <input
                type="date"
                required
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </div>

            {/* Time Slot Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-brand" />
                <span>Select Time Slot</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border transition truncate ${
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

            {/* Guests */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-brand" />
                <span>Participants</span>
              </label>

              <div className="bg-slate-50 rounded-2xl p-3 space-y-2.5 border border-slate-200/80">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Adults</p>
                    <p className="text-[10px] text-slate-500">{adultPrice} {currency} / person</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      disabled={adults <= 1}
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 disabled:opacity-30"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900 w-4 text-center">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults((a) => a + 1)}
                      className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Children</p>
                    <p className="text-[10px] text-slate-500">{childPrice} {currency} / child</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      disabled={children <= 0}
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700 disabled:opacity-30"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900 w-4 text-center">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren((c) => c + 1)}
                      className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Details (Required by Django BookingCreateSerializer) */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 block">Contact Information</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  placeholder="Phone Number (optional)"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Special requirements or notes (optional)"
                value={specialReq}
                onChange={(e) => setSpecialReq(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            {/* Coupon Input */}
            <div className="space-y-1">
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs focus:outline-none focus:border-brand"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-slate-800 text-white font-semibold rounded-xl text-xs active:scale-95 transition"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
              {couponApplied && <p className="text-[11px] text-emerald-600 font-medium">Coupon applied! -{discountAmount.toFixed(2)} {currency}</p>}
            </div>

            {submitError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-2.5">
                {submitError}
              </div>
            )}

            {/* Summary & Submit */}
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-600 font-medium">Total Price</span>
                <div className="text-right">
                  {discountAmount > 0 && (
                    <span className="text-xs text-slate-400 line-through mr-1.5">{rawTotal.toFixed(2)} {currency}</span>
                  )}
                  <span className="text-xl font-black text-slate-900">{finalTotal.toFixed(2)} {currency}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand hover:bg-brand-600 text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.98] transition text-sm flex items-center justify-center space-x-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Confirming...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm & Book Tour</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
