'use client';

import React, { useState, useEffect } from 'react';
import { X, Search, SlidersHorizontal, Check } from 'lucide-react';
import { Category } from '@/types';
import { fetchHomePageData } from '@/lib/api';
import { MOCK_CATEGORIES } from '@/lib/mock-data';

interface SearchFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (category: string, search: string) => void;
  activeCategory?: string;
}

export default function SearchFilterSheet({
  isOpen,
  onClose,
  onApplyFilters,
  activeCategory = 'all'
}: SearchFilterSheetProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState(activeCategory);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);

  useEffect(() => {
    fetchHomePageData()
      .then((res) => {
        if (res && res.categories && res.categories.length > 0) {
          setCategories(res.categories);
        }
      })
      .catch(() => {});
  }, []);

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyFilters(selectedCat, searchTerm);
    onClose();
  };

  const handleClear = () => {
    setSearchTerm('');
    setSelectedCat('all');
    onApplyFilters('all', '');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-t-3xl p-5 shadow-sheet max-h-[85vh] overflow-y-auto animate-sheet-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-4 h-4 text-brand" />
            <h3 className="text-base font-bold text-slate-900">Search & Filter</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search Nyhavn, bike tour, smørrebrød..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
          />
        </div>

        {/* Categories */}
        <div className="mt-5 space-y-2">
          <span className="text-xs font-bold text-slate-800">Categories</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedCat('all')}
              className={`p-2.5 text-xs font-semibold rounded-xl border flex items-center justify-between transition ${
                selectedCat === 'all'
                  ? 'border-brand bg-brand-50 text-brand'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>All Categories</span>
              {selectedCat === 'all' && <Check className="w-3.5 h-3.5" />}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className={`p-2.5 text-xs font-semibold rounded-xl border flex items-center justify-between transition ${
                  selectedCat === cat.slug
                    ? 'border-brand bg-brand-50 text-brand'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                {selectedCat === cat.slug && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center space-x-3">
          <button
            type="button"
            onClick={handleClear}
            className="flex-1 py-3 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl active:scale-95 transition"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-2 py-3 text-xs font-bold text-white bg-brand rounded-xl active:scale-95 transition shadow-sm"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
