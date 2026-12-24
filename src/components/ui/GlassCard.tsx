import type { HTMLAttributes, ReactNode } from 'react';

export type GlassVariant = 'default' | 'elevated' | 'champagne' | 'lavender' | 'danger';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  default: 'gupt-glass',
  elevated: 'gupt-glass-elevated',
  champagne: 'gupt-glass-champagne',
  lavender: 'gupt-glass-lavender',
  danger: 'gupt-glass-danger',
};

const PADDING_CLASSES: Record<NonNullable<GlassCardProps['padding']>, string> = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-6 sm:p-8',
};

export function GlassCard({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}: GlassCardProps) {
  return (
    <div
      className={`rounded-[24px] ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
