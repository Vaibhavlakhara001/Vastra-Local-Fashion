import React from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useMarketplace();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-950 text-emerald-50'
              : toast.type === 'error'
              ? 'border-maroon-600 bg-maroon-800 text-white'
              : 'border-charcoal-700 bg-charcoal-900 text-cream-50'
          }`}
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          {toast.type === 'error' && <XCircle className="h-4 w-4 shrink-0 text-red-300" />}
          {toast.type === 'info' && <Info className="h-4 w-4 shrink-0 text-terracotta-200" />}
          <span className="flex-1 text-xs font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
