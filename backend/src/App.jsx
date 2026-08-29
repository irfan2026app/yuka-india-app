import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import ProductDetailView from './components/ProductDetailView';
import SearchPage from './components/SearchPage';
import ProfilePage from './components/ProfilePage';
import BarcodeScannerModal from './components/BarcodeScannerModal';
import CompareModal from './components/CompareModal';
import HistoryDrawer from './components/HistoryDrawer';
import AdminPanel from './components/AdminPanel';
import BarcodeCatalogModal from './components/BarcodeCatalogModal';
import AuthModal from './components/AuthModal';
import { fetchProductByBarcode } from './utils/api';
import { 
  ALL_INDIAN_PRODUCTS, 
  ALL_SKINCARE_PRODUCTS, 
  ALL_FOOD_PRODUCTS, 
  searchIndianProducts 
} from './data/allProducts';
import { Scan, AlertCircle, Sparkles, Search, CheckCircle2, BookOpen } from 'lucide-react';

export default function App() {
  // Navigation: 'home' | 'search' | 'profile'
  const [activePage, setActivePage] = useState('home');

  // User Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('yuka_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [currentProduct, setCurrentProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all'); // 'all', 'skincare', 'food'
  
  // Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareInitialProd, setCompareInitialProd] = useState(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('yuka_auth_user');
    } catch (e) {}
  };

  // History state with localStorage persistence
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('yuka_scan_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [searchBar, setSearchBar] = useState('');

  // Persist history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('yuka_scan_history', JSON.stringify(history.slice(0, 50)));
    } catch (e) {}
  }, [history]);

  // Load default product on mount (e.g. Mamaearth Rice Face Wash)
  useEffect(() => {
    handleFetchProduct('8904417300055');
  }, []);

  const handleFetchProduct = async (barcode) => {
    if (!barcode) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const prod = await fetchProductByBarcode(barcode);
      if (prod) {
        setCurrentProduct(prod);
        // Add to history if unique
        setHistory(prev => {
          const filtered = prev.filter(p => p.barcode !== prod.barcode);
          return [prod, ...filtered];
        });

        // Trigger confetti for high score >= 75
        if (prod.scoreDetails && prod.scoreDetails.score >= 75) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } else {
        setErrorMsg(`Product with barcode "${barcode}" not found in database or live registry.`);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg("Failed to fetch product data. Please check network connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!searchBar.trim()) return;

    const query = searchBar.trim().toLowerCase();
    
    // Check if search matches barcode or product in all Indian database
    const localMatches = searchIndianProducts(query, 1);
    
    if (localMatches && localMatches.length > 0) {
      handleFetchProduct(localMatches[0].barcode);
      setActivePage('home');
    } else {
      handleFetchProduct(query);
      setActivePage('home');
    }
  };

  const handleOpenCompareWithProduct = (prod) => {
    setCompareInitialProd(prod);
    setIsCompareOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans pb-20 sm:pb-12">
      
      {/* NAVBAR */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCatalog={() => setIsCatalogOpen(true)}
        historyCount={history.length}
        searchBar={searchBar}
        setSearchBar={setSearchBar}
        onSearchSubmit={handleSearchSubmit}
        onSelectProductBarcode={(barcode) => {
          handleFetchProduct(barcode);
          setActivePage('home');
        }}
      />

      {/* PAGE CONTENT ROUTER */}
      {activePage === 'search' ? (
        /* 2. SEARCH PAGE */
        <main className="flex-1 w-full">
          <SearchPage 
            onSelectProduct={(barcode) => {
              handleFetchProduct(barcode);
              setActivePage('home');
            }} 
          />
        </main>
      ) : activePage === 'profile' ? (
        /* 3. PROFILE PAGE */
        <main className="flex-1 w-full">
          <ProfilePage 
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
            history={history}
            onClearHistory={() => setHistory([])}
            onSelectProduct={(barcode) => {
              handleFetchProduct(barcode);
              setActivePage('home');
            }}
            onOpenCatalog={() => setIsCatalogOpen(true)}
          />
        </main>
      ) : (
        /* 1. HOME PAGE */
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
          
          {/* QUICK DEMO BANNER / BARCODE PRESETS BAR */}
          <div className="mb-6 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none">
              <Scan className="w-72 h-72 -mr-12 -mt-12" />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Live India Scan Engine 🇮🇳
                  </span>
                  <span className="text-xs text-emerald-300 font-medium">
                    {ALL_INDIAN_PRODUCTS.length}+ Verified Products • Food &amp; Skincare Safety Score (0-100)
                  </span>
                </div>
                <h2 className="text-xl md:text-2xl font-black font-outfit mt-1.5">
                  Scan Indian Food &amp; Skincare Barcodes
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  Tap any real Indian product barcode below or use your camera to analyze chemical hazards (Parabens, Sulfates, Palmolein), food additives, and health scores:
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setIsCatalogOpen(true)}
                  className="py-3 px-4 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-2xl border border-white/20 shadow-md transition-all flex items-center justify-center gap-2 shrink-0 active:scale-95 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-emerald-400" /> 📋 View All 1,149 Barcodes
                </button>

                <button
                  onClick={() => setIsScannerOpen(true)}
                  className="py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 shrink-0 active:scale-95 cursor-pointer"
                >
                  <Scan className="w-4 h-4" /> Open Camera Scanner
                </button>
              </div>
            </div>

            {/* Quick Category Tabs */}
            <div className="mt-5 pt-3.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Category:</span>
                <button
                  onClick={() => setActiveCategoryFilter('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeCategoryFilter === 'all' ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  All Products ({ALL_INDIAN_PRODUCTS.length})
                </button>
                <button
                  onClick={() => setActiveCategoryFilter('skincare')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    activeCategoryFilter === 'skincare' ? 'bg-purple-500 text-white' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  🧴 Skincare ({ALL_SKINCARE_PRODUCTS.length})
                </button>
                <button
                  onClick={() => setActiveCategoryFilter('food')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    activeCategoryFilter === 'food' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  🥗 Food ({ALL_FOOD_PRODUCTS.length})
                </button>
              </div>
            </div>

            {/* Quick Tap Product Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(activeCategoryFilter === 'all' || activeCategoryFilter === 'skincare') && (
                <>
                  <button
                    onClick={() => handleFetchProduct('8904417300055')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8904417300055'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🧴 Mamaearth Face Wash (100/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8906087770023')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8906087770023'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🧪 Minimalist Serum (95/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8904352000089')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8904352000089'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    💧 Cetaphil Cleanser (90/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8908016488017')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8908016488017'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    ☀️ Dot &amp; Key Sunscreen (78/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8906140010012')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8906140010012'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🌿 Lakme Aloe Gel (85/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8901088000055')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8901088000055'
                        ? 'bg-purple-500 text-white border-purple-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🌿 Himalaya Neem Wash (42/100)
                  </button>
                </>
              )}

              {(activeCategoryFilter === 'all' || activeCategoryFilter === 'food') && (
                <>
                  <button
                    onClick={() => handleFetchProduct('8901058000108')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8901058000108'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🍜 Maggi Noodles (28/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8901719134845')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8901719134845'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🍪 Parle-G (38/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8906082440156')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8906082440156'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🥜 Pintola Peanut Butter (92/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8901262010012')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8901262010012'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🧈 Amul Butter (48/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8906007280056')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8906007280056'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🥣 Saffola Oats (78/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8908006880012')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8908006880012'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🍊 Raw Pressery Juice (94/100)
                  </button>

                  <button
                    onClick={() => handleFetchProduct('8901207002010')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      currentProduct?.barcode === '8901207002010'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                    }`}
                  >
                    🍯 Dabur Honey (82/100)
                  </button>
                </>
              )}
            </div>
          </div>

          {/* ERROR ALERT */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-800 text-sm animate-fadeIn">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <div className="flex-1">
                <span className="font-bold">Scan Error: </span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-emerald-600">
              <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
              <span className="text-sm font-bold text-gray-600">
                Analyzing chemical hazards &amp; food safety score...
              </span>
            </div>
          )}

          {/* PRODUCT DETAIL VIEW */}
          {!loading && currentProduct && (
            <ProductDetailView 
              product={currentProduct} 
              onOpenCompare={handleOpenCompareWithProduct}
              onSelectAlternative={(alt) => setCurrentProduct(alt)}
            />
          )}

        </main>
      )}

      {/* FOOTER */}
      <footer className="mt-auto border-t border-gray-200 bg-white py-4 text-xs text-gray-500 hidden sm:block">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scan className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-gray-700">Yuka App India (Food &amp; Skincare)</span>
            <span>• Powered by Open Food Facts &amp; Open Beauty Facts</span>
          </div>
          <span className="text-gray-400">© 2026 Yuka India — All Rights Reserved</span>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <BottomNav
        activePage={activePage}
        setActivePage={setActivePage}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      {/* MODALS */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={(barcode) => {
          handleFetchProduct(barcode);
          setActivePage('home');
        }}
      />

      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        initialProduct={compareInitialProd}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectProduct={(p) => {
          setCurrentProduct(p);
          setActivePage('home');
        }}
        onClearHistory={() => setHistory([])}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      <BarcodeCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        onSelectBarcode={(barcode) => {
          handleFetchProduct(barcode);
          setActivePage('home');
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
