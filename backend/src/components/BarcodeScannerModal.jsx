import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, X, Scan, Keyboard, Sparkles, CheckCircle2, Search, Filter } from 'lucide-react';
import { ALL_INDIAN_PRODUCTS, ALL_SKINCARE_PRODUCTS, ALL_FOOD_PRODUCTS, searchIndianProducts } from '../data/allProducts';
import { handleImageError } from '../utils/imageFallback';

export default function BarcodeScannerModal({ isOpen, onClose, onScanSuccess }) {
  const [activeTab, setActiveTab] = useState('camera'); // 'camera', 'manual', 'presets'
  const [presetCategory, setPresetCategory] = useState('all'); // 'all', 'skincare', 'food'
  const [presetSearch, setPresetSearch] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const scannerRef = useRef(null);

  useEffect(() => {
    let html5QrcodeScanner = null;

    if (isOpen && activeTab === 'camera') {
      const timer = setTimeout(() => {
        try {
          const readerElement = document.getElementById('reader');
          if (!readerElement) return;

          html5QrcodeScanner = new Html5QrcodeScanner(
            "reader",
            {
              fps: 10,
              qrbox: { width: 260, height: 160 },
              aspectRatio: 1.5,
              showTorchButtonIfSupported: true,
              rememberLastUsedCamera: true
            },
            /* verbose= */ false
          );

          html5QrcodeScanner.render(
            (decodedText) => {
              if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(e => console.log(e));
              }
              onScanSuccess(decodedText);
              onClose();
            },
            () => {
              // Ignore standard frame scan errors
            }
          );
          scannerRef.current = html5QrcodeScanner;
        } catch (e) {
          console.error("Camera init error:", e);
          setErrorMsg("Camera access failed. You can use manual barcode entry or select from the Indian presets tab.");
        }
      }, 300);

      return () => clearTimeout(timer);
    }

    return () => {
      if (scannerRef.current) {
        try {
          scannerRef.current.clear().catch(err => console.log(err));
        } catch (e) {
          console.log(e);
        }
        scannerRef.current = null;
      }
    };
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScanSuccess(manualCode.trim());
    onClose();
  };

  const handleSelectPreset = (code) => {
    onScanSuccess(code);
    onClose();
  };

  // Filter presets
  let baseList = ALL_INDIAN_PRODUCTS;
  if (presetCategory === 'skincare') baseList = ALL_SKINCARE_PRODUCTS;
  if (presetCategory === 'food') baseList = ALL_FOOD_PRODUCTS;

  if (presetSearch.trim()) {
    const q = presetSearch.trim().toLowerCase();
    baseList = baseList.filter(
      p =>
        p.barcode.includes(q) ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
    );
  }

  const displayedPresets = baseList.slice(0, 60);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-gray-100">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scan className="w-6 h-6 animate-pulse" />
            <h2 className="text-xl font-bold font-outfit">Indian Barcode Scanner</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-100 bg-gray-50 p-1.5 gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'camera'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Camera className="w-4 h-4" /> Camera Scanner
          </button>

          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'manual'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Keyboard className="w-4 h-4" /> Type Barcode
          </button>

          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'presets'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" /> All-India Presets ({ALL_INDIAN_PRODUCTS.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {/* CAMERA TAB */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 min-h-[260px] flex items-center justify-center border-2 border-dashed border-emerald-500/40">
                <div id="reader" className="w-full"></div>
              </div>
              <p className="text-xs text-center text-gray-500 font-medium">
                Align any Indian product barcode (890 EAN-13) inside the frame to analyze instantly.
              </p>
              {errorMsg && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs text-center font-medium">
                  {errorMsg}
                </div>
              )}
            </div>
          )}

          {/* MANUAL TAB */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4 py-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Enter 13-Digit EAN-13 Barcode or Product Name:
                </label>
                <input
                  type="text"
                  placeholder="e.g. 8904417300055 or Maggi or Mamaearth"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-mono"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Scan className="w-4 h-4" /> Analyze Product Score
              </button>
            </form>
          )}

          {/* PRESETS TAB */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              {/* Category Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-full sm:w-auto">
                  <button
                    onClick={() => setPresetCategory('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      presetCategory === 'all' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    All ({ALL_INDIAN_PRODUCTS.length})
                  </button>
                  <button
                    onClick={() => setPresetCategory('skincare')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      presetCategory === 'skincare' ? 'bg-purple-500 text-white shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    🧴 Skincare ({ALL_SKINCARE_PRODUCTS.length})
                  </button>
                  <button
                    onClick={() => setPresetCategory('food')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      presetCategory === 'food' ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    🥗 Food ({ALL_FOOD_PRODUCTS.length})
                  </button>
                </div>

                <div className="relative w-full sm:w-48">
                  <input
                    type="text"
                    placeholder="Filter products..."
                    value={presetSearch}
                    onChange={(e) => setPresetSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-gray-100 rounded-xl text-xs outline-none focus:bg-white focus:ring-1 focus:ring-emerald-500"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
                </div>
              </div>

              {/* Product Presets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {displayedPresets.map((prod) => (
                  <button
                    key={prod.barcode}
                    onClick={() => handleSelectPreset(prod.barcode)}
                    className="text-left p-2.5 bg-gray-50 hover:bg-emerald-50/60 rounded-2xl border border-gray-100 hover:border-emerald-300 transition-all flex items-center gap-3 group"
                  >
                    <img
                      src={prod.imageUrl || prod.image}
                      alt={prod.name}
                      onError={(e) => handleImageError(e, prod.name, prod.category)}
                      className="w-11 h-11 object-cover rounded-xl border border-gray-200 group-hover:scale-105 transition-transform shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                          prod.isCosmetic ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {prod.isCosmetic ? 'Skincare' : 'Food'}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 truncate">{prod.barcode}</span>
                      </div>
                      <h4 className="text-xs font-bold text-gray-900 truncate mt-0.5 group-hover:text-emerald-700">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 truncate">{prod.brand}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
