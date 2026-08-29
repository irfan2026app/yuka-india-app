import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Scale, 
  Search, 
  Sparkles, 
  Trophy, 
  RefreshCw,
  ArrowRightLeft,
  ShieldCheck,
  AlertTriangle,
  Leaf,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import ScoreCircle from './ScoreCircle';
import { ALL_INDIAN_PRODUCTS, ALL_SKINCARE_PRODUCTS, ALL_FOOD_PRODUCTS } from '../data/allProducts';
import { fetchProductByBarcode } from '../utils/api';
import { handleImageError, getProductImage } from '../utils/imageFallback';

export default function CompareModal({ isOpen, onClose, initialProduct }) {
  const [prod1, setProd1] = useState(initialProduct || null);
  const [prod2, setProd2] = useState(null);

  // Toggle selection picker mode for each side
  const [isPickingA, setIsPickingA] = useState(false);
  const [isPickingB, setIsPickingB] = useState(false);

  // Search & category filters for Side A
  const [searchA, setSearchA] = useState('');
  const [catA, setCatA] = useState('all');

  // Search & category filters for Side B
  const [searchB, setSearchB] = useState('');
  const [catB, setCatB] = useState('all');

  useEffect(() => {
    if (initialProduct) {
      setProd1(initialProduct);
      setIsPickingA(false);
    } else {
      setIsPickingA(true);
    }
  }, [initialProduct, isOpen]);

  // Filter list for Side A
  const listA = useMemo(() => {
    let pool = ALL_INDIAN_PRODUCTS;
    if (catA === 'skincare') pool = ALL_SKINCARE_PRODUCTS;
    if (catA === 'food') pool = ALL_FOOD_PRODUCTS;

    if (searchA.trim()) {
      const q = searchA.trim().toLowerCase();
      pool = pool.filter(p =>
        p.barcode.includes(q) ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    }
    return pool.slice(0, 30);
  }, [catA, searchA]);

  // Filter list for Side B
  const listB = useMemo(() => {
    let pool = ALL_INDIAN_PRODUCTS;
    if (catB === 'skincare') pool = ALL_SKINCARE_PRODUCTS;
    if (catB === 'food') pool = ALL_FOOD_PRODUCTS;

    if (searchB.trim()) {
      const q = searchB.trim().toLowerCase();
      pool = pool.filter(p =>
        p.barcode.includes(q) ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    }
    return pool.filter(p => p.barcode !== prod1?.barcode).slice(0, 30);
  }, [catB, searchB, prod1]);

  if (!isOpen) return null;

  const handleSelectA = async (barcode) => {
    const res = await fetchProductByBarcode(barcode);
    if (res) {
      setProd1(res);
      setIsPickingA(false);
    }
  };

  const handleSelectB = async (barcode) => {
    const res = await fetchProductByBarcode(barcode);
    if (res) {
      setProd2(res);
      setIsPickingB(false);
    }
  };

  const score1 = prod1?.scoreDetails?.score ?? prod1?.score ?? 0;
  const score2 = prod2?.scoreDetails?.score ?? prod2?.score ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-gray-100">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-teal-700 via-emerald-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300 shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black font-outfit">Side-by-Side Product Comparison</h2>
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  100% Identical View
                </span>
              </div>
              <p className="text-xs text-teal-100">Compare Indian food or skincare safety scores, ingredients &amp; hazards</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-slate-100/50">
          
          {/* Symmetrical 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            
            {/* ================= SIDE A (PRODUCT A) ================= */}
            <ProductSideBox
              sideLabel="Product A"
              accentColor="emerald"
              product={prod1}
              isPicking={isPickingA || !prod1}
              onStartPicking={() => setIsPickingA(true)}
              onCancelPicking={() => setIsPickingA(false)}
              searchVal={searchA}
              setSearchVal={setSearchA}
              categoryVal={catA}
              setCategoryVal={setCatA}
              productsList={listA}
              onSelectProduct={handleSelectA}
            />

            {/* ================= SIDE B (PRODUCT B) ================= */}
            <ProductSideBox
              sideLabel="Product B"
              accentColor="teal"
              product={prod2}
              isPicking={isPickingB || !prod2}
              onStartPicking={() => setIsPickingB(true)}
              onCancelPicking={() => setIsPickingB(false)}
              searchVal={searchB}
              setSearchVal={setSearchB}
              categoryVal={catB}
              setCategoryVal={setCatB}
              productsList={listB}
              onSelectProduct={handleSelectB}
            />

          </div>

          {/* ================= BOTTOM COMPARISON VERDICT ================= */}
          {prod1 && prod2 && (
            <div className="p-5 bg-white rounded-3xl border-2 border-emerald-200 shadow-sm animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-md">
                      Comparative Health Verdict
                    </span>
                    <h4 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                      {score1 > score2 
                        ? `🏆 ${prod1.name} is the Healthier Choice (+${score1 - score2} pts)` 
                        : score2 > score1 
                        ? `🏆 ${prod2.name} is the Healthier Choice (+${score2 - score1} pts)` 
                        : '🤝 Both products have equal safety ratings'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {score1 > score2 
                        ? `${prod1.brand} contains cleaner formulation with fewer hazardous additives and higher safety score.`
                        : score2 > score1
                        ? `${prod2.brand} contains cleaner formulation with fewer hazardous additives and higher safety score.`
                        : 'Both formulas meet comparable nutritional and chemical safety standard thresholds.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 bg-slate-50 p-2.5 rounded-2xl border border-gray-200">
                  <div className="text-center px-3 py-1 bg-white rounded-xl border border-gray-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-gray-400 block">Product A</span>
                    <span className={`text-sm font-black ${score1 >= 75 ? 'text-emerald-600' : score1 >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                      {score1}/100
                    </span>
                  </div>
                  <ArrowRightLeft className="w-4 h-4 text-gray-400" />
                  <div className="text-center px-3 py-1 bg-white rounded-xl border border-gray-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-gray-400 block">Product B</span>
                    <span className={`text-sm font-black ${score2 >= 75 ? 'text-teal-600' : score2 >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                      {score2}/100
                    </span>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

/**
 * 100% IDENTICAL, SYMMETRICAL COMPONENT FOR BOTH SIDES
 */
function ProductSideBox({
  sideLabel,
  accentColor,
  product,
  isPicking,
  onStartPicking,
  onCancelPicking,
  searchVal,
  setSearchVal,
  categoryVal,
  setCategoryVal,
  productsList,
  onSelectProduct
}) {
  const isEmerald = accentColor === 'emerald';
  const badgeBg = isEmerald ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-teal-100 text-teal-800 border-teal-200';
  const btnHover = isEmerald ? 'hover:bg-emerald-50 text-emerald-700 border-emerald-200' : 'hover:bg-teal-50 text-teal-700 border-teal-200';
  const score = product?.scoreDetails?.score ?? product?.score ?? 0;

  if (isPicking || !product) {
    return (
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-lg border ${badgeBg}`}>
              {sideLabel}
            </span>
            <span className="text-xs font-bold text-gray-700">Choose Product to Compare:</span>
          </div>
          {product && (
            <button
              onClick={onCancelPicking}
              className="text-xs font-bold text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setCategoryVal('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryVal === 'all' ? 'bg-slate-900 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setCategoryVal('skincare')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              categoryVal === 'skincare' ? 'bg-purple-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            🧴 Skincare
          </button>
          <button
            onClick={() => setCategoryVal('food')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              categoryVal === 'food' ? 'bg-emerald-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            🥗 Food
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Search name, brand, or barcode for ${sideLabel}...`}
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs outline-none focus:bg-white focus:border-emerald-500 transition-all"
          />
        </div>

        {/* Products List */}
        <div className="h-64 overflow-y-auto divide-y divide-gray-100 bg-gray-50/50 rounded-2xl border border-gray-200 p-1">
          {productsList.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400">
              No matching products found
            </div>
          ) : (
            productsList.map((p) => (
              <button
                key={p.barcode}
                type="button"
                onClick={() => onSelectProduct(p.barcode)}
                className="w-full text-left p-2.5 hover:bg-white rounded-xl flex items-center gap-3 transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 overflow-hidden flex items-center justify-center p-0.5 shrink-0">
                  <img 
                    src={p.imageUrl || p.image || getProductImage(p)}
                    alt={p.name}
                    onError={(e) => handleImageError(e, p.name, p.category)}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-gray-900 truncate group-hover:text-emerald-700">{p.name}</h4>
                  <p className="text-[10px] text-gray-400 truncate">{p.brand} • {p.category}</p>
                </div>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                  (p.score || 50) >= 75 ? 'bg-emerald-100 text-emerald-800' :
                  (p.score || 50) >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                }`}>
                  {p.score || 50}
                </span>
              </button>
            ))
          )}
        </div>

      </div>
    );
  }

  // Selected Product Display Card (100% Identical on Both Sides)
  return (
    <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
      
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-lg border ${badgeBg}`}>
          {sideLabel} {product.isCosmetic ? '(🧴 Skincare)' : '(🥗 Food)'}
        </span>
        <button
          onClick={onStartPicking}
          className={`text-xs font-bold bg-white border px-3 py-1 rounded-xl shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer ${btnHover}`}
        >
          <RefreshCw className="w-3 h-3" /> Change {sideLabel}
        </button>
      </div>

      {/* Product Image & Name Header */}
      <div className="flex items-center gap-3.5 bg-gray-50/80 p-3 rounded-2xl border border-gray-100">
        <div className="w-20 h-20 rounded-2xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center p-1.5 shrink-0 shadow-xs">
          <img 
            src={product.imageUrl || product.image || getProductImage(product)} 
            alt={product.name} 
            onError={(e) => handleImageError(e, product.name, product.category)}
            className="w-full h-full object-contain" 
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-black text-emerald-700 uppercase tracking-wider">{product.brand}</span>
          <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mt-0.5 leading-snug">{product.name}</h3>
          <p className="text-xs text-gray-400 mt-1 truncate">{product.category}</p>
        </div>
      </div>

      {/* Symmetrical Score Circle Display */}
      <div className="flex flex-col items-center justify-center py-3 bg-gradient-to-b from-gray-50 to-white rounded-2xl border border-gray-100">
        <ScoreCircle score={score} size={85} strokeWidth={8} />
        <span className="text-xs font-black text-gray-700 mt-1.5 uppercase tracking-wide">
          {score >= 75 ? '🌟 Excellent Safety' : score >= 50 ? '⚠️ Moderate Impact' : '❌ Hazardous / Poor'}
        </span>
      </div>

      {/* Attributes Comparison Table */}
      <div className="space-y-2 text-xs text-gray-700 bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
        <div className="flex justify-between py-1 border-b border-gray-200/60">
          <span className="font-semibold text-gray-500">Overall Rating:</span>
          <span className="font-bold text-gray-900">{product.scoreDetails?.grade || (score >= 75 ? 'Safe' : 'Risky')}</span>
        </div>

        {product.isCosmetic ? (
          <>
            <div className="flex justify-between py-1 border-b border-gray-200/60">
              <span className="font-semibold text-gray-500">Paraben Free:</span>
              <span className="font-bold">{product.isParabenFree !== false ? '✅ 100% Free' : '❌ Contains Parabens'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-200/60">
              <span className="font-semibold text-gray-500">Sulfate Free:</span>
              <span className="font-bold">{product.isSulfateFree !== false ? '✅ 100% Free' : '❌ Contains Sulfates'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="font-semibold text-gray-500">Organic / Natural:</span>
              <span className="font-bold">{product.isOrganic ? '🍃 Certified' : 'Standard'}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between py-1 border-b border-gray-200/60">
              <span className="font-semibold text-gray-500">Palm Oil / Vanaspati:</span>
              <span className="font-bold">{product.hasPalmOil ? '❌ Contains Palm Oil' : '✅ Palm Oil Free'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-200/60">
              <span className="font-semibold text-gray-500">Total Additives:</span>
              <span className="font-bold">{product.additives?.length || 0} Additives</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="font-semibold text-gray-500">Energy (Calories):</span>
              <span className="font-bold">{product.nutriments?.energy_kcal_100g || 0} kcal / 100g</span>
            </div>
          </>
        )}
      </div>

    </div>
  );
}
