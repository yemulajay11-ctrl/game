import { Check, UserX } from 'lucide-react';
import { PlayerAvatar } from './PlayerAvatar';

interface PlayerCardProps {
  id?: string;
  name: string;
  subtitle: string;
  selected?: boolean;
  disabled?: boolean;
  tone?: 'danger' | 'champagne' | 'lavender';
  onClick?: () => void;
}

export function PlayerCard({
  id,
  name,
  subtitle,
  selected = false,
  disabled = false,
  tone = 'danger',
  onClick,
}: PlayerCardProps) {
  const selectedStyles =
    tone === 'danger'
      ? 'gupt-glass-danger border-[#FF6961]/65'
      : tone === 'lavender'
      ? 'gupt-glass-lavender border-[#B8AFDF]/65'
      : 'gupt-glass-champagne border-[#DEC492]/65';

  const checkStyles =
    tone === 'danger'
      ? 'bg-[#FF453A] border-[#FF6961] text-white'
      : tone === 'lavender'
      ? 'bg-[#B8AFDF] border-[#B8AFDF] text-[#101114]'
      : 'bg-[#DEC492] border-[#DEC492] text-[#101114]';

  return (
    <button
      id={id}
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full min-h-[64px] p-3.5 rounded-[18px] border text-left flex items-center justify-between gap-3 transition-all duration-150 active:scale-[0.99] ${
        disabled
          ? 'opacity-40 cursor-not-allowed bg-white/[0.02] border-white/[0.05]'
          : selected
          ? `${selectedStyles} cursor-pointer`
          : 'gupt-glass hover:border-white/20 cursor-pointer'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <PlayerAvatar
          name={name}
          tone={selected ? (tone === 'danger' ? 'danger' : tone) : 'default'}
        />
        <div className="min-w-0">
          <div className="text-sm sm:text-[15px] font-semibold text-[#F5F5F7] truncate">
            {name}
          </div>
          <div className="text-xs text-[#989AA3] truncate">{subtitle}</div>
        </div>
      </div>

      {disabled ? (
        <UserX className="w-4 h-4 text-[#989AA3] shrink-0 stroke-[1.75]" />
      ) : (
        <span
          className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border transition-colors ${
            selected ? checkStyles : 'border-white/20 bg-transparent'
          }`}
        >
          {selected && <Check className="w-3 h-3 stroke-[2.75]" />}
        </span>
      )}
    </button>
  );
}
