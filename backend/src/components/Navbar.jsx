import React, { useState, useEffect, useRef } from 'react';
import { Scan, Scale, History, Search, Lock, X, Sparkles, Home, User, BookOpen } from 'lucide-react';
import { getLiveSuggestions } from '../utils/api';
import { handleImageError, getProductImage } from '../utils/imageFallback';

export default function Navbar({ 
  activePage = 'home',
  setActivePage,
  currentUser,
  onOpenAuth,
  onOpenScanner, 
  onOpenCompare, 
  onOpenHistory, 
  onOpenAdmin,
  onOpenCatalog,
  historyCount, 
  searchBar, 
  setSearchBar, 
  onSearchSubmit,
  onSelectProductBarcode 
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (searchBar && searchBar.trim().length >= 2) {
      const results = getLiveSuggestions(searchBar.trim(), 6);
      setSuggestions(results);
      setIsSuggestOpen(results.length > 0);
    } else {
      setSuggestions([]);
      setIsSuggestOpen(false);
    }
  }, [searchBar]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSuggestOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (barcode) => {
    setIsSuggestOpen(false);
    setSearchBar('');
    if (onSelectProductBarcode) {
      onSelectProductBarcode(barcode);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => setActivePage('home')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <Scan className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-black text-gray-900 tracking-tight font-outfit">Yuka India</h1>
              <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded uppercase tracking-wider">
                PRO 🇮🇳
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">All-India Food &amp; Skincare Score</p>
          </div>
        </div>

        {/* 3 Main Pages Navigation Tabs (Desktop & Tablet) */}
        <nav className="hidden md:flex items-center gap-1 bg-gray-100/80 p-1 rounded-2xl border border-gray-200/50">
          <button
            onClick={() => setActivePage('home')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activePage === 'home'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Home className="w-4 h-4" /> Home
          </button>

          <button
            onClick={() => setActivePage('search')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activePage === 'search'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Search className="w-4 h-4" /> Search (1,149)
          </button>

          <button
            onClick={() => setActivePage('profile')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activePage === 'profile'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <User className="w-4 h-4" /> Profile
          </button>
        </nav>

        {/* Quick Search Bar with Instant Suggestions */}
        <div ref={searchContainerRef} className="hidden lg:flex flex-1 max-w-xs relative mx-2">
          <form onSubmit={onSearchSubmit} className="w-full relative">
            <input
              type="text"
              placeholder="Quick search products / EAN..."
              value={searchBar}
              onChange={(e) => setSearchBar(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setIsSuggestOpen(true);
              }}
              className="w-full pl-8 pr-7 py-2 bg-gray-100/90 hover:bg-gray-100 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 border border-transparent focus:border-emerald-500 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            {searchBar && (
              <button 
                type="button" 
                onClick={() => { setSearchBar(''); setIsSuggestOpen(false); }}
                className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Autocomplete Dropdown */}
          {isSuggestOpen && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fadeIn">
              <div className="p-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Matches ({suggestions.length})
                </span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Quick Tap
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {suggestions.map((p) => (
                  <button
                    key={p.barcode}
                    type="button"
                    onClick={() => handleSelectSuggestion(p.barcode)}
                    className="w-full text-left p-2 hover:bg-emerald-50/60 flex items-center gap-2.5 transition-colors group"
                  >
                    <img
                      src={p.imageUrl || p.image || getProductImage(p)}
                      alt={p.name}
                      onError={(e) => handleImageError(e, p.name, p.category)}
                      className="w-8 h-8 object-contain rounded-lg border border-gray-100 bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-900 truncate group-hover:text-emerald-700">
                          {p.name}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">
                        {p.brand} • {p.isCosmetic ? '🧴 Skincare' : '🥗 Food'}
                      </p>
                    </div>
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                      p.score >= 75 ? 'bg-emerald-100 text-emerald-800' :
                      p.score >= 50 ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {p.score}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Main Scan Button */}
          <button
            onClick={onOpenScanner}
            className="py-2 px-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Scan className="w-4 h-4" />
            <span className="hidden sm:inline">Scan Barcode</span>
          </button>

          {/* Compare Button */}
          <button
            onClick={onOpenCompare}
            className="hidden sm:flex py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-all items-center gap-1 cursor-pointer"
            title="Compare Products Side-by-Side"
          >
            <Scale className="w-4 h-4 text-teal-600" />
            <span>Compare</span>
          </button>

          {/* Admin Panel Button */}
          <button
            onClick={onOpenAdmin}
            className="hidden sm:flex py-2 px-3 bg-violet-50 hover:bg-violet-100 text-violet-900 border border-violet-200 font-bold text-xs rounded-xl transition-all items-center gap-1.5 cursor-pointer"
            title="Admin Panel — Add/manage products"
          >
            <Lock className="w-4 h-4 text-violet-600" />
            <span>Admin</span>
          </button>

          {/* History Drawer Trigger */}
          <button
            onClick={onOpenHistory}
            className="relative p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all cursor-pointer"
            title="Scan History"
          >
            <History className="w-4 h-4" />
            {historyCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {historyCount}
              </span>
            )}
          </button>

          {/* User Account / Login Button */}
          {currentUser ? (
            <button
              onClick={() => setActivePage('profile')}
              className="flex items-center gap-2 py-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 transition-all cursor-pointer shadow-2xs"
            >
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-6 h-6 rounded-full bg-white border border-emerald-300 object-contain"
              />
              <span className="hidden sm:inline max-w-[90px] truncate">{currentUser.name}</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sign In</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
