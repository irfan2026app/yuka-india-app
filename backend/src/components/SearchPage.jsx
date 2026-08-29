import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  Copy, 
  Check, 
  ExternalLink, 
  ArrowUpDown, 
  SlidersHorizontal,
  X,
  Layers
} from 'lucide-react';
import { 
  ALL_INDIAN_PRODUCTS, 
  ALL_SKINCARE_PRODUCTS, 
  ALL_FOOD_PRODUCTS 
} from '../data/allProducts';
import { getProductImage, handleImageError } from '../utils/imageFallback';

export default function SearchPage({ onSelectProduct }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all', 'skincare', 'food'
  const [scoreFilter, setScoreFilter] = useState('all'); // 'all', 'safe' (>=75), 'moderate' (50-74), 'risky' (<50)
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'score-high', 'score-low', 'name'
  const [copiedBarcode, setCopiedBarcode] = useState(null);

  // Extract unique popular brands
  const brands = useMemo(() => {
    const brandSet = new Set();
    ALL_INDIAN_PRODUCTS.forEach(p => {
      if (p.brand) brandSet.add(p.brand.trim());
    });
    return Array.from(brandSet).slice(0, 20);
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = ALL_INDIAN_PRODUCTS;

    // 1. Category filter
    if (selectedCategory === 'skincare') list = ALL_SKINCARE_PRODUCTS;
    if (selectedCategory === 'food') list = ALL_FOOD_PRODUCTS;

    // 2. Search query filter (name, brand, barcode, category)
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.barcode && p.barcode.includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
    }

    // 3. Score filter
    if (scoreFilter === 'safe') {
      list = list.filter(p => (p.scoreDetails?.score || p.score || 0) >= 75);
    } else if (scoreFilter === 'moderate') {
      list = list.filter(p => {
        const s = p.scoreDetails?.score || p.score || 0;
        return s >= 50 && s < 75;
      });
    } else if (scoreFilter === 'risky') {
      list = list.filter(p => (p.scoreDetails?.score || p.score || 0) < 50);
    }

    // 4. Brand filter
    if (selectedBrand !== 'all') {
      list = list.filter(p => p.brand === selectedBrand);
    }

    // 5. Sorting
    const sorted = [...list];
    if (sortBy === 'score-high') {
      sorted.sort((a, b) => (b.scoreDetails?.score || b.score || 0) - (a.scoreDetails?.score || a.score || 0));
    } else if (sortBy === 'score-low') {
      sorted.sort((a, b) => (a.scoreDetails?.score || a.score || 0) - (b.scoreDetails?.score || b.score || 0));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    return sorted;
  }, [searchTerm, selectedCategory, scoreFilter, selectedBrand, sortBy]);

  const handleCopy = (e, barcode) => {
    e.stopPropagation();
    navigator.clipboard.writeText(barcode);
    setCopiedBarcode(barcode);
    setTimeout(() => setCopiedBarcode(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" /> India Product Search Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-outfit">
            Explore 1,149+ Verified Indian Products
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Search ingredients, toxic chemical hazards, food additives, and health scores across Food, Dairy, Beverages and Skincare.
          </p>
        </div>

        {/* Search Input in Banner */}
        <div className="mt-6 relative max-w-2xl">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by product name, brand, or 13-digit EAN barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-10 py-3.5 bg-white text-gray-900 rounded-2xl shadow-lg border-2 border-transparent focus:border-emerald-400 outline-none text-sm font-medium transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-4">
        
        {/* Category & Score Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === 'all' 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              All Products ({ALL_INDIAN_PRODUCTS.length})
            </button>
            <button
              onClick={() => setSelectedCategory('skincare')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'skincare' 
                  ? 'bg-purple-600 text-white shadow-sm' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              🧴 Skincare ({ALL_SKINCARE_PRODUCTS.length})
            </button>
            <button
              onClick={() => setSelectedCategory('food')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'food' 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              🥗 Food & Dairy ({ALL_FOOD_PRODUCTS.length})
            </button>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="score-high">Safety Score: High to Low (100-0)</option>
              <option value="score-low">Safety Score: Low to High (0-100)</option>
              <option value="name">Product Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Score Severity Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Health Rating:</span>
          <button
            onClick={() => setScoreFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              scoreFilter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            All Ratings
          </button>
          <button
            onClick={() => setScoreFilter('safe')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              scoreFilter === 'safe' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Excellent / Safe (75-100)
          </button>
          <button
            onClick={() => setScoreFilter('moderate')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              scoreFilter === 'moderate' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            Moderate (50-74)
          </button>
          <button
            onClick={() => setScoreFilter('risky')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              scoreFilter === 'risky' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-800 hover:bg-red-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> High Hazard / Poor (&lt;50)
          </button>
        </div>

        {/* Brand Quick Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Brand:</span>
          <button
            onClick={() => setSelectedBrand('all')}
            className={`px-2.5 py-1 rounded-lg font-bold shrink-0 ${
              selectedBrand === 'all' ? 'bg-slate-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Brands
          </button>
          {brands.map((b) => (
            <button
              key={b}
              onClick={() => setSelectedBrand(b)}
              className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 transition-all ${
                selectedBrand === b ? 'bg-emerald-600 text-white font-bold' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-gray-500 font-semibold px-2">
        <span>Found <strong>{filteredProducts.length}</strong> matching products</span>
        <span>Tap any card to analyze full ingredients & chemical hazards</span>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-800">No products found matching your search</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            Try searching with a different product name, brand (like Amul, Mamaearth, Maggi), or reset your filters.
          </p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setScoreFilter('all'); setSelectedBrand('all'); }}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((p) => {
            const score = p.scoreDetails?.score || p.score || 50;
            const scoreColor = score >= 75 ? 'bg-emerald-500 text-white' : score >= 50 ? 'bg-amber-500 text-white' : 'bg-red-500 text-white';
            const scoreLabel = score >= 75 ? 'Excellent' : score >= 50 ? 'Moderate' : 'Poor';

            return (
              <div
                key={p.barcode}
                onClick={() => onSelectProduct(p.barcode)}
                className="bg-white rounded-3xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-emerald-200 flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  {/* Image & Score Pill Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-20 h-20 rounded-2xl bg-white border border-gray-100 overflow-hidden flex items-center justify-center p-1 group-hover:scale-105 transition-transform shrink-0">
                      <img
                        src={p.imageUrl || p.image || getProductImage(p)}
                        alt={p.name}
                        onError={(e) => handleImageError(e, p.name, p.category)}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex flex-col items-end">
                      <div className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 shadow-xs ${scoreColor}`}>
                        <span>{score}</span>
                        <span className="text-[10px] opacity-80">/100</span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase">
                        {scoreLabel}
                      </span>
                    </div>
                  </div>

                  {/* Name & Brand */}
                  <div>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                      {p.brand}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mt-0.5 group-hover:text-emerald-700 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 truncate">
                      {p.category}
                    </p>
                  </div>
                </div>

                {/* Footer Barcode & Action */}
                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => handleCopy(e, p.barcode)}
                    title="Copy Barcode"
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all flex items-center gap-1 border ${
                      copiedBarcode === p.barcode
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-gray-50 hover:bg-emerald-50 text-gray-600 border-gray-200'
                    }`}
                  >
                    {copiedBarcode === p.barcode ? (
                      <>
                        <Check className="w-3 h-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-gray-400" />
                        <span>{p.barcode}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onSelectProduct(p.barcode)}
                    className="px-3 py-1.5 bg-gray-900 group-hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1"
                  >
                    Analyze <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
