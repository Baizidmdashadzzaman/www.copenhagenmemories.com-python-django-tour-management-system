'use client';

import React, { useEffect, useState } from 'react';
import { X, Bike as BikeIcon, Calendar, MapPin, CheckCircle2, User, Mail, Phone, ExternalLink } from 'lucide-react';
import { Bike } from '@/types';
import { submitBikeBooking } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface BikeBookingSheetProps {
  bike: Bike | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BikeBookingSheet({ bike, isOpen, onClose }: BikeBookingSheetProps) {
  const { user } = useAuth();

  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [otherInfo, setOtherInfo] = useState('');
  const [startDate, setStartDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState(tomorrow);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [quantity, setQuantity] = useState(1);
  const [addonQtys, setAddonQtys] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmed, setConfirmed] = useState<{ code: string; paymentUrl?: string | null } | null>(null);

  useEffect(() => {
    if (user) {
      const full = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '';
      if (!name && full) setName(full);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (!address && user.address) setAddress(user.address);
    }
  }, [user]);

  useEffect(() => {
    setAddonQtys({});
    setSubmitError('');
  }, [bike?.id]);

  if (!isOpen || !bike) return null;

  const dailyRate = typeof bike.price === 'number' ? bike.price : parseFloat(bike.price || '24');
  const bikeTitle = bike.title || (bike as any).name;

  // Calculate days exactly like rent_bike_list.html
  let days = 1;
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end >= start) {
      const diffTime = Math.abs(end.getTime() - start.getTime());
      days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
  }

  const addonsTotalPerDay = (bike.addons || []).reduce((sum, ba) => {
    const qty = addonQtys[ba.addon.id] || 0;
    const price = parseFloat(ba.price || '0');
    return sum + qty * price;
  }, 0);

  const total = (dailyRate * quantity + addonsTotalPerDay) * days;

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setSubmitError('Please fill in your name, email, and phone number.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    const addonsPayload = Object.entries(addonQtys)
      .filter(([, qty]) => qty > 0)
      .map(([addonId, qty]) => ({ addon_id: Number(addonId), quantity: qty }));

    const res = await submitBikeBooking({
      bike_id: bike.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      other_info: otherInfo.trim(),
      start_date: startDate,
      end_date: endDate,
      start_time: startTime,
      end_time: endTime,
      bike_quantity: quantity,
      addons: addonsPayload
    });

    setIsSubmitting(false);
    if (res.success && res.bookingNumber) {
      setConfirmed({ code: res.bookingNumber, paymentUrl: res.paymentUrl });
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

        {confirmed ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Bike Reservation Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Pick up your <strong>{bikeTitle}</strong> at {bike.pickup_location || 'our Copenhagen hub'}.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Booking Number</span>
              <p className="text-xl font-black text-brand tracking-wider">{confirmed.code}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {days} Day{days > 1 ? 's' : ''} • {quantity} Bicycle{quantity > 1 ? 's' : ''}
              </p>
            </div>
            {confirmed.paymentUrl && (
              <a
                href={confirmed.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-moss-600 text-white font-bold py-3.5 rounded-2xl shadow-sm text-sm flex items-center justify-center space-x-2"
              >
                <span>Complete Payment</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={() => {
                setConfirmed(null);
                onClose();
              }}
              className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-2xl shadow-sm text-sm"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleReserve} className="space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="pr-4">
                <span className="text-[11px] font-bold uppercase text-moss-600 tracking-wider">Book Bike</span>
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">{bikeTitle}</h3>
                <span className="text-xs text-slate-500">USD {dailyRate} / 24 hours</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Details */}
            <div className="space-y-2">
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Address (optional)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            {/* Dates & Times */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold text-slate-700 flex items-center space-x-1 mb-1">
                  <Calendar className="w-3 h-3 text-moss-600" />
                  <span>Start Date *</span>
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate < e.target.value) setEndDate(e.target.value);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 flex items-center space-x-1 mb-1">
                  <Calendar className="w-3 h-3 text-moss-600" />
                  <span>End Date *</span>
                </label>
                <input
                  type="date"
                  required
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            {/* Number of Bikes */}
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="flex items-center space-x-2">
                <BikeIcon className="w-4 h-4 text-slate-600" />
                <span className="text-xs font-bold text-slate-800">Bike Quantity</span>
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
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-7 h-7 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-700"
                >
                  +
                </button>
              </div>
            </div>

            {/* Real Bike Addons from DB */}
            {bike.addons && bike.addons.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-800 block">Addons</span>
                <div className="space-y-2">
                  {bike.addons.map((ba) => {
                    const qty = addonQtys[ba.addon.id] || 0;
                    const addonPrice = parseFloat(ba.price || '0');
                    return (
                      <div key={ba.id} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                        <div className="pr-2">
                          <p className="text-xs font-bold text-slate-900">
                            {ba.addon.title} {addonPrice === 0 && <span className="text-emerald-600 text-[10px]">FREE</span>}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {addonPrice > 0 ? `USD ${addonPrice} / day` : 'Included free'}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            disabled={qty <= 0}
                            onClick={() => setAddonQtys((prev) => ({ ...prev, [ba.addon.id]: Math.max(0, qty - 1) }))}
                            className="w-6 h-6 rounded-full border border-slate-300 bg-white text-xs font-bold disabled:opacity-30"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setAddonQtys((prev) => ({ ...prev, [ba.addon.id]: qty + 1 }))}
                            className="w-6 h-6 rounded-full border border-slate-300 bg-white text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {bike.pickup_location && (
              <div className="text-[11px] text-slate-600 bg-moss-50 px-3 py-2 rounded-xl flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-moss-600 flex-shrink-0" />
                <span>Pickup: <strong>{bike.pickup_location}</strong></span>
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Other information / notes (optional)"
              value={otherInfo}
              onChange={(e) => setOtherInfo(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />

            {submitError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-2.5">
                {submitError}
              </div>
            )}

            {/* Total & Submit */}
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Total Days</span>
                <span className="font-bold text-slate-800">{days}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-600 font-medium">Total Price</span>
                <span className="text-xl font-black text-slate-900">USD {total.toFixed(2)}</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-moss-600 hover:bg-moss-700 text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.98] transition text-sm disabled:opacity-60"
              >
                {isSubmitting ? 'Reserving...' : 'Confirm Bike Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
