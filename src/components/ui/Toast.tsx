import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'neutral' | 'success';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  return (
    <div className="pointer-events-none fixed top-[calc(3.75rem+env(safe-area-inset-top))] md:top-20 lg:top-5 lg:pl-64 inset-x-0 z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="gupt-nav-glass rounded-full px-4 py-2 flex items-center gap-2 text-xs font-medium text-[#F5F5F7] shadow-xl"
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#30D158] shrink-0 stroke-[2]" />
            ) : (
              <Info className="w-3.5 h-3.5 text-[#DEC492] shrink-0 stroke-[2]" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
