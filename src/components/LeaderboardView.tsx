import { ArrowRight, Crown, Sparkles, Trophy } from 'lucide-react';
import type { LeaderboardEntry, SessionStats } from '../types/game';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  roundsCompleted: number;
  sessionStats: SessionStats;
  hasActiveRound: boolean;
  onStartContinuous: () => void;
  onResumeRound: () => void;
}

export function LeaderboardView({
  entries,
  roundsCompleted,
  sessionStats,
  hasActiveRound,
  onStartContinuous,
  onResumeRound,
}: LeaderboardViewProps) {
  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-[#D8C08E]">Standings</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">
            Leaderboard
          </h1>
        </div>

        {hasActiveRound && (
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onResumeRound();
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl btn-gold-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Resume Match</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {roundsCompleted > 0 ? (
        <LeaderboardPanel
          entries={entries}
          roundNumber={roundsCompleted}
          title="Continuous Tournament Standings"
        />
      ) : (
        <div className="surface-card rounded-[28px] p-7 sm:p-9 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D8C08E]/12 border border-[#D8C08E]/25 text-[#D8C08E] flex items-center justify-center">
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

          <button
            id="leaderboard-start-continuous-btn"
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onStartContinuous();
            }}
            className="min-h-[48px] px-6 py-3.5 rounded-2xl btn-gold-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Crown className="w-4 h-4" />
            <span>Start Continuous Play</span>
          </button>
        </div>
      )}

      {/* Scoring Rules Reference Card */}
      <div className="surface-card rounded-[24px] p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
          <Sparkles className="w-3.5 h-3.5 text-[#D8C08E]" />
          <span>Continuous Scoring Guide</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Individual Imposter Catch</span>
            <span className="font-semibold text-[#30D158]">+3 pts</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Group Vote Catch (Normal Players)</span>
            <span className="font-semibold text-[#30D158]">+2 pts</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Imposter Escapes Detection</span>
            <span className="font-semibold text-[#D8C08E]">+3 pts</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[#F5F5F7]">Caught Imposter Guesses Word</span>
            <span className="font-semibold text-[#5E9EFF]">+5 pts</span>
          </div>
        </div>

        {sessionStats.roundsPlayed > 0 && (
          <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between text-xs text-[#989AA3]">
            <span>Session Rounds Played: {sessionStats.roundsPlayed}</span>
            <span>
              Normal Wins {sessionStats.citizenWins} · Imposter Wins {sessionStats.imposterWins}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
