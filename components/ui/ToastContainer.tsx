'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';

export function ToastContainer() {
  const { toasts, dismissToast } = useStudioWorkspace();

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-6rem)] sm:w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto rounded-xl bg-[#263344] dark:bg-[#1E293B] text-white border border-white/15 px-4 py-3 shadow-xl flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#F37021] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-snug">{toast.message}</div>
                {toast.detail && (
                  <div className="mt-0.5 text-[11px] font-mono-tabular text-slate-300 truncate">
                    {toast.detail}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Đóng thông báo"
              className="text-slate-400 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
