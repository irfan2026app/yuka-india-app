import React from 'react';
import { X, Code, Database, Camera, Award, Smartphone, CheckCircle, Zap, ShieldAlert, ChevronRight } from 'lucide-react';

export default function DeveloperGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[88vh] overflow-hidden flex flex-col border border-gray-100">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
              <Code className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <h2 className="text-xl font-black font-outfit">How to Make a Yuka App in India 🇮🇳</h2>
              <p className="text-xs text-amber-100">Complete Developer Guide & Architecture Blueprint</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-gray-800 text-sm">
          
          {/* Executive Summary */}
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
            <h3 className="font-bold text-amber-900 text-base mb-1 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-600" /> Yuka App Kaise Banaye (Overview)
            </h3>
            <p className="text-xs text-amber-800 leading-relaxed">
              Yuka jaisa app banane ke liye aapko 3 main cheezon ki zaroorat hoti hai: 
              <strong> 1. Barcode Camera Scanner</strong> (Mobile/Web Camera), 
              <strong> 2. Product Database & Open Food Facts API</strong> (Barcode se product & ingredients nikalne ke liye), aur 
              <strong> 3. Health Scoring Engine (0-100 Score Math)</strong> jo Sugar, Saturated Fat, Sodium, aur Additives ke base par score calculate karta hai.
            </p>
          </div>

          {/* STEP 1: DATABASE */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2 font-outfit">
              <Database className="w-5 h-5 text-emerald-600" /> Step 1: Indian Product & Barcode Data Kahan Se Milega?
            </h3>
            <div className="space-y-2 pl-2">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <h4 className="font-bold text-xs text-emerald-700">1. Open Food Facts India API (Free & Open Source)</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Duniyabhar ke 30 lakh+ aur India ke hazaron packaged products Open Food Facts dataset par available hain.
                  Endpoint: <code className="bg-gray-200 px-1 py-0.5 rounded text-[11px] font-mono">https://world.openfoodfacts.org/api/v2/product/[BARCODE].json</code>
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <h4 className="font-bold text-xs text-emerald-700">2. Custom Indian Product Crowdsourcing (FSSAI Integration)</h4>
                <p className="text-xs text-gray-600 mt-1">
                  India mein Maggi, Amul, Parle-G, Lay's, Haldiram jaise local brands ke data ke liye aap user-submitted photos (OCR Scanner) se ingredients extract kar sakte hain aur FSSAI license lookup connect kar sakte hain.
                </p>
              </div>
            </div>
          </div>

          {/* STEP 2: BARCODE SCANNER */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2 font-outfit">
              <Camera className="w-5 h-5 text-blue-600" /> Step 2: Barcode Scanning Technology
            </h3>
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-2">
              <p className="text-xs text-gray-700">
                Packaged items par standard <strong>EAN-13</strong> ya <strong>UPC-A</strong> barcode hote hain.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="bg-white p-2.5 rounded-xl border border-blue-100 text-xs">
                  <strong>React Native (Mobile App):</strong> Use <code className="text-blue-600 font-mono">expo-camera</code> or <code className="text-blue-600 font-mono">react-native-vision-camera</code> with barcodeTypes: ['ean13', 'upc_a'].
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-blue-100 text-xs">
                  <strong>Web App (Browser):</strong> Use <code className="text-blue-600 font-mono">html5-qrcode</code> or <code className="text-blue-600 font-mono">@zxing/library</code> for real-time video stream scanning.
                </div>
              </div>
            </div>
          </div>

          {/* STEP 3: SCORE FORMULA */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2 font-outfit">
              <Award className="w-5 h-5 text-purple-600" /> Step 3: Yuka 0 to 100 Score Calculation Formula
            </h3>
            <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-purple-950 border-b border-purple-200 pb-2">
                <span>Score Breakdown</span>
                <span>Max Points</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>1. Nutritional Quality (Sugar, Sat Fat, Sodium vs Fiber & Protein)</span>
                <span className="font-bold text-purple-700">60 Points</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>2. Hazardous Additives Penalty (E621 MSG, E102 Tartrazine, Palm Oil)</span>
                <span className="font-bold text-purple-700">30 Points</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>3. Organic & Non-GMO Certification Bonus</span>
                <span className="font-bold text-purple-700">10 Points</span>
              </div>
            </div>
          </div>

          {/* STEP 4: TECH STACK & CODE structure */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2 font-outfit">
              <Smartphone className="w-5 h-5 text-teal-600" /> Step 4: Recommended Tech Stack for India
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="font-bold text-teal-700 block">Frontend Mobile App</span>
                <span className="text-gray-600">React Native / Expo (Cross-platform Android & iOS)</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="font-bold text-teal-700 block">Backend Server</span>
                <span className="text-gray-600">Node.js (Express / Fastify) or Python FastAPI</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="font-bold text-teal-700 block">Database</span>
                <span className="text-gray-600">PostgreSQL (with Redis for barcode API caching)</span>
              </div>
            </div>
          </div>

          {/* STEP 5: MONETIZATION */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2 font-outfit">
              <Zap className="w-5 h-5 text-amber-500" /> Step 5: Monetization & Business Model in India
            </h3>
            <ul className="list-disc pl-5 text-xs text-gray-600 space-y-1">
              <li><strong>Freemium Subscription:</strong> Free 10 scans/day, Premium ₹99/month for unlimited scans, offline database, and personal allergy alerts (Gluten, Lactose, Diabetic warnings).</li>
              <li><strong>Affiliate Healthy E-commerce:</strong> When a low-score product is scanned (e.g. Maggi score 28), recommend healthy alternatives with direct buy links on Blinkit, Instamart, or Zepto.</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">
              Check workspace <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">mobile-rn-code/</code> folder for React Native code!
            </span>
            <button
              onClick={onClose}
              className="py-2.5 px-6 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              Got It! (Samajh Aaya)
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
