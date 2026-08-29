import React from 'react';
import { X, History, Trash2, ArrowRight } from 'lucide-react';
import { handleImageError, getProductImage } from '../utils/imageFallback';

export default function HistoryDrawer({ isOpen, onClose, history, onSelectProduct, onClearHistory }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-slideLeft">
        
        {/* Header */}
        <div className="p-5 bg-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold font-outfit">Scan History</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400 space-y-2">
              <History className="w-12 h-12 stroke-1" />
              <p className="text-xs">No scanned products in your history yet.</p>
              <p className="text-[11px] text-gray-400">Scan barcodes to save them here for quick access.</p>
            </div>
          ) : (
            history.map((item, idx) => (
              <div
                key={idx}
                onClick={() => {
                  onSelectProduct(item);
                  onClose();
                }}
                className="p-3 bg-gray-50 hover:bg-emerald-50/60 rounded-2xl border border-gray-100 hover:border-emerald-200 transition-all cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <img 
                    src={item.imageUrl || item.image || getProductImage(item)} 
                    alt={item.name} 
                    onError={(e) => handleImageError(e, item.name, item.category)}
                    className="w-12 h-12 object-cover rounded-xl border bg-white shrink-0" 
                  />
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 group-hover:text-emerald-700 line-clamp-1">{item.name}</h4>
                    <p className="text-[11px] text-gray-400">{item.brand}</p>
                    <span 
                      className="inline-block mt-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded text-white"
                      style={{ backgroundColor: item.scoreDetails?.color || '#10B981' }}
                    >
                      Score: {item.scoreDetails?.score} / 100
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <button
              onClick={onClearHistory}
              className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Trash2 className="w-4 h-4" /> Clear All History
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
