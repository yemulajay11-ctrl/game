import { motion } from 'framer-motion';
import { ArrowRight, Lock, ShieldCheck, Users, Vote } from 'lucide-react';
import type { Category, Difficulty, VotingMode } from '../types/game';
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';

interface RoundIntroScreenProps {
  roundNumber: number;
  category: Category;
  playerCount: number;
  imposterCount: number;
  votingMode: VotingMode;
  difficulty: Difficulty;
  onBeginReveal: () => void;
}

export function RoundIntroScreen({
  roundNumber,
  category,
  playerCount,
  imposterCount,
  votingMode,
  difficulty,
  onBeginReveal,
}: RoundIntroScreenProps) {
  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-xl mx-auto w-full space-y-5">
      <div className="text-center space-y-1">
        <span className="text-xs font-medium text-[#D8C08E]">Continuous Play</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Round {roundNumber}</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="surface-card-gold rounded-[28px] p-6 sm:p-8 text-center space-y-5 my-auto"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D8C08E]/15 border border-[#D8C08E]/30 text-[#D8C08E] flex items-center justify-center">
          <CategoryIcon name={category.icon} className="w-8 h-8 stroke-[1.75]" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#D8C08E]">This Round&apos;s Category</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">{category.name}</h2>
          <p className="text-xs sm:text-sm text-[#989AA3]">{category.description}</p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs">
          <div className="p-3 rounded-2xl bg-black/25 border border-white/[0.07]">
            <Users className="w-4 h-4 text-[#D8C08E] mx-auto mb-1 stroke-[1.75]" />
            <div className="font-semibold text-[#F5F5F7] tabular-nums">{playerCount}</div>
            <div className="text-[11px] text-[#989AA3]">Players</div>
          </div>

          <div className="p-3 rounded-2xl bg-black/25 border border-white/[0.07]">
            <Lock className="w-4 h-4 text-[#FF6961] mx-auto mb-1 stroke-[1.75]" />
            <div className="font-semibold text-[#F5F5F7] tabular-nums">{imposterCount}</div>
            <div className="text-[11px] text-[#989AA3]">
              {imposterCount === 1 ? 'Imposter' : 'Imposters'}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/25 border border-white/[0.07]">
            <Vote className="w-4 h-4 text-[#5E9EFF] mx-auto mb-1 stroke-[1.75]" />
            <div className="font-semibold text-[#F5F5F7] capitalize">{votingMode}</div>
            <div className="text-[11px] text-[#989AA3] capitalize">{difficulty}</div>
          </div>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.07] text-xs text-[#F5F5F7]/85 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#D8C08E] shrink-0" />
          <span>Roles &amp; secret word are ready. Pass phone to reveal privately.</span>
        </div>
      </motion.div>

      <button
        id="round-intro-begin-btn"
        type="button"
        onClick={() => {
          soundEngine.play('tap');
          onBeginReveal();
        }}
        className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>Begin Role Reveal</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
