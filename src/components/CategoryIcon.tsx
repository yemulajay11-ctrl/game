import {
  Clapperboard,
  Compass,
  Crown,
  Drama,
  Film,
  Flame,
  FlameKindling,
  FolderHeart,
  Lamp,
  Landmark,
  MapPin,
  Medal,
  Music,
  Palette,
  ShoppingBag,
  Sparkles,
  Trophy,
  Tv,
  UtensilsCrossed,
  Video,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Sparkles,
  Film,
  Trophy,
  UtensilsCrossed,
  MapPin,
  Flame,
  Tv,
  ShoppingBag,
  Landmark,
  FlameKindling,
  Drama,
  Video,
  Medal,
  Music,
  Palette,
  Crown,
  Lamp,
  Compass,
  Clapperboard,
  FolderHeart,
};

interface CategoryIconProps extends LucideProps {
  name: string;
}

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const IconComponent = ICON_MAP[name] ?? Sparkles;
  return <IconComponent {...props} />;
}
