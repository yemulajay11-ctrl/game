import { ArrowRight, Crown, Sparkles, Trophy } from 'lucide-react';
import type { LeaderboardEntry, RoundHistoryItem, SessionStats } from '../types/game';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  roundsCompleted: number;
  roundHistory: RoundHistoryItem[];
  sessionStats: SessionStats;
  hasActiveRound: boolean;
  onStartContinuous: () => void;
  onResumeRound: () => void;
}

export function LeaderboardView({
  entries,
  roundsCompleted,
  roundHistory,
  sessionStats,
  hasActiveRound,
  onStartContinuous,
  onResumeRound,
}: LeaderboardViewProps) {
  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-[#DEC492]">Standings</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">Leaderboard</h1>
        </div>

        {hasActiveRound && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              soundEngine.play('tap');
              onResumeRound();
            }}
          >
            <span>Resume Match</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {roundsCompleted > 0 ? (
        <LeaderboardPanel
          entries={entries}
          roundNumber={roundsCompleted}
          roundHistory={roundHistory}
          title="Continuous Tournament Standings"
        />
      ) : (
        <GlassCard padding="lg" className="text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-[16px] bg-[#DEC492]/12 border border-[#DEC492]/25 text-[#DEC492] flex items-center justify-center">
            <Trophy className="w-7 h-7 stroke-[1.75]" />
          </div>
          <div className="space-y-1.5 max-w-sm mx-auto">
            <h2 className="text-lg font-semibold text-[#F5F5F7]">
              No Tournament Standings Yet
            </h2>
            <p className="text-sm text-[#989AA3] leading-relaxed">
              Start a Continuous Play tournament to track cumulative points, rank movement, and
              the Gold/Silver/Bronze podium across unlimited rounds.
            </p>
          </div>

          <Button
            id="leaderboard-start-continuous-btn"
            type="button"
            variant="lavender"
            onClick={() => {
              soundEngine.play('tap');
              onStartContinuous();
            }}
          >
            <Crown className="w-4 h-4 stroke-[1.75]" />
            <span>Start Continuous Play</span>
          </Button>
        </GlassCard>
      )}

      {/* Scoring Rules Reference Card */}
      <GlassCard className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#989AA3]">
          <Sparkles className="w-3.5 h-3.5 text-[#DEC492] stroke-[1.75]" />
          <span>Continuous Scoring Guide</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-[14px] bg-[#101114]/60 border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Individual Imposter Catch</span>
            <span className="font-semibold text-[#30D158] tabular-nums">+3 pts</span>
          </div>
          <div className="p-3 rounded-[14px] bg-[#101114]/60 border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Group Vote Catch (Normal Players)</span>
            <span className="font-semibold text-[#30D158] tabular-nums">+2 pts</span>
          </div>
          <div className="p-3 rounded-[14px] bg-[#101114]/60 border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Imposter Escapes Detection</span>
            <span className="font-semibold text-[#DEC492] tabular-nums">+3 pts</span>
          </div>
          <div className="p-3 rounded-[14px] bg-[#101114]/60 border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Caught Imposter Guesses Word</span>
            <span className="font-semibold text-[#B8AFDF] tabular-nums">+5 pts</span>
          </div>
        </div>

        {sessionStats.roundsPlayed > 0 && (
          <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between text-xs text-[#989AA3] tabular-nums">
            <span>Session Rounds Played: {sessionStats.roundsPlayed}</span>
            <span>
              Normal Wins {sessionStats.citizenWins} · Imposter Wins {sessionStats.imposterWins}
            </span>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
