import { motion } from 'framer-motion';
import { ArrowRight, Lock, ShieldCheck, Users, Vote } from 'lucide-react';
import type { Category, Difficulty, ImposterClueType, VotingMode } from '../types/game';
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';

interface RoundIntroScreenProps {
  roundNumber: number;
  category: Category;
  playerCount: number;
  imposterCount: number;
  votingMode: VotingMode;
  difficulty: Difficulty;
  imposterClueType?: ImposterClueType;
  onBeginReveal: () => void;
}

export function RoundIntroScreen({
  roundNumber,
  category,
  playerCount,
  imposterCount,
  votingMode,
  difficulty,
  imposterClueType = 'category',
  onBeginReveal,
}: RoundIntroScreenProps) {
  const showCategoryPublicly = imposterClueType === 'category';

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-xl mx-auto w-full space-y-5">
      <div className="text-center space-y-1">
        <span className="text-xs font-medium text-[#DEC492]">Continuous Play</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] tabular-nums">
          Round {roundNumber}
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="my-auto"
      >
        <GlassCard variant="champagne" padding="lg" className="text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#DEC492]/15 border border-[#DEC492]/30 text-[#DEC492] flex items-center justify-center">
            {showCategoryPublicly ? (
              <CategoryIcon name={category.icon} className="w-8 h-8 stroke-[1.75]" />
            ) : (
              <Lock className="w-8 h-8 stroke-[1.75]" />
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#DEC492]">
              {showCategoryPublicly ? "This Round's Category" : 'Imposter Clue Mode'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
              {showCategoryPublicly
                ? category.name
                : imposterClueType === 'same_category_word'
                ? 'Same Category Word Mode'
                : 'No Hint Mode'}
            </h2>
            <p className="text-xs sm:text-sm text-[#989AA3]">
              {showCategoryPublicly
                ? category.description
                : imposterClueType === 'same_category_word'
                ? 'Category stays hidden from imposters — they receive a different word from the same category.'
                : 'Category stays hidden from imposters — they must deduce the word from discussion.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs">
            <div className="p-3 rounded-[16px] bg-[#101114]/60 border border-white/[0.07]">
              <Users className="w-4 h-4 text-[#DEC492] mx-auto mb-1 stroke-[1.75]" />
              <div className="font-semibold text-[#F5F5F7] tabular-nums">{playerCount}</div>
              <div className="text-[11px] text-[#989AA3]">Players</div>
            </div>

            <div className="p-3 rounded-[16px] bg-[#101114]/60 border border-white/[0.07]">
              <Lock className="w-4 h-4 text-[#FF6961] mx-auto mb-1 stroke-[1.75]" />
              <div className="font-semibold text-[#F5F5F7] tabular-nums">{imposterCount}</div>
              <div className="text-[11px] text-[#989AA3]">
                {imposterCount === 1 ? 'Imposter' : 'Imposters'}
              </div>
            </div>

            <div className="p-3 rounded-[16px] bg-[#101114]/60 border border-white/[0.07]">
              <Vote className="w-4 h-4 text-[#B8AFDF] mx-auto mb-1 stroke-[1.75]" />
              <div className="font-semibold text-[#F5F5F7] capitalize">{votingMode}</div>
              <div className="text-[11px] text-[#989AA3] capitalize">{difficulty}</div>
            </div>
          </div>

          <div className="px-4 py-3 rounded-[14px] bg-white/[0.04] border border-white/[0.07] text-xs text-[#F5F5F7]/85 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#DEC492] shrink-0 stroke-[1.75]" />
            <span>Roles &amp; secret word are ready. Pass phone to reveal privately.</span>
          </div>
        </GlassCard>
      </motion.div>

      <Button
        id="round-intro-begin-btn"
        type="button"
        variant="primary"
        fullWidth
        haptic="medium"
        onClick={() => {
          soundEngine.play('tap');
          onBeginReveal();
        }}
      >
        <span>Begin Role Reveal</span>
        <ArrowRight className="w-4 h-4 stroke-[2]" />
      </Button>
    </div>
  );
}
