import { useEffect } from "react";
import { FiCheckCircle, FiX } from "react-icons/fi";

interface SuccessToastProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  autoHideMs?: number;
}

export default function SuccessToast({
  isOpen,
  title = "Pricing Updated",
  message,
  onClose,
  autoHideMs = 3500,
}: SuccessToastProps) {
  useEffect(() => {
    if (!isOpen || autoHideMs <= 0) return;

    const timer = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(timer);
  }, [isOpen, autoHideMs, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#111b19] border border-emerald-500/40 shadow-2xl shadow-black/60 max-w-sm"
    >
      <div className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
        <FiCheckCircle className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-white">{title}</p>
        <p className="text-[11px] text-emerald-300/90 truncate">{message}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
        aria-label="Dismiss success notification"
      >
        <FiX className="w-4 h-4" />
      </button>
    </div>
  );
}
