import { useEffect, useId, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'sm:max-w-md',
  children,
}: ModalSheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            className={`w-full ${maxWidthClass} rounded-t-[28px] sm:rounded-[28px] gupt-nav-glass p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5 max-h-[88dvh] overflow-y-auto overscroll-contain`}
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grabber handle */}
            <div className="sm:hidden w-9 h-1 rounded-full bg-white/20 mx-auto -mt-2 mb-1" />

            {(title || subtitle) && (
              <div className="flex items-start justify-between gap-3">
                <div>
                  {title && (
                    <h2 id={titleId} className="text-xl font-bold text-[#F5F5F7]">
                      {title}
                    </h2>
                  )}
                  {subtitle && <p className="text-xs text-[#989AA3] mt-0.5">{subtitle}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onClose();
                  }}
                  className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#989AA3] hover:text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4 stroke-[2]" />
                </button>
              </div>
            )}

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
