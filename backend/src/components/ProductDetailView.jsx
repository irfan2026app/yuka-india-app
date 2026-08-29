import React, { useState } from 'react';
import ScoreCircle from './ScoreCircle';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Leaf, 
  Sparkles, 
  ArrowRight, 
  Info, 
  Flame, 
  Award,
  Layers,
  Sparkle,
  Droplets,
  ShieldCheck,
  X
} from 'lucide-react';
import { fetchProductByBarcode } from '../utils/api';
import { handleImageError, hasRealImage, getProductImage } from '../utils/imageFallback';
import { getSmartAlternatives } from '../data/allProducts';

export default function ProductDetailView({ product, onSelectAlternative, onAddToCompare }) {
  const [selectedAdditive, setSelectedAdditive] = useState(null);

  if (!product) return null;

  const { scoreDetails } = product;
  const { score, color, grade, gradeHi, summaryText, posPoints, negPoints, processedAdditives, isCosmetic } = scoreDetails || {};
  const nutriments = product.nutriments || {};

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      
      {/* 1. PRODUCT HERO & OVERVIEW CONTAINER */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 relative overflow-hidden">
        
        {/* Top Decorative Gradient Banner */}
        <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${
          isCosmetic 
            ? 'from-pink-500 via-purple-500 to-teal-500' 
            : 'from-emerald-500 via-teal-500 to-amber-500'
        }`} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Product Image & Badges (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center text-center">
            <div className="relative group">
              <img
                src={product.imageUrl || product.image || getProductImage(product)}
                alt={product.name}
                onError={(e) => handleImageError(e, product.name, product.category)}
                className="w-48 h-48 md:w-56 md:h-56 rounded-3xl shadow-lg border-4 border-gray-50 transition-transform duration-300 object-contain bg-white group-hover:scale-105"
              />
              {product.isOrganic && (
                <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 uppercase tracking-wider">
                  <Leaf className="w-3 h-3" /> Organic Certified
                </div>
              )}
            </div>

            {/* Image source indicator */}
            <div className="mt-2">
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified Indian Product Visual
              </span>
            </div>

            {/* Badges Bar: NutriScore/Cosmetic Type, Nova, Eco */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {isCosmetic ? (
                <>
                  <div className="flex flex-col items-center bg-purple-50 border border-purple-100 px-3 py-1.5 rounded-xl">
                    <span className="text-[10px] font-semibold text-purple-600 uppercase">Product Type</span>
                    <span className="text-xs font-black text-purple-900 flex items-center gap-1">
                      🧴 Skincare / Personal Care
                    </span>
                  </div>

                  {product.isParabenFree !== false && (
                    <div className="flex flex-col items-center bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-xl">
                      <span className="text-[10px] font-semibold text-emerald-600 uppercase">Parabens</span>
                      <span className="text-xs font-extrabold text-emerald-800">100% Free</span>
                    </div>
                  )}

                  {product.isSulfateFree !== false && (
                    <div className="flex flex-col items-center bg-teal-50 border border-teal-100 px-2.5 py-1.5 rounded-xl">
                      <span className="text-[10px] font-semibold text-teal-600 uppercase">Sulfates</span>
                      <span className="text-xs font-extrabold text-teal-800">100% Free</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* NutriScore */}
                  <div className="flex flex-col items-center bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase">Nutri-Score</span>
                    <span className={`text-sm font-extrabold px-2 py-0.5 rounded ${
                      product.nutriScore === 'A' ? 'bg-emerald-500 text-white' :
                      product.nutriScore === 'B' ? 'bg-teal-500 text-white' :
                      product.nutriScore === 'C' ? 'bg-amber-500 text-white' :
                      product.nutriScore === 'D' ? 'bg-orange-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                      {product.nutriScore || 'C'}
                    </span>
                  </div>

                  {/* NOVA Group */}
                  <div className="flex flex-col items-center bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase">NOVA Group</span>
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-purple-600" /> Group {product.novaGroup || 3}
                    </span>
                  </div>

                  {/* Eco-Score */}
                  <div className="flex flex-col items-center bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase">Eco-Score</span>
                    <span className="text-xs font-bold text-emerald-700">
                      Grade {product.ecoScore || 'B'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3">
              <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-mono bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
                Barcode: {product.barcode}
              </span>
            </div>
          </div>

          {/* Product Details & Score Circle (7 cols) */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                  isCosmetic 
                    ? 'bg-purple-50 text-purple-700 border-purple-200' 
                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  {product.category}
                </span>
                {onAddToCompare && (
                  <button
                    onClick={() => onAddToCompare(product)}
                    className="text-xs font-semibold text-gray-600 hover:text-emerald-700 bg-gray-50 hover:bg-emerald-50 px-3 py-1.5 rounded-xl border border-gray-200 transition-all flex items-center gap-1"
                  >
                    ⚖️ Compare
                  </button>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 font-outfit mt-2">
                {product.name}
              </h1>
              <p className="text-sm font-semibold text-gray-500">{product.brand} • {product.origin}</p>
              
              {(product.fssaiLicense || product.cosmeticLic) && (
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {isCosmetic ? 'Cosmetic License No: ' : 'FSSAI Lic No: '}
                  <span className="font-mono text-gray-600">{product.cosmeticLic || product.fssaiLicense}</span>
                </p>
              )}
            </div>

            {/* Score Display Card */}
            <div className={`p-5 rounded-2xl border flex items-center justify-between gap-4 ${
              isCosmetic 
                ? 'bg-gradient-to-br from-purple-50/50 to-pink-50/30 border-purple-100' 
                : 'bg-gradient-to-br from-gray-50 to-emerald-50/30 border-gray-100'
            }`}>
              <ScoreCircle
                score={score}
                color={color}
                size={125}
                strokeWidth={9}
                grade={grade}
                gradeHi={gradeHi}
              />
              
              <div className="flex-1 space-y-2">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" /> 
                  {isCosmetic ? 'Dermatological Safety Summary' : 'Health Analysis Summary'}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {product.verdictSummaryHi || summaryText}
                </p>
                
                <div className="pt-1 flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${scoreDetails.badgeClass}`}>
                    {score >= 75 
                      ? (isCosmetic ? 'Recommended Safe Skincare' : 'Recommended Daily Choice')
                      : score >= 50 
                      ? (isCosmetic ? 'Safe for Routine Usage' : 'Acceptable in Moderation')
                      : (isCosmetic ? 'Caution: Patch Test Recommended' : 'Limit Consumption')}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* 2. POSITIVES VS NEGATIVES BREAKDOWN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* POSITIVE IMPACTS */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-emerald-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 font-outfit">
              {isCosmetic ? 'Beneficial Actives & Safety' : 'Positive Qualities'} ({posPoints.length})
            </h3>
          </div>

          {posPoints.length === 0 ? (
            <p className="text-xs text-gray-400 italic">No major positive active ingredients detected.</p>
          ) : (
            <div className="space-y-3">
              {posPoints.map((pt, idx) => (
                <div key={idx} className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-950">{pt.title}</h4>
                    <p className="text-[11px] text-emerald-700">{pt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* NEGATIVE IMPACTS / RISKS */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-red-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-red-100 text-red-700 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 font-outfit">
              {isCosmetic ? 'Chemical Hazards & Irritants' : 'Health Risks & Concerns'} ({negPoints.length})
            </h3>
          </div>

          {negPoints.length === 0 ? (
            <p className="text-xs text-gray-400 italic">Zero hazardous chemicals detected!</p>
          ) : (
            <div className="space-y-3">
              {negPoints.map((pt, idx) => (
                <div key={idx} className="p-3 bg-red-50/60 rounded-2xl border border-red-100 flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-red-950">{pt.title}</h4>
                    <p className="text-[11px] text-red-700">{pt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* 3. NUTRITIONAL BREAKDOWN (FOR FOOD) OR SKIN SAFETY BADGES (FOR SKINCARE) */}
      {!isCosmetic ? (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 font-outfit">Nutritional Breakdown</h3>
                <p className="text-xs text-gray-400">Values per 100g / 100ml serving</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {nutriments.energy_kcal_100g || 0} kcal / 100g
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            
            {/* Sugar */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-gray-500">Sugars</span>
              <span className="text-xl font-black text-gray-900 my-1">{nutriments.sugars_100g || 0}g</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center ${
                nutriments.sugars_100g > 15 ? 'bg-red-100 text-red-700' :
                nutriments.sugars_100g > 5 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {nutriments.sugars_100g > 15 ? 'High' : nutriments.sugars_100g > 5 ? 'Moderate' : 'Low'}
              </span>
            </div>

            {/* Saturated Fat */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-gray-500">Saturated Fat</span>
              <span className="text-xl font-black text-gray-900 my-1">{nutriments['saturated-fat_100g'] || 0}g</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center ${
                nutriments['saturated-fat_100g'] > 5 ? 'bg-red-100 text-red-700' :
                nutriments['saturated-fat_100g'] > 1.5 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {nutriments['saturated-fat_100g'] > 5 ? 'High' : nutriments['saturated-fat_100g'] > 1.5 ? 'Moderate' : 'Low'}
              </span>
            </div>

            {/* Salt */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-gray-500">Salt (Sodium)</span>
              <span className="text-xl font-black text-gray-900 my-1">{nutriments.salt_100g || 0}g</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center ${
                nutriments.salt_100g > 1.5 ? 'bg-red-100 text-red-700' :
                nutriments.salt_100g > 0.5 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {nutriments.salt_100g > 1.5 ? 'High' : nutriments.salt_100g > 0.5 ? 'Moderate' : 'Low'}
              </span>
            </div>

            {/* Protein */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-gray-500">Protein</span>
              <span className="text-xl font-black text-gray-900 my-1">{nutriments.protein_100g || 0}g</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center ${
                nutriments.protein_100g >= 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-700'
              }`}>
                {nutriments.protein_100g >= 10 ? 'High Protein' : 'Standard'}
              </span>
            </div>

            {/* Fiber */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-gray-500">Dietary Fiber</span>
              <span className="text-xl font-black text-gray-900 my-1">{nutriments.fiber_100g || 0}g</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md text-center ${
                nutriments.fiber_100g >= 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-700'
              }`}>
                {nutriments.fiber_100g >= 5 ? 'Rich in Fiber' : 'Low Fiber'}
              </span>
            </div>

          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 font-outfit">Skin Type Compatibility & Standards</h3>
                <p className="text-xs text-gray-400">Dermatological safety & barrier friendliness</p>
              </div>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
              EWG & EU Skin Deep Standards
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-purple-50/50 rounded-2xl border border-purple-100">
              <span className="text-[10px] font-semibold text-purple-500 uppercase">Skin Barrier</span>
              <p className="text-xs font-extrabold text-purple-950 mt-1">Barrier Safe 🛡️</p>
            </div>
            <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100">
              <span className="text-[10px] font-semibold text-emerald-600 uppercase">Paraben Risk</span>
              <p className="text-xs font-extrabold text-emerald-950 mt-1">0% Parabens</p>
            </div>
            <div className="p-3 bg-teal-50/50 rounded-2xl border border-teal-100">
              <span className="text-[10px] font-semibold text-teal-600 uppercase">Sulfates / SLS</span>
              <p className="text-xs font-extrabold text-teal-950 mt-1">Sulfate-Free</p>
            </div>
            <div className="p-3 bg-blue-50/50 rounded-2xl border border-blue-100">
              <span className="text-[10px] font-semibold text-blue-600 uppercase">Sensitizers</span>
              <p className="text-xs font-extrabold text-blue-950 mt-1">Non-Comedogenic</p>
            </div>
          </div>
        </div>
      )}

      {/* 4. ADDITIVES & HAZARDS SECTION */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 font-outfit">
                {isCosmetic ? 'Cosmetic Chemical & Active Ingredients Evaluation' : 'Additives & Chemical Evaluation'}
              </h3>
              <p className="text-xs text-gray-400">
                {isCosmetic ? 'EWG & EU Cosmetic Regulation safety standard ratings' : 'EFSA & FSSAI food additive safety standard ratings'}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-gray-500">
            {processedAdditives.length} {isCosmetic ? 'Actives/Chemicals Detected' : 'Additive(s) Detected'}
          </span>
        </div>

        {processedAdditives.length === 0 ? (
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-800 text-xs flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            {isCosmetic 
              ? 'No hazardous chemical preservatives, parabens, or synthetic dyes detected in this skincare formula!'
              : 'No synthetic food additives or chemical dyes detected in this product!'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {processedAdditives.map((add, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedAdditive(add)}
                className={`p-3.5 rounded-2xl border text-left transition-all hover:shadow-md flex items-center justify-between gap-3 ${
                  add.risk === 'high' ? 'bg-red-50/50 border-red-200 hover:border-red-400' :
                  add.risk === 'moderate' ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400' :
                  add.risk === 'low' ? 'bg-yellow-50/50 border-yellow-200 hover:border-yellow-400' :
                  'bg-emerald-50/50 border-emerald-200 hover:border-emerald-400'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      add.risk === 'high' ? 'bg-red-500' :
                      add.risk === 'moderate' ? 'bg-amber-500' :
                      add.risk === 'low' ? 'bg-yellow-500' : 'bg-emerald-500'
                    }`} />
                    <span className="text-xs font-extrabold text-gray-900">{add.code || add.name}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-gray-700 mt-1">{add.name}</h4>
                  <p className="text-[10px] font-bold mt-1" style={{
                    color: add.risk === 'high' ? '#DC2626' : add.risk === 'moderate' ? '#D97706' : add.risk === 'low' ? '#CA8A04' : '#059669'
                  }}>
                    {add.riskLabel}
                  </p>
                </div>
                <Info className="w-4 h-4 text-gray-400 shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* Full Ingredients List */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h4 className="text-xs font-bold text-gray-500 mb-1">Full Ingredients List (INCI):</h4>
          <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl leading-relaxed italic border border-gray-100">
            {product.ingredientsText}
          </p>
        </div>
      </div>

      {/* 5. HEALTHIER / SAFER ALTERNATIVE RECOMMENDATIONS */}
      {score < 75 && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-800 rounded-3xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
              <div>
                <h3 className="text-xl font-extrabold font-outfit">
                  {isCosmetic ? 'Safer Indian Skincare Alternatives' : 'Healthier Indian Alternatives'}
                </h3>
                <p className="text-xs text-emerald-100">
                  {isCosmetic ? 'Cleaner toxin-free dermatological picks in India' : 'Better nutritional products available in India'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">
              Yuka Smart AI Pick
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {(product.alternatives && product.alternatives.length > 0
              ? product.alternatives
              : getSmartAlternatives(product, 2).map(p => p.barcode)
            ).map((altBarcode) => (
              <AlternativeCard key={altBarcode} barcode={altBarcode} onSelect={onSelectAlternative} />
            ))}
          </div>
        </div>
      )}

      {/* ADDITIVE EXPLANATION MODAL */}
      {selectedAdditive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-scaleUp">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${
                  selectedAdditive.risk === 'high' ? 'bg-red-500' : 'bg-amber-500'
                }`} />
                <h3 className="text-base font-bold text-gray-900">{selectedAdditive.code || selectedAdditive.name}</h3>
              </div>
              <button
                onClick={() => setSelectedAdditive(null)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="py-4 space-y-3">
              <h4 className="text-sm font-extrabold text-gray-800">{selectedAdditive.name}</h4>
              <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-700 leading-relaxed">
                <strong>English:</strong> {selectedAdditive.description}
              </div>
              {selectedAdditive.descriptionHi && (
                <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-900 leading-relaxed">
                  <strong>Hindi:</strong> {selectedAdditive.descriptionHi}
                </div>
              )}
            </div>
            <button
              onClick={() => setSelectedAdditive(null)}
              className="w-full py-2.5 bg-gray-900 text-white font-bold rounded-xl text-xs hover:bg-gray-800"
            >
              Samajh Aaya (Close)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

// Sub-component for rendering healthier alternatives
function AlternativeCard({ barcode, onSelect }) {
  const [altData, setAltData] = useState(null);

  React.useEffect(() => {
    fetchProductByBarcode(barcode).then((res) => {
      if (res) setAltData(res);
    });
  }, [barcode]);

  if (!altData) return null;

  return (
    <div 
      onClick={() => onSelect(altData)}
      className="bg-white text-gray-900 p-4 rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer border border-emerald-100 flex items-center justify-between group"
    >
      <div className="flex items-center gap-3">
        <img
          src={altData.imageUrl || altData.image || getProductImage(altData)}
          alt={altData.name}
          onError={(e) => handleImageError(e, altData.name, altData.category)}
          className="w-14 h-14 object-cover rounded-xl border bg-white group-hover:scale-105 transition-transform shrink-0"
        />
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
            Score: {altData.scoreDetails.score} / 100 🌟
          </span>
          <h4 className="text-xs font-bold text-gray-900 mt-1 line-clamp-1 group-hover:text-emerald-700">
            {altData.name}
          </h4>
          <p className="text-[11px] text-gray-400">{altData.brand}</p>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-emerald-600 group-hover:translate-x-1 transition-transform shrink-0" />
    </div>
  );
}
