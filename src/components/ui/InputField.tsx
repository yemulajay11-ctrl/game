import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
  error?: string;
}

export function InputField({
  leadingIcon,
  error,
  className = '',
  ...rest
}: InputFieldProps) {
  return (
    <div className="w-full space-y-1">
      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="absolute left-3.5 text-[#989AA3] pointer-events-none flex items-center">
            {leadingIcon}
          </span>
        )}
        <input
          className={`w-full min-h-[44px] ${
            leadingIcon ? 'pl-10 pr-3.5' : 'px-3.5'
          } py-2.5 rounded-[12px] bg-[#101114]/75 border ${
            error ? 'border-[#FF453A]/60' : 'border-white/[0.1]'
          } focus:border-[#B8AFDF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/60 transition-colors ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs text-[#FF6961]">{error}</p>}
    </div>
  );
}
