import { ArrowDown, ArrowUp, Crown, Medal, Minus, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types/game';

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  roundNumber: number;
  title?: string;
}

export function LeaderboardPanel({
  entries,
  roundNumber,
  title = 'Live Standings',
}: LeaderboardPanelProps) {
  const topThree = entries.slice(0, 3);
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(
    (e): e is LeaderboardEntry => Boolean(e)
  );

  const getPodiumStyles = (indexInSorted: number) => {
    if (indexInSorted === 0) {
      return {
        height: 'min-h-[126px]',
        border: 'border-[#D8C08E]/55',
        bg: 'bg-gradient-to-b from-[#D8C08E]/20 via-[#D8C08E]/6 to-black/35',
        badge: 'bg-[#D8C08E] text-[#101114]',
        text: 'text-[#D8C08E]',
      };
    }
    if (indexInSorted === 1) {
      return {
        height: 'min-h-[108px]',
        border: 'border-slate-300/35',
        bg: 'bg-gradient-to-b from-slate-300/14 via-slate-400/5 to-black/30',
        badge: 'bg-slate-200 text-[#101114]',
        text: 'text-slate-200',
      };
    }
    return {
      height: 'min-h-[96px]',
      border: 'border-amber-500/35',
      bg: 'bg-gradient-to-b from-amber-600/16 via-amber-700/6 to-black/30',
      badge: 'bg-amber-600 text-white',
      text: 'text-amber-400',
    };
  };

  return (
    <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#D8C08E] stroke-[1.75]" />
          <h2 className="text-base font-semibold text-[#F5F5F7]">{title}</h2>
        </div>
        <span className="text-xs font-medium text-[#989AA3]">After Round {roundNumber}</span>
      </div>

      {/* Gold / Silver / Bronze Top-3 Podium */}
      {topThree.length >= 2 && (
        <div className="grid grid-cols-3 gap-2.5 items-end pt-1">
          {podiumOrder.map((entry) => {
            const sortedIndex = topThree.findIndex((t) => t.playerId === entry.playerId);
            const st = getPodiumStyles(sortedIndex);
            return (
              <div
                key={entry.playerId}
                className={`rounded-2xl border p-3 flex flex-col items-center justify-between text-center ${st.height} ${st.border} ${st.bg}`}
              >
                <div className="flex items-center justify-center">
                  {sortedIndex === 0 ? (
                    <Crown className="w-5 h-5 text-[#D8C08E] stroke-[1.75]" />
                  ) : (
                    <Medal className={`w-4 h-4 ${st.text} stroke-[1.75]`} />
                  )}
                </div>

                <div className="w-full space-y-0.5 my-1">
                  <div className="text-xs sm:text-sm font-semibold text-[#F5F5F7] truncate">
                    {entry.playerName}
                  </div>
                  <div className={`text-base sm:text-lg font-bold tabular-nums ${st.text}`}>
                    {entry.totalPoints}
                    <span className="text-[10px] font-medium ml-0.5">pts</span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${st.badge}`}>
                  #{entry.rank}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Standings List */}
      <div className="space-y-2">
        {entries.map((entry) => {
          const isTop1 = entry.rank === 1;
          return (
            <div
              key={entry.playerId}
              className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
                isTop1
                  ? 'surface-card-gold border-[#D8C08E]/35'
                  : 'bg-black/25 border-white/[0.06]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-6 text-center text-xs font-bold tabular-nums ${
                    entry.rank === 1
                      ? 'text-[#D8C08E]'
                      : entry.rank === 2
                      ? 'text-slate-300'
                      : entry.rank === 3
                      ? 'text-amber-400'
                      : 'text-[#989AA3]'
                  }`}
                >
                  #{entry.rank}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#F5F5F7] truncate">
                      {entry.playerName}
                    </span>
                    {entry.roundPoints > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#30D158]/15 text-[#30D158] text-[10px] font-semibold tabular-nums">
                        +{entry.roundPoints}
                      </span>
                    )}
                  </div>
                  {entry.reasons.length > 0 && (
                    <div className="text-[11px] text-[#989AA3] truncate">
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

                <div className="text-right min-w-[46px] tabular-nums">
                  <span className="text-sm font-bold text-[#D8C08E]">{entry.totalPoints}</span>
                  <span className="text-[10px] text-[#989AA3] ml-1">pts</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
