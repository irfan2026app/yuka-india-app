import React from 'react';
import { Home, Search, User, Scan, Scale } from 'lucide-react';

export default function BottomNav({ activePage, setActivePage, onOpenScanner, onOpenCompare }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-gray-100 shadow-lg px-4 py-2 flex items-center justify-around max-w-lg mx-auto sm:rounded-t-3xl sm:border-x">
      
      {/* 1. Home Button */}
      <button
        onClick={() => setActivePage('home')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
          activePage === 'home' 
            ? 'text-emerald-600 font-extrabold scale-105' 
            : 'text-gray-400 hover:text-gray-600 font-semibold'
        }`}
      >
        <div className={`p-1.5 rounded-xl ${activePage === 'home' ? 'bg-emerald-50 text-emerald-600' : ''}`}>
          <Home className="w-5 h-5" />
        </div>
        <span className="text-[10px]">Home</span>
      </button>

      {/* 2. Search Button */}
      <button
        onClick={() => setActivePage('search')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
          activePage === 'search' 
            ? 'text-emerald-600 font-extrabold scale-105' 
            : 'text-gray-400 hover:text-gray-600 font-semibold'
        }`}
      >
        <div className={`p-1.5 rounded-xl ${activePage === 'search' ? 'bg-emerald-50 text-emerald-600' : ''}`}>
          <Search className="w-5 h-5" />
        </div>
        <span className="text-[10px]">Search</span>
      </button>

      {/* Quick Center Scanner Floating Button */}
      <button
        onClick={onOpenScanner}
        className="flex flex-col items-center -mt-5 cursor-pointer group"
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 active:scale-95 transition-all">
          <Scan className="w-6 h-6" />
        </div>
        <span className="text-[10px] font-extrabold text-emerald-700 mt-0.5">Scan</span>
      </button>

      {/* 3. Compare Button */}
      <button
        onClick={onOpenCompare}
        className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all text-gray-400 hover:text-gray-600 font-semibold cursor-pointer"
      >
        <div className="p-1.5 rounded-xl">
          <Scale className="w-5 h-5" />
        </div>
        <span className="text-[10px]">Compare</span>
      </button>

      {/* 4. Profile Button */}
      <button
        onClick={() => setActivePage('profile')}
        className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
          activePage === 'profile' 
            ? 'text-emerald-600 font-extrabold scale-105' 
            : 'text-gray-400 hover:text-gray-600 font-semibold'
        }`}
      >
        <div className={`p-1.5 rounded-xl ${activePage === 'profile' ? 'bg-emerald-50 text-emerald-600' : ''}`}>
          <User className="w-5 h-5" />
        </div>
        <span className="text-[10px]">Profile</span>
      </button>

    </div>
  );
}
