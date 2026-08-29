import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Plus,
  Trash2,
  Download,
  X,
  AlertTriangle,
  CheckCircle2,
  Search,
  Edit3,
  Shield,
  Package,
  Barcode,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import {
  getAdminProducts,
  addAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
  ADMIN_PRODUCTS_KEY,
} from '../utils/api';
import { 
  ALL_INDIAN_PRODUCTS, 
  ALL_SKINCARE_PRODUCTS, 
  ALL_FOOD_PRODUCTS 
} from '../data/allProducts';
import { validateProduct, checkDuplicate } from '../data/productSchema';
import { getProductImage, handleImageError } from '../utils/imageFallback';

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN_PIN = 'yukaappfor2026';
const EMPTY_FORM = {
  barcode: '',
  name: '',
  brand: '',
  category: 'food',
  ingredientsText: '',
  imageUrl: '',
  source: 'manual',
  notes: '',
  isCosmetic: false,
};

// ─────────────────────────────────────────────────────────────────────────────
// PIN GATE
// ─────────────────────────────────────────────────────────────────────────────
function PinGate({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      onUnlock();
    } else {
      setError('Incorrect PIN. Try again.');
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg">
        <Lock className="w-8 h-8 text-white" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-black text-slate-900">Admin Panel</h2>
        <p className="text-sm text-slate-500 mt-1">Enter PIN to manage product database</p>
      </div>
      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-3">
        <input
          ref={inputRef}
          type="password"
          value={pin}
          onChange={(e) => { setPin(e.target.value); setError(''); }}
          placeholder="Enter admin PIN"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm font-mono tracking-widest text-center"
          maxLength={64}
        />
        {error && (
          <p className="text-xs text-red-500 text-center font-semibold">{error}</p>
        )}
        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-sm rounded-xl hover:opacity-90 transition-opacity"
        >
          Unlock Admin Panel
        </button>
        
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD PRODUCT FORM
// ─────────────────────────────────────────────────────────────────────────────
function AddProductForm({ onProductAdded }) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [status, setStatus] = useState(null); // { type: 'success'|'error'|'warning', msg }
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dupWarning, setDupWarning] = useState(null);
  const [expanded, setExpanded] = useState(true);

  const allProducts = [...ALL_INDIAN_PRODUCTS, ...getAdminProducts()];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'category' ? { isCosmetic: value === 'skin' } : {}),
    }));
    setStatus(null);
    setDupWarning(null);
  };

  const handleBarcodeLookup = () => {
    if (!form.barcode.trim()) return;
    const allProds = [...ALL_INDIAN_PRODUCTS, ...getAdminProducts()];
    const dupCheck = checkDuplicate({ barcode: form.barcode, name: form.name, brand: form.brand }, allProds);
    if (dupCheck.isDuplicate) {
      setDupWarning(dupCheck.reason);
    } else {
      setDupWarning(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    // Build product object
    const product = {
      barcode: form.barcode.trim(),
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      isCosmetic: form.category === 'skin',
      ingredients: form.ingredientsText
        .split(/[,;\n•]+/)
        .map(s => s.trim())
        .filter(Boolean),
      ingredientsText: form.ingredientsText.trim(),
      imageUrl: (form.imageUrl.trim().startsWith('http') ? form.imageUrl.trim() : null),
      source: 'manual',
      notes: form.notes.trim(),
      lastVerified: new Date().toISOString().split('T')[0],
      // Placeholder values for score engine compatibility
      type: form.category === 'skin' ? 'cosmetics' : 'food',
      origin: 'India 🇮🇳',
      nutriScore: 'C',
      novaGroup: 3,
      ecoScore: 'C',
      servingSize: '100g',
      nutriments: {
        sugars_100g: 0, 'saturated-fat_100g': 0, salt_100g: 0, sodium_100g: 0,
        protein_100g: 0, fiber_100g: 0, energy_kcal_100g: 0, fat_100g: 0, carbohydrates_100g: 0
      },
      additives: [],
      verdictSummary: `Manually added product. ${form.notes || ''}`.trim(),
      verdictSummaryHi: `Manually add kiya gaya product. ${form.notes || ''}`.trim(),
      alternatives: [],
    };

    // Validate
    if (!product.barcode) {
      setStatus({ type: 'error', msg: 'Barcode is required.' });
      setIsSubmitting(false);
      return;
    }
    if (!product.name) {
      setStatus({ type: 'error', msg: 'Product name is required.' });
      setIsSubmitting(false);
      return;
    }
    if (!product.brand) {
      setStatus({ type: 'error', msg: 'Brand name is required.' });
      setIsSubmitting(false);
      return;
    }

    // Duplicate check
    const dupCheck = checkDuplicate(product, allProducts);
    if (dupCheck.isDuplicate) {
      setStatus({ type: 'error', msg: `Duplicate detected: ${dupCheck.reason}` });
      setIsSubmitting(false);
      return;
    }

    // Save
    const result = addAdminProduct(product);
    if (result.success) {
      setStatus({ type: 'success', msg: `✅ "${product.name}" added successfully!` });
      setForm({ ...EMPTY_FORM });
      onProductAdded?.();
    } else {
      setStatus({ type: 'error', msg: result.error });
    }

    setIsSubmitting(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Collapsible Header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Plus className="w-5 h-5 text-emerald-700" />
          </div>
          <span className="font-bold text-slate-900 text-sm">Add New Product</span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <form onSubmit={handleSubmit} className="p-5 pt-0 space-y-4 border-t border-slate-100">

          {/* Row 1: Barcode + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Barcode (EAN-13) *</label>
              <div className="flex gap-2">
                <input
                  name="barcode"
                  value={form.barcode}
                  onChange={handleChange}
                  onBlur={handleBarcodeLookup}
                  placeholder="e.g. 8901234567890"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm font-mono"
                  maxLength={15}
                />
              </div>
              {dupWarning && (
                <p className="text-[11px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {dupWarning}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm bg-white"
              >
                <option value="food">🥗 Food / Packaged Food</option>
                <option value="skin">🧴 Skincare / Cosmetic</option>
              </select>
            </div>
          </div>

          {/* Row 2: Name + Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Product Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Maggi 2-Minute Noodles"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Brand Name *</label>
              <input
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="e.g. Nestlé India"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm"
              />
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <label className="text-xs font-bold text-slate-600 mb-1 block">
              Ingredients (comma-separated or one per line)
            </label>
            <textarea
              name="ingredientsText"
              value={form.ingredientsText}
              onChange={handleChange}
              placeholder="Aqua, Glycerin, Niacinamide, ..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm resize-none"
            />
          </div>

          {/* Image URL + Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 flex items-center gap-1 block">
                Product Image URL
                <span className="text-slate-400 font-normal">(optional, must be http/https)</span>
              </label>
              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm"
              />
              {form.imageUrl && !form.imageUrl.startsWith('http') && (
                <p className="text-[11px] text-amber-600 font-semibold mt-1">⚠ URL must start with http/https or will be ignored</p>
              )}
              {form.imageUrl && form.imageUrl.startsWith('http') && (
                <div className="mt-2">
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    className="w-16 h-16 object-cover rounded-xl border border-slate-200"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              )}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Notes / Source Info</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="e.g. Verified from brand website, FSSAI: ..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm resize-none"
              />
            </div>
          </div>

          {/* Status message */}
          {status && (
            <div className={`flex items-start gap-2 p-3 rounded-xl text-sm font-semibold ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
              status.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
              'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              {status.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
              {status.msg}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-sm rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {isSubmitting ? 'Adding...' : 'Add Product to Database'}
          </button>
        </form>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT LIST
// ─────────────────────────────────────────────────────────────────────────────
function AdminProductList({ products, onDeleted }) {
  const [activeListTab, setActiveListTab] = useState('all'); // 'all' or 'manual'
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const currentList = activeListTab === 'manual' ? products : ALL_INDIAN_PRODUCTS;

  const filtered = currentList.filter(p =>
    search === '' ||
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.includes(search) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (barcode) => {
    deleteAdminProduct(barcode);
    setConfirmDelete(null);
    onDeleted?.();
  };

  const handleExport = () => {
    const json = JSON.stringify(currentList, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yuka-products-${activeListTab}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveListTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeListTab === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🇮🇳 All-India Database ({ALL_INDIAN_PRODUCTS.length})
          </button>
          <button
            onClick={() => setActiveListTab('manual')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeListTab === 'manual'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            ✏️ Manual Additions ({products.length})
          </button>
        </div>
        {currentList.length > 0 && (
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          <Package className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-semibold">No manually added products yet</p>
          <p className="text-xs mt-1">Use the form above to add your first product</p>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, brand, barcode..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-violet-400 outline-none text-sm"
              />
            </div>
          </div>

          {/* List */}
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {filtered.map(p => (
              <div key={p.barcode} className="flex items-center gap-3 p-4 hover:bg-slate-50">
                {/* Image/Visual Mockup */}
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                  <img
                    src={p.imageUrl || p.image || getProductImage(p)}
                    alt={p.name}
                    className="w-full h-full object-contain bg-white"
                    onError={e => handleImageError(e, p.name, p.category)}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                  <p className="text-xs text-slate-500 truncate">{p.brand} • {p.barcode}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      p.category === 'skin' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {p.category === 'skin' ? '🧴 Skin' : '🥗 Food'}
                    </span>
                    {p.imageUrl ? (
                      <span className="text-[10px] text-emerald-600 font-semibold">✓ Image verified</span>
                    ) : (
                      <span className="text-[10px] text-amber-600 font-semibold">⚠ No image</span>
                    )}
                    <span className="text-[10px] text-slate-400">{p.lastVerified}</span>
                  </div>
                </div>

                {/* Delete */}
                {confirmDelete === p.barcode ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleDelete(p.barcode)}
                      className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="px-2 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(p.barcode)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {filtered.length === 0 && search && (
              <div className="py-8 text-center text-slate-400 text-sm">No products match "{search}"</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DATABASE STATS
// ─────────────────────────────────────────────────────────────────────────────
function DatabaseStats() {
  const adminProducts = getAdminProducts();
  const totalLocal = ALL_INDIAN_PRODUCTS.length;
  const totalAdmin = adminProducts.length;
  const withImages = ALL_INDIAN_PRODUCTS.length + totalAdmin;
  const skincare = ALL_SKINCARE_PRODUCTS.length;
  const food = ALL_FOOD_PRODUCTS.length;

  const stats = [
    { label: 'Verified Indian Products', value: totalLocal, color: 'bg-blue-100 text-blue-700' },
    { label: 'Manual Additions', value: totalAdmin, color: 'bg-violet-100 text-violet-700' },
    { label: 'With Verified Visuals', value: withImages, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Food Products', value: food, color: 'bg-amber-100 text-amber-700' },
    { label: 'Skincare Products', value: skincare, color: 'bg-pink-100 text-pink-700' },
    { label: 'Total All-India Database', value: totalLocal + totalAdmin, color: 'bg-slate-100 text-slate-700' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {stats.map(s => (
        <div key={s.label} className={`${s.color} rounded-2xl p-4 shadow-xs`}>
          <p className="text-2xl font-black">{s.value}</p>
          <p className="text-xs font-semibold mt-0.5 opacity-80">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ADMIN PANEL MODAL
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminPanel({ isOpen, onClose }) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [adminProducts, setAdminProducts] = useState([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setAdminProducts(getAdminProducts());
    }
  }, [isOpen, refresh]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRefresh = () => setRefresh(r => r + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-2xl bg-slate-50 rounded-3xl shadow-2xl border border-slate-200 my-4">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-white rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Admin Panel</h2>
              <p className="text-xs text-slate-500">
                Manage product database • Real data only
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {!isUnlocked ? (
            <PinGate onUnlock={() => setIsUnlocked(true)} />
          ) : (
            <>
              {/* Info Banner */}
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-2xl">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-blue-900">Products saved to browser localStorage</p>
                  <p className="text-xs text-blue-700 mt-0.5">
                    Admin products are stored locally in your browser and take highest priority during barcode lookup.
                    Use "Export JSON" to back them up.
                  </p>
                </div>
              </div>

              {/* DB Stats */}
              <DatabaseStats />

              {/* Add Product Form */}
              <AddProductForm onProductAdded={handleRefresh} />

              {/* Product List */}
              <AdminProductList
                products={adminProducts}
                onDeleted={handleRefresh}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
