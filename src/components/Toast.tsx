import { Sparkles, X } from 'lucide-react';
import type { ToastMessage } from '../types/ctf';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const borderClass =
          toast.tone === 'gold'
            ? 'border-[#D4AF37]/50'
            : toast.tone === 'ember'
              ? 'border-[#C44536]/50'
              : 'border-[#242830]';

        return (
          <div
            key={toast.id}
            className={`modal-panel pointer-events-auto flex items-start justify-between gap-3 rounded-lg border ${borderClass} bg-[#16191F] px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.75)]`}
          >
            <div className="flex items-start gap-2.5">
              {toast.tone === 'gold' && (
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              )}
              <div>
                <p className="font-[family-name:var(--font-heading)] text-xs font-semibold tracking-[0.06em] text-[#EAE6DC]">
                  {toast.title}
                </p>
                {toast.detail && (
                  <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
                    {toast.detail}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-0.5 text-[#85837B] hover:text-[#EAE6DC]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
