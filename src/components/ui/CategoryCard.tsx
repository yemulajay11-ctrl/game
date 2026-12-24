import { Check } from 'lucide-react';
import { CategoryIcon } from '../CategoryIcon';

interface CategoryCardProps {
  id?: string;
  name: string;
  icon: string;
  subtitle: string;
  isCustom?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function CategoryCard({
  id,
  name,
  icon,
  subtitle,
  isCustom = false,
  selected = false,
  disabled = false,
  onClick,
}: CategoryCardProps) {
  return (
    <button
      id={id}
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[64px] p-3.5 rounded-[20px] border text-left flex items-center gap-3 transition-all duration-150 active:scale-[0.99] ${
        disabled
          ? 'opacity-40 cursor-not-allowed bg-white/[0.02] border-white/[0.05]'
          : selected
          ? 'gupt-glass-champagne border-[#DEC492]/55 cursor-pointer'
          : 'gupt-glass hover:border-white/20 cursor-pointer'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-[11px] shrink-0 flex items-center justify-center transition-colors ${
          selected ? 'bg-[#DEC492]/18 text-[#DEC492]' : 'bg-white/[0.05] text-[#989AA3]'
        }`}
      >
        <CategoryIcon name={icon} className="w-4 h-4 stroke-[1.75]" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#F5F5F7] truncate">{name}</span>
          <span
            className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border transition-colors ${
              selected
                ? 'bg-[#DEC492] border-[#DEC492] text-[#101114]'
                : 'border-white/20 bg-transparent'
            }`}
          >
            {selected && <Check className="w-3 h-3 stroke-[2.75]" />}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#989AA3]">
          <span className="truncate">{subtitle}</span>
          {isCustom && (
            <span className="px-1.5 py-0.5 rounded-[6px] bg-[#B8AFDF]/15 text-[#B8AFDF] text-[10px] font-medium">
              Custom
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
