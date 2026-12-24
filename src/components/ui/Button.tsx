import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { triggerHaptic, type HapticKind } from '../../utils/haptics';

export type ButtonVariant = 'primary' | 'lavender' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  haptic?: HapticKind | false;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-[#E7D0A2] to-[#D4B77E] text-[#101114] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-[1.04]',
  lavender:
    'bg-gradient-to-b from-[#C7BFEA] to-[#AE9FDB] text-[#101114] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-[1.04]',
  secondary:
    'bg-[#22232A]/85 hover:bg-[#2A2B34] border border-white/[0.1] text-[#F5F5F7] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
  danger:
    'bg-[#FF453A] hover:bg-[#FF5B52] text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)]',
  ghost:
    'bg-transparent hover:bg-white/[0.06] text-[#989AA3] hover:text-[#F5F5F7]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-xs rounded-[12px]',
  md: 'min-h-[46px] px-5 py-3 text-sm rounded-[15px]',
  lg: 'min-h-[52px] px-6 py-3.5 text-[15px] rounded-[17px]',
};

export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  haptic = 'light',
  className = '',
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      onClick={(e) => {
        if (!rest.disabled && haptic) {
          triggerHaptic(haptic);
        }
        onClick?.(e);
      }}
      className={`font-semibold tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.985] disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
