'use client';

import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, CheckCircle2, Truck, Store } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

export default function CartSheet() {
  const { items, removeItem, updateQuantity, clearCart, subtotal, totalCount, isCartOpen, setIsCartOpen } = useCart();
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const shippingFee = deliveryMethod === 'delivery' ? 5 : 0;
  const finalTotal = subtotal + shippingFee;

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      const orderNum = 'CPH-ORD-' + Math.floor(100000 + Math.random() * 900000);
      setCheckoutComplete(orderNum);
      clearCart();
      setIsCheckingOut(false);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[90vh] overflow-y-auto animate-sheet-up flex flex-col"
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
                {deliveryMethod === 'pickup' ? 'Ready for pickup at Nyhavn Shop' : 'Dispatching within 24 hours'}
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
                <h3 className="text-base font-bold text-slate-900">My Mobile Bag ({totalCount})</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            {items.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Your bag is empty</p>
                <p className="text-xs text-slate-400">Discover handpicked tours, bikes, and souvenirs</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="bg-brand text-white text-xs font-semibold px-4 py-2 rounded-xl mt-2"
                >
                  Start Exploring
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-3 divide-y divide-slate-100">
                {items.map((item) => (
                  <div key={item.id} className="pt-3 flex space-x-3 items-center">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</h4>
                      <p className="text-xs font-bold text-brand mt-0.5">€{item.price}</p>
                      {item.details?.date && (
                        <p className="text-[10px] text-slate-500">{item.details.date} • {item.details.timeSlot}</p>
                      )}
                    </div>
                    {/* Quantity Adjustment */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-6 h-6 rounded-full border border-slate-300 bg-white flex items-center justify-center text-xs font-bold text-slate-700"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-slate-900 w-3 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-6 h-6 rounded-full border border-slate-300 bg-white flex items-center justify-center text-xs font-bold text-slate-700"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Delivery Option */}
                <div className="pt-4 space-y-2">
                  <span className="text-xs font-bold text-slate-800">Fulfillment Method</span>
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
                        <p className="text-[10px] opacity-80">Free (Nyhavn)</p>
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
                        <p className="text-xs font-bold">Local Delivery</p>
                        <p className="text-[10px] opacity-80">€5.00</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Total & Checkout */}
                <div className="pt-4 space-y-3">
                  <div className="space-y-1 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Items Subtotal</span>
                      <span>€{subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fulfillment</span>
                      <span>{shippingFee === 0 ? 'Free' : `€${shippingFee}`}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <div>
                      <span className="text-[11px] text-slate-500 uppercase font-semibold block">Total</span>
                      <span className="text-2xl font-black text-slate-900">€{finalTotal}</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      disabled={isCheckingOut}
                      className="bg-brand hover:bg-brand-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md text-sm active:scale-95 transition flex items-center space-x-2"
                    >
                      <span>{isCheckingOut ? 'Processing...' : 'Express Checkout'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
