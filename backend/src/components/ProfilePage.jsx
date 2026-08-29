import React, { useState, useEffect } from 'react';
import { 
  User, 
  ShieldCheck, 
  AlertTriangle, 
  Heart, 
  Flame, 
  Settings, 
  Trash2, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Sliders, 
  Globe, 
  Code2, 
  Zap, 
  Award,
  BookOpen,
  LogOut,
  LogIn,
  Mail
} from 'lucide-react';
import { ALL_INDIAN_PRODUCTS } from '../data/allProducts';

export default function ProfilePage({ 
  currentUser, 
  onOpenAuth, 
  onLogout, 
  history = [], 
  onClearHistory, 
  onSelectProduct, 
  onOpenCatalog 
}) {
  // Dietary and chemical preference toggles
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('yuka_user_preferences');
      return saved ? JSON.parse(saved) : {
        avoidPalmOil: true,
        avoidParabens: true,
        avoidSulfates: true,
        avoidSyntheticDyes: true,
        diabeticFriendly: false,
        pureVegetarian: false,
        language: 'hinglish'
      };
    } catch {
      return {
        avoidPalmOil: true,
        avoidParabens: true,
        avoidSulfates: true,
        avoidSyntheticDyes: true,
        diabeticFriendly: false,
        pureVegetarian: false,
        language: 'hinglish'
      };
    }
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('yuka_user_preferences', JSON.stringify(preferences));
    } catch (e) {}
  }, [preferences]);

  const togglePref = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  // Compute stats from history
  const totalScans = history.length;
  const healthyScans = history.filter(p => (p.scoreDetails?.score || p.score || 0) >= 75).length;
  const riskyScans = history.filter(p => (p.scoreDetails?.score || p.score || 0) < 50).length;
  const avgScore = totalScans > 0 
    ? Math.round(history.reduce((sum, p) => sum + (p.scoreDetails?.score || p.score || 0), 0) / totalScans)
    : 85;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 animate-fadeIn">
      
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5 relative z-10">
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            {/* Avatar */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-1 shadow-lg shadow-emerald-500/30 flex items-center justify-center shrink-0">
              {currentUser?.avatar ? (
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name} 
                  className="w-full h-full rounded-2xl bg-white object-contain"
                />
              ) : (
                <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-emerald-400">
                  <User className="w-10 h-10 sm:w-12 sm:h-12" />
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                <Award className="w-3.5 h-3.5" /> {currentUser?.plan || 'Guest Consumer'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-outfit">
                {currentUser?.name || 'Guest User'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {currentUser?.email ? (
                  <span className="flex items-center gap-1 justify-center sm:justify-start">
                    <Mail className="w-3.5 h-3.5 text-emerald-400" /> {currentUser.email}
                  </span>
                ) : (
                  'Sign in with your email to sync your health scans across devices'
                )}
              </p>
            </div>
          </div>

          {/* Auth Action Button */}
          <div className="shrink-0">
            {currentUser ? (
              <button
                onClick={onLogout}
                className="px-4 py-2.5 bg-white/10 hover:bg-red-500/20 text-white hover:text-red-300 border border-white/20 hover:border-red-400/40 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Log Out
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Sign In with Email
              </button>
            )}
          </div>

        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <span className="text-xs font-semibold text-gray-500">Total Scans</span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black text-gray-900 font-outfit">{totalScans}</span>
            <span className="text-xs text-gray-400 ml-1">Products</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">1,149 in database</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <span className="text-xs font-semibold text-gray-500">Healthy Choices</span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600 font-outfit">{healthyScans}</span>
            <span className="text-xs text-emerald-700 ml-1">Safe (75+)</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold">Clean formulation</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <span className="text-xs font-semibold text-gray-500">Hazards Avoided</span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black text-red-500 font-outfit">{riskyScans}</span>
            <span className="text-xs text-red-600 ml-1">Poor (&lt;50)</span>
          </div>
          <span className="text-[10px] text-red-600 font-bold">Toxic chemicals flagged</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <span className="text-xs font-semibold text-gray-500">Average Safety Score</span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black text-teal-600 font-outfit">{avgScore}</span>
            <span className="text-xs text-gray-400 ml-1">/100</span>
          </div>
          <span className="text-[10px] text-teal-700 font-bold">Health wellness index</span>
        </div>
      </div>

      {/* Health & Chemical Allergy Alert Preferences */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 font-outfit">Chemical &amp; Dietary Health Preferences</h2>
              <p className="text-xs text-gray-400">Yuka will prioritize warning you when these ingredients are detected</p>
            </div>
          </div>
          {savedSuccess && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-xl animate-fadeIn">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        <div className="divide-y divide-gray-100">
          
          {/* Palm Oil */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Avoid Palm Oil &amp; Hydrogenated Fat (Palmolein)</h3>
              <p className="text-xs text-gray-400">High saturated fat used in packaged Indian chips, namkeens and biscuits.</p>
            </div>
            <button
              onClick={() => togglePref('avoidPalmOil')}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.avoidPalmOil ? 'bg-emerald-500' : 'bg-gray-200'
              }`}
            >
              <div className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform ${
                preferences.avoidPalmOil ? 'translate-x-5.5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Parabens & Sulfates */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Avoid Toxic Parabens &amp; Endocrine Disruptors</h3>
              <p className="text-xs text-gray-400">Flag Methylparaben, Propylparaben and chemical preservatives in skincare.</p>
            </div>
            <button
              onClick={() => togglePref('avoidParabens')}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.avoidParabens ? 'bg-purple-600' : 'bg-gray-200'
              }`}
            >
              <div className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform ${
                preferences.avoidParabens ? 'translate-x-5.5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Sulfates */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Avoid Harsh Sulfates (SLS / SLES)</h3>
              <p className="text-xs text-gray-400">Flag harsh foaming agents in shampoos, face washes, and body cleansers.</p>
            </div>
            <button
              onClick={() => togglePref('avoidSulfates')}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.avoidSulfates ? 'bg-purple-600' : 'bg-gray-200'
              }`}
            >
              <div className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform ${
                preferences.avoidSulfates ? 'translate-x-5.5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Synthetic Dyes */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Avoid Synthetic Food Colors &amp; Dyes</h3>
              <p className="text-xs text-gray-400">Flag E102 Tartrazine, Sunset Yellow E110, and Caramel IV colors.</p>
            </div>
            <button
              onClick={() => togglePref('avoidSyntheticDyes')}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.avoidSyntheticDyes ? 'bg-emerald-500' : 'bg-gray-200'
              }`}
            >
              <div className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform ${
                preferences.avoidSyntheticDyes ? 'translate-x-5.5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Low Sugar */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Diabetic / Low Sugar Mode</h3>
              <p className="text-xs text-gray-400">Highlight high added sugars and high glycemic sweeteners in foods.</p>
            </div>
            <button
              onClick={() => togglePref('diabeticFriendly')}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                preferences.diabeticFriendly ? 'bg-amber-500' : 'bg-gray-200'
              }`}
            >
              <div className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform ${
                preferences.diabeticFriendly ? 'translate-x-5.5' : 'translate-x-0'
              }`} />
            </button>
          </div>

        </div>
      </div>

      {/* Tech Stack & App Information Box */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-3xl p-6 border border-emerald-100">
        <div className="flex items-center gap-2 mb-3">
          <Code2 className="w-5 h-5 text-emerald-700" />
          <h3 className="text-base font-bold text-emerald-950 font-outfit">App Technology &amp; Architecture Details</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-emerald-900">
          <div className="p-3 bg-white/80 rounded-2xl border border-emerald-200/60">
            <span className="font-bold block text-emerald-950">💻 Language &amp; Frontend</span>
            <span className="text-emerald-700">React 18 • JavaScript (ES6+) • JSX • Tailwind CSS</span>
          </div>
          <div className="p-3 bg-white/80 rounded-2xl border border-emerald-200/60">
            <span className="font-bold block text-emerald-950">⚡ Build System</span>
            <span className="text-emerald-700">Vite v6 Bundler (Lightning fast HMR)</span>
          </div>
          <div className="p-3 bg-white/80 rounded-2xl border border-emerald-200/60">
            <span className="font-bold block text-emerald-950">📊 Indian Database</span>
            <span className="text-emerald-700">1,149+ Products • FSSAI &amp; EWG Health Score</span>
          </div>
        </div>
      </div>

      {/* History Actions & Directory Link */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Manage Stored Scan History</h3>
          <p className="text-xs text-gray-400">You have {history.length} saved products in your local storage.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={onOpenCatalog}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" /> Barcode Directory (1,149)
          </button>

          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-red-200"
            >
              <Trash2 className="w-4 h-4" /> Clear History
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
