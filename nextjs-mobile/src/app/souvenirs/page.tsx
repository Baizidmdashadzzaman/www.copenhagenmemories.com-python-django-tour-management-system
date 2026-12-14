'use client';

import React, { useEffect, useState } from 'react';
import { ShoppingBag, Check, Store, Truck, Sparkles } from 'lucide-react';
import { Souvenir } from '@/types';
import { fetchSouvenirs, getCachedSouvenirs, resolveImageUrl } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { GridProductSkeleton } from '@/components/YouTubeSkeleton';
import SouvenirDetailSheet from '@/components/modals/SouvenirDetailSheet';

export default function MobileSouvenirsPage() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [selectedSouvenir, setSelectedSouvenir] = useState<Souvenir | null>(null);

  const { addItem } = useCart();

  useEffect(() => {
    const cached = getCachedSouvenirs();
    if (cached) {
      setSouvenirs(cached);
      setLoading(false);
    }

    fetchSouvenirs((fresh) => {
      setSouvenirs(fresh);
    })
      .then((res) => {
        setSouvenirs(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const cleanDescription = (html?: string) => {
    if (!html) return 'Authentic Danish keepsake & souvenir.';
    return html.replace(/<[^>]*>/g, '').trim();
  };

  const handleAddToCart = (s: Souvenir) => {
    const priceNum = typeof s.price === 'number' ? s.price : parseFloat(s.price || '0');
    addItem({
      productId: s.id,
      type: 'souvenir',
      title: s.title,
      price: priceNum,
      image: resolveImageUrl(s.image),
      quantity: 1
    });
    setAddedId(s.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 animate-fade-in">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-1.5 text-brand">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-xs font-bold uppercase tracking-wider">Authentic Danish Keepsakes</span>
        </div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Souvenirs & Shop</h1>
        <p className="text-xs text-slate-500">
          Handmade figurines, royal guards, ceramics & memories
        </p>
      </div>

      {/* Pickup vs Delivery banner */}
      <div className="bg-slate-100 rounded-2xl p-2.5 flex items-center justify-around text-[10px] font-bold text-slate-600">
        <span className="flex items-center space-x-1">
          <Store className="w-3.5 h-3.5 text-brand" />
          <span>Free Nyhavn Pickup</span>
        </span>
        <span>•</span>
        <span className="flex items-center space-x-1">
          <Truck className="w-3.5 h-3.5 text-brand" />
          <span>Fast Hotel Delivery</span>
        </span>
      </div>

      {/* 2-Column Touch Grid */}
      {loading ? (
        <GridProductSkeleton />
      ) : souvenirs.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center space-y-2 border border-slate-100">
          <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">No souvenirs currently listed</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {souvenirs.map((s) => {
            const isJustAdded = addedId === s.id;
            const priceNum = typeof s.price === 'number' ? s.price : parseFloat(s.price || '0');

            return (
              <div
                key={s.id}
                onClick={() => setSelectedSouvenir(s)}
                className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-card-soft flex flex-col justify-between cursor-pointer active:scale-[0.98] transition"
              >
                <div>
                  <div className="h-32 rounded-xl overflow-hidden bg-slate-100 mb-2 relative">
                    <img
                      src={resolveImageUrl(s.image)}
                      alt={s.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {s.before_discount_price_statue === 'active' && s.before_discount_price && (
                      <span className="absolute top-1.5 left-1.5 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md">
                        {s.before_discount_price_text || 'SALE'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{s.title}</h3>
                  <span className={`text-[9px] font-bold block mt-0.5 ${s.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {s.stock > 0 ? `In Stock (${s.stock} available)` : 'Out of Stock'}
                  </span>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                    {cleanDescription(s.description)}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 mt-2">
                  <div>
                    <span className="text-sm font-black text-slate-900">USD {priceNum}</span>
                    {s.before_discount_price_statue === 'active' && s.before_discount_price && (
                      <span className="text-[10px] text-slate-400 line-through ml-1">
                        USD {s.before_discount_price}
                      </span>
                    )}
                  </div>

                  <button
                    disabled={s.stock <= 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(s);
                    }}
                    className={`p-2 rounded-xl text-xs font-bold transition active:scale-90 flex items-center space-x-1 disabled:opacity-40 ${
                      isJustAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-brand text-white shadow-xs'
                    }`}
                    aria-label="Add to bag"
                  >
                    {isJustAdded ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <ShoppingBag className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Souvenir Info Popup */}
      <SouvenirDetailSheet
        souvenir={selectedSouvenir}
        isOpen={Boolean(selectedSouvenir)}
        onClose={() => setSelectedSouvenir(null)}
      />
    </div>
  );
}
