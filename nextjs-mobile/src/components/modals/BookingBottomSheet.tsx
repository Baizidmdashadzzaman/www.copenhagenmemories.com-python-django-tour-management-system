'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Users,
  Tag,
  CheckCircle2,
  ShieldCheck,
  User,
  Mail,
  Phone,
  MapPin,
  Plus,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { Tour, TourPricingOption } from '@/types';
import { fetchTourDetail, submitTourBooking, validateCoupon } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface BookingBottomSheetProps {
  tour: Tour | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ParticipantItem {
  participant_type: string;
  first_name: string;
  last_name: string;
  age: string;
  email: string;
  phone: string;
  special_requirements: string;
}

const COUNTRY_CODES = [
  { code: '45', label: 'Denmark +45' },
  { code: '1', label: 'United States / Canada +1' },
  { code: '44', label: 'United Kingdom +44' },
  { code: '49', label: 'Germany +49' },
  { code: '46', label: 'Sweden +46' },
  { code: '47', label: 'Norway +47' },
  { code: '33', label: 'France +33' },
  { code: '34', label: 'Spain +34' },
  { code: '39', label: 'Italy +39' },
  { code: '31', label: 'Netherlands +31' },
  { code: '61', label: 'Australia +61' },
  { code: '880', label: 'Bangladesh +880' },
  { code: '91', label: 'India +91' }
];

function getUniquePricingTypes(
  pricingOptions?: TourPricingOption[],
  isPrivate: boolean = false,
  basePricePrivate?: number | null
): Array<{ type: string; label: string; price: number }> {
  if (!pricingOptions || pricingOptions.length === 0) {
    return [];
  }
  const seen = new Map<string, { type: string; label: string; price: number }>();
  pricingOptions.forEach((p) => {
    const t = p.participant_type;
    if (!seen.has(t)) {
      let resolvedPrice = parseFloat(p.price || '0');
      if (isPrivate) {
        if (p.price_private !== null && p.price_private !== undefined && p.price_private !== '') {
          resolvedPrice = parseFloat(p.price_private);
        } else if (basePricePrivate !== null && basePricePrivate !== undefined) {
          resolvedPrice = basePricePrivate;
        }
      }
      seen.set(t, {
        type: t,
        label: t.charAt(0).toUpperCase() + t.slice(1),
        price: resolvedPrice
      });
    }
  });
  return Array.from(seen.values());
}

export default function BookingBottomSheet({ tour, isOpen, onClose }: BookingBottomSheetProps) {
  const { user } = useAuth();

  const [fullTour, setFullTour] = useState<Tour | null>(tour);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [tourType, setTourType] = useState<'normal' | 'private'>('normal');
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState('');
  const [participants, setParticipants] = useState<ParticipantItem[]>([]);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [countryCode, setCountryCode] = useState('45');
  const [contactPhone, setContactPhone] = useState('');
  const [specialReq, setSpecialReq] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [discountType, setDiscountType] = useState<string>('');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingResult, setBookingResult] = useState<{ number: string; paymentUrl?: string | null } | null>(null);

  // Fetch full tour details (pricing_options, time_slots, min/max participants) if opened from list/home card
  useEffect(() => {
    if (!isOpen || !tour) return;
    setFullTour(tour);
    setTourType('normal');
    setSubmitError('');
    setBookingResult(null);
    setCouponCode('');
    setCouponApplied(false);
    setDiscountValue(0);
    setDiscountType('');
    setCouponError('');
    setSelectedTime('');
    setParticipants([]);

    if (tour.pricing_options === undefined || tour.time_slots === undefined || tour.private_statue === undefined) {
      setLoadingDetail(true);
      fetch(`/api/tours/${tour.slug_id || tour.id}/`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((detail) => {
          if (detail) {
            setFullTour(detail);
          } else {
            return fetchTourDetail(tour.slug_id || tour.id).then((fallbackDetail) => {
              if (fallbackDetail) setFullTour(fallbackDetail);
            });
          }
        })
        .catch(() => {
          fetchTourDetail(tour.slug_id || tour.id)
            .then((fallbackDetail) => {
              if (fallbackDetail) setFullTour(fallbackDetail);
            })
            .catch(() => {});
        })
        .finally(() => setLoadingDetail(false));
    }
  }, [isOpen, tour?.id]);

  // Pre-fill user info when logged in
  useEffect(() => {
    if (user) {
      const full = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '';
      if (!contactName && full) setContactName(full);
      if (!contactEmail && user.email) setContactEmail(user.email);
      if (!contactPhone && user.phone) setContactPhone(user.phone);
    }
  }, [user]);

  // Initialize time slot & sync min/max participants whenever fullTour or tourType updates
  useEffect(() => {
    if (!fullTour) return;
    const slots = fullTour.time_slots && fullTour.time_slots.length > 0
      ? fullTour.time_slots.map((s) => s.name)
      : [];
    setSelectedTime((prev) => prev || slots[0] || '');

    const isPrivate = fullTour.private_statue === 'yes' && tourType === 'private';
    const minP = Math.max(
      1,
      (isPrivate ? (fullTour.min_participants_private || fullTour.min_participants) : fullTour.min_participants) || 1
    );
    const maxP = (isPrivate ? (fullTour.max_participants_private || fullTour.max_participants) : fullTour.max_participants) || 50;

    const pricingTypes = getUniquePricingTypes(fullTour.pricing_options);
    const defaultType = pricingTypes.length > 0 ? pricingTypes[0].type : 'adult';

    setParticipants((prev) => {
      const next: ParticipantItem[] = [...prev];
      while (next.length < minP) {
        next.push({
          participant_type: defaultType,
          first_name: '',
          last_name: '',
          age: '',
          email: '',
          phone: '',
          special_requirements: ''
        });
      }
      while (next.length > minP) {
        const last = next[next.length - 1];
        if (!last.first_name.trim() && !last.last_name.trim()) {
          next.pop();
        } else {
          break;
        }
      }
      while (next.length > maxP) {
        const last = next[next.length - 1];
        if (!last.first_name.trim() && !last.last_name.trim()) {
          next.pop();
        } else {
          break;
        }
      }
      return next;
    });
  }, [
    fullTour?.id,
    fullTour?.min_participants,
    fullTour?.max_participants,
    fullTour?.min_participants_private,
    fullTour?.max_participants_private,
    fullTour?.private_statue,
    fullTour?.pricing_options?.length,
    fullTour?.time_slots?.length,
    tourType
  ]);

  if (!isOpen || !tour) return null;

  const activeTour = fullTour || tour;
  const currency = activeTour.currency || 'USD';
  const basePrice = typeof activeTour.base_price === 'number'
    ? activeTour.base_price
    : parseFloat((activeTour.base_price as any) || '0');
  const hasPrivateOption = activeTour.private_statue === 'yes';
  const basePricePrivate = activeTour.base_price_private != null
    ? (typeof activeTour.base_price_private === 'number'
        ? activeTour.base_price_private
        : parseFloat((activeTour.base_price_private as any) || '0'))
    : null;
  const isPrivateSelected = hasPrivateOption && tourType === 'private';

  const normalMinParticipants = Math.max(1, activeTour.min_participants || 1);
  const normalMaxParticipants = activeTour.max_participants || 50;
  const privateMinParticipants = Math.max(1, activeTour.min_participants_private || normalMinParticipants);
  const privateMaxParticipants = activeTour.max_participants_private || normalMaxParticipants;

  const minParticipants = isPrivateSelected ? privateMinParticipants : normalMinParticipants;
  const maxParticipants = isPrivateSelected ? privateMaxParticipants : normalMaxParticipants;
  const activeBasePrice = isPrivateSelected && basePricePrivate !== null ? basePricePrivate : basePrice;

  // Match tour_detail.html generateParticipantTypeOptions():
  // If pricing_options is empty, ONLY 'adult' exists (no child option!)
  const pricingTypes = getUniquePricingTypes(activeTour.pricing_options, isPrivateSelected, basePricePrivate);
  const availableTypes = pricingTypes.length > 0
    ? pricingTypes
    : [{ type: 'adult', label: 'Adult', price: activeBasePrice }];

  const getParticipantPrice = (type: string, ageStr?: string): number => {
    const options = activeTour.pricing_options;
    const resolveOptionPrice = (opt: TourPricingOption): number => {
      if (isPrivateSelected) {
        if (opt.price_private !== null && opt.price_private !== undefined && opt.price_private !== '') {
          return parseFloat(opt.price_private);
        }
        if (basePricePrivate !== null) {
          return basePricePrivate;
        }
      }
      return parseFloat(opt.price || '0');
    };

    if (options && options.length > 0) {
      const parsedAge = ageStr ? parseInt(ageStr, 10) : NaN;
      if (!isNaN(parsedAge)) {
        const ageMatch = options.find(
          (p) =>
            p.min_age !== undefined &&
            p.max_age !== undefined &&
            p.min_age !== null &&
            p.max_age !== null &&
            parsedAge >= p.min_age &&
            parsedAge <= p.max_age
        );
        if (ageMatch) return resolveOptionPrice(ageMatch);
      }
      const typeMatch = options.find((p) => p.participant_type === type);
      if (typeMatch) return resolveOptionPrice(typeMatch);
    }
    const found = availableTypes.find((t) => t.type === type);
    return found ? found.price : activeBasePrice;
  };

  const timeSlots = activeTour.time_slots && activeTour.time_slots.length > 0
    ? activeTour.time_slots.map((s) => s.name)
    : [];

  const subtotal = participants.reduce((sum, p) => sum + getParticipantPrice(p.participant_type, p.age), 0);
  let discountAmount = 0;
  if (couponApplied && discountValue > 0) {
    if (discountType === 'percentage') {
      discountAmount = subtotal * (discountValue / 100);
    } else {
      discountAmount = Math.min(discountValue, subtotal);
    }
  }
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleAddParticipant = () => {
    if (participants.length >= maxParticipants) return;
    setParticipants((prev) => [
      ...prev,
      {
        participant_type: availableTypes[0].type,
        first_name: '',
        last_name: '',
        age: '',
        email: '',
        phone: '',
        special_requirements: ''
      }
    ]);
  };

  const handleRemoveParticipant = (index: number) => {
    if (participants.length <= minParticipants) return;
    setParticipants((prev) => prev.filter((_, i) => i !== index));
  };

  const updateParticipant = (index: number, field: keyof ParticipantItem, value: string) => {
    setParticipants((prev) => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponApplied(false);
      setDiscountValue(0);
      setDiscountType('');
      setCouponError('Please enter a coupon code.');
      return;
    }
    setCouponError('');
    const res = await validateCoupon(couponCode.trim(), subtotal);
    if (res.valid) {
      setDiscountType(res.discount_type || 'percentage');
      setDiscountValue(res.discount_value || 0);
      setCouponApplied(true);
      setCouponError('');
    } else {
      setDiscountType('');
      setDiscountValue(0);
      setCouponApplied(false);
      setCouponError(res.message || 'Invalid or expired coupon code.');
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loadingDetail) {
      setSubmitError('Please wait while tour options finish loading.');
      return;
    }
    if (timeSlots.length > 0 && !selectedTime) {
      setSubmitError('Please select a time slot.');
      return;
    }
    if (participants.length < minParticipants) {
      setSubmitError(`This tour requires at least ${minParticipants} participant(s).`);
      return;
    }
    if (participants.length > maxParticipants) {
      setSubmitError(`This tour allows a maximum of ${maxParticipants} participant(s).`);
      return;
    }
    for (let i = 0; i < participants.length; i++) {
      if (!participants[i].first_name.trim() || !participants[i].last_name.trim()) {
        setSubmitError(`Please fill in First Name and Last Name for Participant #${i + 1}.`);
        return;
      }
    }
    if (!contactName.trim() || !contactEmail.trim()) {
      setSubmitError('Please enter your contact Full Name and Email Address.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    const res = await submitTourBooking({
      tour_id: activeTour.id,
      tour_type: isPrivateSelected ? 'private' : 'normal',
      tour_date: selectedDate,
      tour_time_slot: selectedTime,
      contact_name: contactName.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim(),
      country: countryCode,
      special_requirements: specialReq.trim(),
      pickup_location: pickupLocation.trim(),
      coupon_code: couponApplied ? couponCode.trim() : '',
      participants: participants.map((p) => ({
        participant_type: p.participant_type,
        first_name: p.first_name.trim(),
        last_name: p.last_name.trim(),
        age: p.age ? parseInt(p.age, 10) : null,
        email: p.email.trim(),
        phone: p.phone.trim(),
        special_requirements: p.special_requirements.trim()
      }))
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
              Your guided experience for <strong>{activeTour.title}</strong> is reserved.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Booking Number</span>
              <p className="text-xl font-black text-brand tracking-wider">{bookingResult.number}</p>
              <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isPrivateSelected ? 'bg-brand-50 text-brand' : 'bg-slate-200 text-slate-700'}`}>
                {isPrivateSelected ? 'Private Tour' : 'Normal Tour'}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                {selectedDate}{selectedTime ? ` at ${selectedTime}` : ''} • {participants.length} participant{participants.length > 1 ? 's' : ''}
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
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">{activeTour.title}</h3>
                <span className="text-xs text-slate-500">
                  {currency} {activeBasePrice.toFixed(0)} / person • Min {minParticipants}, Max {maxParticipants}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail && (
              <div className="text-[11px] text-brand font-semibold bg-brand-50 px-3 py-2 rounded-xl">
                Loading tour options & time slots...
              </div>
            )}

            {/* Tour Type Selector (Normal vs Private) */}
            {hasPrivateOption && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">Select Tour Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTourType('normal')}
                    className={`p-2.5 rounded-2xl border text-left transition ${
                      tourType === 'normal'
                        ? 'border-brand bg-brand-50/70 shadow-xs'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 block">Normal Tour</span>
                    <span className="text-[11px] font-semibold text-brand block">
                      {currency} {basePrice.toFixed(0)} / person
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Min {normalMinParticipants} • Max {normalMaxParticipants}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTourType('private')}
                    className={`p-2.5 rounded-2xl border text-left transition ${
                      tourType === 'private'
                        ? 'border-brand bg-brand-50/70 shadow-xs'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 block">Private Tour</span>
                    <span className="text-[11px] font-semibold text-brand block">
                      {currency} {(basePricePrivate ?? basePrice).toFixed(0)} / person
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Min {privateMinParticipants} • Max {privateMaxParticipants}
                    </span>
                  </button>
                </div>
                {tourType === 'private' && activeTour.short_description_private && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    {activeTour.short_description_private}
                  </p>
                )}
              </div>
            )}

            {/* Tour Date */}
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

            {/* Time Slots (only shown if tour has time_slots, matching web) */}
            {timeSlots.length > 0 && (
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
            )}

            {/* Participants Management (mirrors tour_detail.html) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                    <Users className="w-4 h-4 text-brand" />
                    <span>Participants ({participants.length}/{maxParticipants})</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Min {minParticipants} • Max {maxParticipants} participants
                  </span>
                </div>
                <button
                  type="button"
                  disabled={participants.length >= maxParticipants}
                  onClick={handleAddParticipant}
                  className="bg-brand disabled:opacity-40 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center space-x-1 active:scale-95 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Participant</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {participants.map((p, idx) => {
                  const pPrice = getParticipantPrice(p.participant_type, p.age);
                  return (
                    <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                        <span className="text-xs font-bold text-slate-900">Participant #{idx + 1}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-brand">{currency} {pPrice.toFixed(2)}</span>
                          {participants.length > minParticipants && (
                            <button
                              type="button"
                              onClick={() => handleRemoveParticipant(idx)}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                              aria-label="Remove participant"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Type *</label>
                          <select
                            value={p.participant_type}
                            onChange={(e) => updateParticipant(idx, 'participant_type', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                          >
                            {availableTypes.map((opt) => (
                              <option key={opt.type} value={opt.type}>
                                {opt.label} ({currency} {opt.price.toFixed(0)})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Age</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            placeholder="Age"
                            value={p.age}
                            onChange={(e) => updateParticipant(idx, 'age', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="First Name *"
                          value={p.first_name}
                          onChange={(e) => updateParticipant(idx, 'first_name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Last Name *"
                          value={p.last_name}
                          onChange={(e) => updateParticipant(idx, 'last_name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          placeholder="Email (Optional)"
                          value={p.email}
                          onChange={(e) => updateParticipant(idx, 'email', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="tel"
                          placeholder="Phone (Optional)"
                          value={p.phone}
                          onChange={(e) => updateParticipant(idx, 'phone', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder="Special requirements (dietary, accessibility, etc.)"
                        value={p.special_requirements}
                        onChange={(e) => updateParticipant(idx, 'special_requirements', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs resize-none"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Coupon Code */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 block">Coupon Code (Optional)</label>
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      if (couponApplied) {
                        setCouponApplied(false);
                        setDiscountValue(0);
                      }
                    }}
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
              {couponApplied && (
                <p className="text-[11px] text-emerald-600 font-medium">
                  Coupon applied! -{currency} {discountAmount.toFixed(2)}
                </p>
              )}
            </div>

            {/* Contact Information (mirrors tour_detail.html) */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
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
              <div className="grid grid-cols-5 gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="col-span-2 bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.label} value={c.code}>{c.label}</option>
                  ))}
                </select>
                <div className="relative col-span-3">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Pickup Location (Optional)"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Special Requirements (Optional)"
                value={specialReq}
                onChange={(e) => setSpecialReq(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            {submitError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-2.5">
                {submitError}
              </div>
            )}

            {/* Price Summary (mirrors tour_detail.html showPriceSummary) */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1.5 text-xs">
              <span className="font-bold text-slate-800 block mb-1">Price Summary</span>
              {participants.map((p, idx) => (
                <div key={idx} className="flex justify-between text-slate-600">
                  <span>
                    {p.first_name || `Participant`} {p.last_name || idx + 1} ({p.participant_type})
                  </span>
                  <span>{currency} {getParticipantPrice(p.participant_type, p.age).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-slate-200 pt-1.5 flex justify-between text-slate-700">
                <span>Subtotal</span>
                <span className="font-semibold">{currency} {subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount</span>
                  <span>- {currency} {discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-1.5 flex justify-between text-base font-black text-slate-900">
                <span>Total</span>
                <span className="text-brand">{currency} {finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand hover:bg-brand-600 text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.98] transition text-sm flex items-center justify-center space-x-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <span>Booking...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Book Now</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
