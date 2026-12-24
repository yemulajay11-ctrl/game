import type { ReactNode } from 'react';
import { Button, type ButtonVariant } from './Button';
import { ModalSheet } from './ModalSheet';
import { soundEngine } from '../../utils/sound';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon?: ReactNode;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  confirmButtonId?: string;
  extraAction?: ReactNode;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  icon,
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel,
  confirmVariant = 'danger',
  confirmButtonId,
  extraAction,
}: ConfirmDialogProps) {
  return (
    <ModalSheet open={open} onClose={onClose} maxWidthClass="sm:max-w-sm">
      <div className="text-center space-y-4">
        {icon && (
          <div className="w-12 h-12 mx-auto rounded-2xl bg-white/[0.06] border border-white/[0.09] flex items-center justify-center">
            {icon}
          </div>
        )}

        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-[#F5F5F7]">{title}</h2>
          <p className="text-xs sm:text-sm text-[#989AA3] leading-relaxed">{description}</p>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => {
                soundEngine.play('tap');
                onClose();
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              id={confirmButtonId}
              type="button"
              variant={confirmVariant}
              size="md"
              haptic="medium"
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
          {extraAction}
        </div>
      </div>
    </ModalSheet>
  );
}
