import { ArrowDown, ArrowUp, Crown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import type { LeaderboardEntry } from '../../types/game';
import { PlayerAvatar } from './PlayerAvatar';

interface ScoreCardProps {
  entry: LeaderboardEntry;
  roundNumber: number;
}

export function ScoreCard({ entry, roundNumber }: ScoreCardProps) {
  const isLeader = entry.rank === 1 && entry.totalPoints > 0;

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
      className={`px-3.5 py-3 rounded-[18px] border flex items-center justify-between gap-3 ${
        entry.rank === 1
          ? 'gupt-glass-champagne border-[#DEC492]/40'
          : 'bg-[#191A20]/75 border-white/[0.07]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-6 text-center text-xs font-bold tabular-nums shrink-0 ${
            entry.rank === 1
              ? 'text-[#DEC492]'
              : entry.rank === 2
              ? 'text-slate-300'
              : entry.rank === 3
              ? 'text-amber-400'
              : 'text-[#989AA3]'
          }`}
        >
          #{entry.rank}
        </span>

        <PlayerAvatar
          name={entry.playerName}
          size="sm"
          tone={entry.rank === 1 ? 'champagne' : entry.rank === 2 ? 'lavender' : 'default'}
        />

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-semibold text-[#F5F5F7] truncate">
              {entry.playerName}
            </span>
            {isLeader && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[7px] bg-[#DEC492]/15 text-[#DEC492] text-[10px] font-medium">
                <Crown className="w-2.5 h-2.5 stroke-[2]" />
                Leader
              </span>
            )}
            {entry.roundPoints > 0 && (
              <span className="px-1.5 py-0.5 rounded-[7px] bg-[#30D158]/15 text-[#30D158] text-[10px] font-semibold tabular-nums">
                +{entry.roundPoints}
              </span>
            )}
          </div>
          {entry.reasons.length > 0 && (
            <div className="text-[11px] text-[#989AA3] truncate mt-0.5">
              {entry.reasons.join(' · ')}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="w-10 flex items-center justify-end">
          {roundNumber <= 1 || entry.rankDelta === null ? (
            <span className="text-[11px] text-[#989AA3]">—</span>
          ) : entry.rankDelta > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#30D158] tabular-nums">
              <ArrowUp className="w-3 h-3" />
              {entry.rankDelta}
            </span>
          ) : entry.rankDelta < 0 ? (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#FF6961] tabular-nums">
              <ArrowDown className="w-3 h-3" />
              {Math.abs(entry.rankDelta)}
            </span>
          ) : (
            <span className="inline-flex items-center text-[11px] text-[#989AA3]">
              <Minus className="w-3 h-3" />
            </span>
          )}
        </div>

        <div className="text-right min-w-[50px] tabular-nums">
          <span className="text-base font-bold text-[#DEC492]">{entry.totalPoints}</span>
          <span className="text-[11px] text-[#989AA3] ml-1">pts</span>
        </div>
      </div>
    </motion.div>
  );
}
