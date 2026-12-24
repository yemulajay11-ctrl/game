interface PlayerAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'champagne' | 'lavender' | 'danger' | 'success';
  className?: string;
}

const AVATAR_TONES = [
  'bg-[#DEC492]/15 text-[#DEC492] border-[#DEC492]/25',
  'bg-[#B8AFDF]/15 text-[#B8AFDF] border-[#B8AFDF]/25',
  'bg-white/[0.08] text-[#F5F5F7] border-white/[0.12]',
  'bg-[#9AA8B8]/15 text-[#D1D8E0] border-[#9AA8B8]/25',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % AVATAR_TONES.length;
}

export function PlayerAvatar({
  name,
  size = 'md',
  tone = 'default',
  className = '',
}: PlayerAvatarProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8 text-[11px] rounded-[10px]'
      : size === 'lg'
      ? 'w-12 h-12 text-sm rounded-[15px]'
      : 'w-10 h-10 text-xs rounded-[12px]';

  const toneClass =
    tone === 'champagne'
      ? 'bg-[#DEC492]/18 text-[#DEC492] border-[#DEC492]/35'
      : tone === 'lavender'
      ? 'bg-[#B8AFDF]/18 text-[#B8AFDF] border-[#B8AFDF]/35'
      : tone === 'danger'
      ? 'bg-[#FF453A] text-white border-[#FF6961]/50'
      : tone === 'success'
      ? 'bg-[#30D158]/18 text-[#30D158] border-[#30D158]/35'
      : AVATAR_TONES[getToneIndex(name)];

  return (
    <div
      aria-hidden="true"
      className={`shrink-0 flex items-center justify-center font-semibold border tracking-tight ${sizeClass} ${toneClass} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
