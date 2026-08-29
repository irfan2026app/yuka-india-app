import React, { useState, useMemo } from 'react';
import { X, Search, Copy, Check, ExternalLink, Sparkles, BookOpen, Layers, Filter } from 'lucide-react';
import { ALL_INDIAN_PRODUCTS, ALL_SKINCARE_PRODUCTS, ALL_FOOD_PRODUCTS } from '../data/allProducts';
import { getProductImage, handleImageError } from '../utils/imageFallback';

export default function BarcodeCatalogModal({ isOpen, onClose, onSelectBarcode }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all', 'skincare', 'food'
  const [copiedBarcode, setCopiedBarcode] = useState(null);

  const filteredProducts = useMemo(() => {
    let pool = ALL_INDIAN_PRODUCTS;
    if (categoryFilter === 'skincare') pool = ALL_SKINCARE_PRODUCTS;
    if (categoryFilter === 'food') pool = ALL_FOOD_PRODUCTS;

    if (!search.trim()) return pool;
    const q = search.trim().toLowerCase();
    return pool.filter(p =>
      (p.barcode && p.barcode.includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  }, [categoryFilter, search]);

  const handleCopy = (e, barcode) => {
    e.stopPropagation();
    navigator.clipboard.writeText(barcode);
    setCopiedBarcode(barcode);
    setTimeout(() => setCopiedBarcode(null), 2000);
  };

  const handleSelect = (barcode) => {
    if (onSelectBarcode) {
      onSelectBarcode(barcode);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-gray-100 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black font-outfit">All Indian Products Barcode Directory</h2>
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  {ALL_INDIAN_PRODUCTS.length} Total
                </span>
              </div>
              <p className="text-xs text-slate-300">Browse, search, copy barcodes or tap any product to scan instantly</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
          
          {/* Search Input */}
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by barcode, brand, product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                categoryFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              All ({ALL_INDIAN_PRODUCTS.length})
            </button>
            <button
              onClick={() => setCategoryFilter('skincare')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                categoryFilter === 'skincare' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              🧴 Skincare ({ALL_SKINCARE_PRODUCTS.length})
            </button>
            <button
              onClick={() => setCategoryFilter('food')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                categoryFilter === 'food' ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              🥗 Food ({ALL_FOOD_PRODUCTS.length})
            </button>
          </div>
        </div>

        {/* Results Counter */}
        <div className="px-5 py-2 bg-emerald-50/50 border-b border-emerald-100/50 flex items-center justify-between text-[11px] text-emerald-800 font-semibold">
          <span>Showing {filteredProducts.length} matching products</span>
          <span>Tip: Tap on any product row to analyze & scan</span>
        </div>

        {/* Product List */}
        <div className="p-4 overflow-y-auto flex-1 divide-y divide-gray-100">
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <Search className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-bold text-gray-600">No products found matching "{search}"</p>
              <p className="text-xs text-gray-400 mt-1">Try another brand name or barcode</p>
            </div>
          ) : (
            filteredProducts.map((p) => (
              <div
                key={p.barcode}
                onClick={() => handleSelect(p.barcode)}
                className="py-3 px-3 hover:bg-emerald-50/60 rounded-2xl transition-all flex items-center gap-3 group cursor-pointer"
              >
                {/* Product Image */}
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src={p.imageUrl || p.image || getProductImage(p)}
                    alt={p.name}
                    onError={(e) => handleImageError(e, p.name, p.category)}
                    className="w-full h-full object-contain p-0.5"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate group-hover:text-emerald-700">
                      {p.name}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-400">
                    <span className="font-semibold text-gray-600">{p.brand}</span>
                    <span>•</span>
                    <span className="truncate">{p.category}</span>
                  </div>
                </div>

                {/* Barcode Badge & Copy */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => handleCopy(e, p.barcode)}
                    title="Copy Barcode"
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border ${
                      copiedBarcode === p.barcode
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-gray-100 hover:bg-emerald-100 text-gray-700 border-gray-200 group-hover:border-emerald-300'
                    }`}
                  >
                    {copiedBarcode === p.barcode ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-600" />
                        <span>{p.barcode}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleSelect(p.barcode)}
                    className="hidden sm:flex p-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl transition-all active:scale-95 text-xs font-bold items-center gap-1"
                  >
                    Scan <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
