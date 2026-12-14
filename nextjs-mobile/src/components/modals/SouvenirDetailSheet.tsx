'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingBag,
  Check,
  Store,
  Truck,
  Minus,
  Plus,
  PackageCheck
} from 'lucide-react';
import { Souvenir } from '@/types';
import { resolveImageUrl } from '@/lib/api';
import { useCart } from '@/lib/cart-context';

interface SouvenirDetailSheetProps {
  souvenir: Souvenir | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function SouvenirDetailSheet({
  souvenir,
  isOpen,
  onClose
}: SouvenirDetailSheetProps) {
  const { addItem, setIsCartOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (isOpen && souvenir) {
      setQuantity(1);
      setAdded(false);
    }
  }, [isOpen, souvenir?.id]);

  if (!isOpen || !souvenir) return null;

  const priceNum =
    typeof souvenir.price === 'number'
      ? souvenir.price
      : parseFloat(souvenir.price || '0');
  const maxQty = Math.max(1, souvenir.stock || 1);
  const hasSale =
    souvenir.before_discount_price_statue === 'active' &&
    Boolean(souvenir.before_discount_price);

  const handleAddToCart = () => {
    if (souvenir.stock <= 0) return;
    addItem({
      productId: souvenir.id,
      type: 'souvenir',
      title: souvenir.title,
      price: priceNum,
      image: resolveImageUrl(souvenir.image),
      quantity
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[90vh] overflow-y-auto animate-sheet-up space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
              Authentic Danish Keepsake
            </span>
            <h3 className="text-lg font-black text-slate-900 leading-snug">
              {souvenir.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex-shrink-0"
            aria-label="Close souvenir details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full Image */}
        <div className="relative rounded-2xl overflow-hidden h-56 bg-slate-100">
          <img
            src={resolveImageUrl(souvenir.image)}
            alt={souvenir.title}
            className="w-full h-full object-cover"
          />
          {hasSale && (
            <span className="absolute top-3 left-3 bg-rose-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-xs">
              {souvenir.before_discount_price_text || 'SALE'}
            </span>
          )}
          <span
            className={`absolute bottom-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs shadow-xs flex items-center space-x-1 ${
              souvenir.stock > 0
                ? 'bg-emerald-500/90 text-white'
                : 'bg-rose-500/90 text-white'
            }`}
          >
            <PackageCheck className="w-3 h-3" />
            <span>
              {souvenir.stock > 0
                ? `In Stock (${souvenir.stock} available)`
                : 'Out of Stock'}
            </span>
          </span>
        </div>

        {/* Price Row */}
        <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
          <div>
            <span className="text-[10px] font-semibold uppercase text-slate-400 block">
              Price
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-black text-slate-900">
                USD {priceNum.toFixed(2)}
              </span>
              {hasSale && (
                <span className="text-xs text-slate-400 line-through">
                  USD {souvenir.before_discount_price}
                </span>
              )}
            </div>
          </div>

          {/* Quantity Stepper */}
          {souvenir.stock > 0 && (
            <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center active:scale-90 transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-black text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center active:scale-90 transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Full Description */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Product Details
          </h4>
          {souvenir.description ? (
            <div
              className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2 [&_p]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-4 [&_strong]:text-slate-900"
              dangerouslySetInnerHTML={{ __html: souvenir.description }}
            />
          ) : (
            <p className="text-xs text-slate-500">
              Authentic Danish keepsake &amp; Copenhagen souvenir.
            </p>
          )}
        </div>

        {/* Pickup & Delivery Info */}
        <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center space-x-2">
            <Store className="w-4 h-4 text-brand flex-shrink-0" />
            <span>Free Pickup in Copenhagen</span>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center space-x-2">
            <Truck className="w-4 h-4 text-brand flex-shrink-0" />
            <span>Hotel &amp; Home Delivery</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 pt-1">
          <button
            type="button"
            disabled={souvenir.stock <= 0}
            onClick={handleAddToCart}
            className={`flex-1 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 transition active:scale-[0.98] shadow-md disabled:opacity-40 ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-brand hover:bg-brand-600 text-white'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Bag!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {souvenir.stock > 0
                    ? `Add to Bag • USD ${(priceNum * quantity).toFixed(2)}`
                    : 'Out of Stock'}
                </span>
              </>
            )}
          </button>

          {added && (
            <button
              type="button"
              onClick={() => {
                onClose();
                setIsCartOpen(true);
              }}
              className="px-4 py-3.5 rounded-2xl bg-slate-900 text-white text-xs font-bold active:scale-95 transition"
            >
              View Bag
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
