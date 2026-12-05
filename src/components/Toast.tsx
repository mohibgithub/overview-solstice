import React from 'react';
import { CheckIcon, CloseIcon } from './Icons';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 glass-popover rounded-2xl px-4 py-3 flex items-center gap-3 max-w-sm"
    >
      <span className="w-6 h-6 rounded-full bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
        <CheckIcon className="w-3.5 h-3.5" />
      </span>
      <span className="text-sm font-medium text-[#1c1512] dark:text-white">
        {message}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-[#736155] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white ml-1"
      >
        <CloseIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
