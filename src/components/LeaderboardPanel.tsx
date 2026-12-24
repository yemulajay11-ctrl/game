import { useState } from 'react';
import { ChevronDown, ChevronUp, Crown, History, Medal, Trophy } from 'lucide-react';
import type { LeaderboardEntry, RoundHistoryItem } from '../types/game';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';
import { ScoreCard } from './ui/ScoreCard';

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  roundNumber: number;
  title?: string;
  roundHistory?: RoundHistoryItem[];
}

export function LeaderboardPanel({
  entries,
  roundNumber,
  title = 'Live Standings',
  roundHistory = [],
}: LeaderboardPanelProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  const topThree = entries.slice(0, 3);
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(
    (e): e is LeaderboardEntry => Boolean(e)
  );

  const getPodiumStyles = (indexInSorted: number) => {
    if (indexInSorted === 0) {
      return {
        height: 'min-h-[144px]',
        border: 'border-[#DEC492]/55',
        bg: 'bg-gradient-to-b from-[#DEC492]/20 via-[#DEC492]/6 to-[#101114]/65',
        badge: 'bg-[#DEC492] text-[#101114]',
        text: 'text-[#DEC492]',
        avatarTone: 'champagne' as const,
      };
    }
    if (indexInSorted === 1) {
      return {
        height: 'min-h-[124px]',
        border: 'border-slate-300/35',
        bg: 'bg-gradient-to-b from-slate-300/14 via-slate-400/5 to-[#101114]/65',
        badge: 'bg-slate-200 text-[#101114]',
        text: 'text-slate-200',
        avatarTone: 'lavender' as const,
      };
    }
    return {
      height: 'min-h-[112px]',
      border: 'border-amber-500/35',
      bg: 'bg-gradient-to-b from-amber-600/16 via-amber-700/6 to-[#101114]/65',
      badge: 'bg-amber-600 text-white',
      text: 'text-amber-400',
      avatarTone: 'default' as const,
    };
  };

  return (
    <GlassCard className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
          <h2 className="text-base font-semibold text-[#F5F5F7]">{title}</h2>
        </div>
        <span className="text-xs font-medium text-[#989AA3] tabular-nums">
          After Round {roundNumber}
        </span>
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
                className={`rounded-[20px] border p-3 flex flex-col items-center justify-between text-center ${st.height} ${st.border} ${st.bg}`}
              >
                <div className="flex items-center gap-1">
                  {sortedIndex === 0 ? (
                    <Crown className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
                  ) : (
                    <Medal className={`w-4 h-4 ${st.text} stroke-[1.75]`} />
                  )}
                  <span className={`px-1.5 py-0.5 rounded-[7px] text-[10px] font-bold ${st.badge}`}>
                    #{entry.rank}
                  </span>
                </div>

                <div className="my-1.5 flex flex-col items-center gap-1.5 w-full">
                  <PlayerAvatar name={entry.playerName} size="sm" tone={st.avatarTone} />
                  <div className="text-xs sm:text-sm font-semibold text-[#F5F5F7] truncate w-full">
                    {entry.playerName}
                  </div>
                </div>

                <div className={`text-base sm:text-lg font-bold tabular-nums ${st.text}`}>
                  {entry.totalPoints}
                  <span className="text-[10px] font-medium ml-0.5">pts</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Animated Score Rows */}
      <div className="space-y-2">
        {entries.map((entry) => (
          <ScoreCard key={entry.playerId} entry={entry} roundNumber={roundNumber} />
        ))}
      </div>

      {/* Expandable Score History */}
      {roundHistory.length > 0 && (
        <div className="pt-2 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => setHistoryOpen((prev) => !prev)}
            className="w-full min-h-[40px] px-2 flex items-center justify-between text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[#B8AFDF] stroke-[1.75]" />
              <span>Score History ({roundHistory.length} {roundHistory.length === 1 ? 'round' : 'rounds'})</span>
            </span>
            {historyOpen ? (
              <ChevronUp className="w-4 h-4 stroke-[1.75]" />
            ) : (
              <ChevronDown className="w-4 h-4 stroke-[1.75]" />
            )}
          </button>

          {historyOpen && (
            <div className="mt-2.5 space-y-2">
              {[...roundHistory].reverse().map((item) => (
                <div
                  key={item.roundNumber}
                  className="p-3 rounded-[14px] bg-[#101114]/60 border border-white/[0.06] space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F5F5F7] tabular-nums">
                      Round {item.roundNumber} · {item.categoryName}
                    </span>
                    <span
                      className={`font-medium ${
                        item.winner === 'citizens' ? 'text-[#DEC492]' : 'text-[#FF6961]'
                      }`}
                    >
                      {item.winner === 'citizens' ? 'Normal Players' : 'Imposter'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-[#989AA3]">
                    {item.events.length > 0 ? (
                      item.events.map((ev, idx) => (
                        <span
                          key={`${ev.playerId}-${idx}`}
                          className="px-2 py-0.5 rounded-[7px] bg-white/[0.04] border border-white/[0.06] tabular-nums"
                        >
                          {ev.playerName} +{ev.points}
                        </span>
                      ))
                    ) : (
                      <span>No points scored this round</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
