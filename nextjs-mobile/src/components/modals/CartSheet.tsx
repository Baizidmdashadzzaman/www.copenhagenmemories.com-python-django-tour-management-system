'use client';

import React, { useEffect, useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, CheckCircle2, Truck, Store } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import { PickupLocation } from '@/types';
import { fetchPickupLocations, submitCartCheckout } from '@/lib/api';

export default function CartSheet() {
  const { items, removeItem, updateQuantity, clearCart, subtotal, totalCount, isCartOpen, setIsCartOpen } = useCart();
  const { user } = useAuth();

  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [pickupLocationId, setPickupLocationId] = useState<number | null>(null);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutComplete, setCheckoutComplete] = useState<string | null>(null);

  useEffect(() => {
    if (isCartOpen) {
      fetchPickupLocations().then((locs) => {
        setPickupLocations(locs);
        if (locs.length > 0 && !pickupLocationId) {
          setPickupLocationId(locs[0].id);
        }
      });
    }
  }, [isCartOpen]);

  useEffect(() => {
    if (user) {
      if (!firstName && user.first_name) setFirstName(user.first_name);
      if (!lastName && user.last_name) setLastName(user.last_name);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (!address && user.address) setAddress(user.address);
    }
  }, [user]);

  if (!isCartOpen) return null;

  const shippingFee = deliveryMethod === 'delivery' ? 5 : 0;
  const finalTotal = subtotal + shippingFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
      setCheckoutError('Please fill in your name, email, and phone.');
      return;
    }

    setCheckoutError('');
    setIsCheckingOut(true);

    const res = await submitCartCheckout({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      delivery_method: deliveryMethod,
      address: deliveryMethod === 'delivery' ? address.trim() : '',
      city: deliveryMethod === 'delivery' ? city.trim() : '',
      postal_code: deliveryMethod === 'delivery' ? postalCode.trim() : '',
      pickup_location_id: deliveryMethod === 'pickup' ? pickupLocationId : null,
      pickup_date: deliveryMethod === 'pickup' && pickupDate ? pickupDate : null,
      pickup_time: deliveryMethod === 'pickup' && pickupTime ? pickupTime : null,
      items: items.map((i) => ({ souvenir_id: i.productId, quantity: i.quantity }))
    });

    setIsCheckingOut(false);
    if (res.success && res.orderNumber) {
      setCheckoutComplete(res.orderNumber);
      clearCart();
    } else {
      setCheckoutError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in" onClick={() => setIsCartOpen(false)}>
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[92vh] overflow-y-auto animate-sheet-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        {checkoutComplete ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Order Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Thank you for supporting authentic Danish local artisans & experiences!
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center max-w-xs mx-auto">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Order Number</span>
              <p className="text-xl font-black text-brand tracking-wider">{checkoutComplete}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {deliveryMethod === 'pickup' ? 'Ready for store pickup' : 'Dispatching to your address'}
              </p>
            </div>
            <div className="pt-4">
              <button
                onClick={() => {
                  setCheckoutComplete(null);
                  setIsCartOpen(false);
                }}
                className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-2xl shadow-sm text-sm"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-brand" />
                <h3 className="text-base font-bold text-slate-900">Shopping Cart ({totalCount})</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Your cart is empty</p>
                <p className="text-xs text-slate-400">Discover handpicked souvenirs & keepsakes</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="bg-brand text-white text-xs font-semibold px-4 py-2 rounded-xl mt-2"
                >
                  Start Exploring
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="mt-3 space-y-3">
                <div className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <div key={item.id} className="py-2.5 flex space-x-3 items-center">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-14 h-14 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</h4>
                        <p className="text-xs font-bold text-brand mt-0.5">USD {item.price}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-full border border-slate-300 bg-white flex items-center justify-center text-xs font-bold text-slate-700"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-slate-900 w-3 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-full border border-slate-300 bg-white flex items-center justify-center text-xs font-bold text-slate-700"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Method */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">Delivery Method</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('pickup')}
                      className={`p-2.5 rounded-xl border flex items-center space-x-2 transition ${
                        deliveryMethod === 'pickup'
                          ? 'border-brand bg-brand-50 text-brand'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <Store className="w-4 h-4" />
                      <div className="text-left">
                        <p className="text-xs font-bold">Store Pickup</p>
                        <p className="text-[10px] opacity-80">Free</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('delivery')}
                      className={`p-2.5 rounded-xl border flex items-center space-x-2 transition ${
                        deliveryMethod === 'delivery'
                          ? 'border-brand bg-brand-50 text-brand'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <Truck className="w-4 h-4" />
                      <div className="text-left">
                        <p className="text-xs font-bold">Shipping</p>
                        <p className="text-[10px] opacity-80">+USD 5</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-800 block">Customer Details</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="First Name *"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Last Name *"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />

                  {deliveryMethod === 'delivery' ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        required
                        placeholder="Shipping Address *"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="City *"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Postal Code *"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pickupLocations.length > 0 && (
                        <select
                          value={pickupLocationId || ''}
                          onChange={(e) => setPickupLocationId(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        >
                          {pickupLocations.map((loc) => (
                            <option key={loc.id} value={loc.id}>
                              {loc.name || loc.title} {loc.address ? `— ${loc.address}` : ''}
                            </option>
                          ))}
                        </select>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        />
                        <input
                          type="time"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {checkoutError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-2.5">
                    {checkoutError}
                  </div>
                )}

                {/* Totals */}
                <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>USD {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span>{shippingFee === 0 ? 'Free' : `USD ${shippingFee.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                    <span>Total</span>
                    <span>USD {finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full bg-brand hover:bg-brand-600 text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.98] transition text-sm flex items-center justify-center space-x-2 disabled:opacity-60"
                >
                  <span>{isCheckingOut ? 'Placing Order...' : 'Place Order'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
