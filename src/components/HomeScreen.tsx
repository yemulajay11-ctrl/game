import { motion } from 'framer-motion';
import {
  BookOpen,
  ChevronRight,
  Clock,
  Crown,
  FolderPlus,
  Play,
  Settings,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { LeaderboardEntry, SessionStats } from '../types/game';
import { soundEngine } from '../utils/sound';

interface HomeScreenProps {
  onPlayNow: () => void;
  onContinuousPlay: () => void;
  onHowToPlay: () => void;
  onCustomWords: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  totalCategories: number;
  totalWords: number;
  sessionStats: SessionStats;
  onResetSession: () => void;
  leaderboardEntries: LeaderboardEntry[];
  roundsCompleted: number;
  lastCategoryName: string | null;
  lastWinner: 'citizens' | 'imposters' | null;
}

export function HomeScreen({
  onPlayNow,
  onContinuousPlay,
  onHowToPlay,
  onCustomWords,
  onOpenLeaderboard,
  onOpenSettings,
  totalCategories,
  totalWords,
  sessionStats,
  onResetSession,
  leaderboardEntries,
  roundsCompleted,
  lastCategoryName,
  lastWinner,
}: HomeScreenProps) {
  const leader = roundsCompleted > 0 ? leaderboardEntries[0] : null;

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      {/* Apple-inspired Hero Brand Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="surface-card rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
      >
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.09] text-[11px] font-medium text-[#D8C08E]">
            <Users className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>3–12 Players · Single-Device Pass &amp; Play</span>
          </div>

          <h1 className="font-display-title text-3xl sm:text-4xl font-bold text-[#F5F5F7] leading-[1.08]">
            Kaun Hai <span className="text-[#D8C08E]">Imposter?</span>
          </h1>

          <p className="text-sm text-[#989AA3] max-w-md leading-relaxed">
            Everyone knows something. Someone knows nothing.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/[0.07]">
          <div className="text-left sm:text-right">
            <div className="text-lg font-semibold text-[#F5F5F7] tabular-nums">
              {totalCategories} Categories
            </div>
            <div className="text-xs text-[#989AA3] tabular-nums">{totalWords}+ Indian Words</div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onOpenSettings();
            }}
            className="min-h-[44px] px-3.5 py-2 rounded-xl btn-apple-secondary text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 stroke-[1.75] text-[#D8C08E]" />
            <span>Settings</span>
          </button>
        </div>
      </motion.section>

      {/* Game Modes: 1-column mobile, 2-column tablet/desktop */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Quick Game Card */}
        <div className="surface-card-gold rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#D8C08E]/15 border border-[#D8C08E]/30 text-[#D8C08E] flex items-center justify-center">
                <Sparkles className="w-5 h-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.06] text-[#D8C08E]">
                Single Round
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#F5F5F7]">Quick Game</h2>
              <p className="text-xs sm:text-sm text-[#989AA3] mt-1 leading-relaxed">
                Pick players, select Indian categories, pass the phone, and catch the imposter in
                one fast round.
              </p>
            </div>
          </div>

          <button
            id="home-play-now-btn"
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onPlayNow();
            }}
            className="w-full min-h-[48px] py-3.5 px-5 rounded-2xl btn-gold-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Quick Game</span>
          </button>
        </div>

        {/* Continuous Play Card */}
        <div className="surface-card-blue rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#5E9EFF]/15 border border-[#5E9EFF]/30 text-[#5E9EFF] flex items-center justify-center">
                <Trophy className="w-5 h-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#5E9EFF]/15 text-[#5E9EFF]">
                Tournament
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#F5F5F7]">Continuous Play</h2>
              <p className="text-xs sm:text-sm text-[#989AA3] mt-1 leading-relaxed">
                Unlimited rounds with Group or Private Individual Voting, cumulative points, and a
                live podium leaderboard.
              </p>
            </div>
          </div>

          <button
            id="home-continuous-play-btn"
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onContinuousPlay();
            }}
            className="w-full min-h-[48px] py-3.5 px-5 rounded-2xl bg-[#5E9EFF] hover:bg-[#6FA9FF] active:scale-[0.985] text-[#0B1018] text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4 stroke-[2]" />
            <span>Play Continuous</span>
          </button>
        </div>
      </section>

      {/* Leaderboard Preview & Recently Played */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leaderboard Preview */}
        <button
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onOpenLeaderboard();
          }}
          className="surface-card rounded-[24px] p-4 sm:p-5 text-left flex items-center justify-between gap-4 hover:border-white/20 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#D8C08E]/12 border border-[#D8C08E]/25 text-[#D8C08E] flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#989AA3]">Leaderboard</div>
              {leader ? (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                    #1 {leader.playerName} · {leader.totalPoints} pts
                  </div>
                  <div className="text-[11px] text-[#989AA3]">
                    {roundsCompleted} {roundsCompleted === 1 ? 'round' : 'rounds'} completed
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7]">
                    No active tournament
                  </div>
                  <div className="text-[11px] text-[#989AA3]">
                    Tap to view standings &amp; scoring rules
                  </div>
                </>
              )}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#989AA3] shrink-0" />
        </button>

        {/* Recently Played / Session Card */}
        <div className="surface-card rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.08] text-[#5E9EFF] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#989AA3]">Recently Played</div>
              {sessionStats.roundsPlayed > 0 ? (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                    {lastCategoryName ?? 'Session Active'}
                  </div>
                  <div className="text-[11px] text-[#989AA3] tabular-nums">
                    {sessionStats.roundsPlayed}{' '}
                    {sessionStats.roundsPlayed === 1 ? 'round' : 'rounds'} ·{' '}
                    {lastWinner === 'citizens'
                      ? 'Normal Players won last'
                      : lastWinner === 'imposters'
                      ? 'Imposter won last'
                      : `${sessionStats.citizenWins}P / ${sessionStats.imposterWins}I`}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7]">
                    Ready for Round 1
                  </div>
                  <div className="text-[11px] text-[#989AA3]">
                    Works 100% offline on a single phone
                  </div>
                </>
              )}
            </div>
          </div>
          {sessionStats.roundsPlayed > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                onResetSession();
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7] shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </section>

      {/* iOS Grouped Utility List */}
      <section className="surface-card rounded-[24px] divide-y divide-white/[0.07] overflow-hidden">
        <button
          id="home-how-to-play-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onHowToPlay();
          }}
          className="w-full min-h-[56px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#5E9EFF]/12 text-[#5E9EFF] flex items-center justify-center">
              <BookOpen className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">How to Play</div>
              <div className="text-xs text-[#989AA3]">Rules, voting modes, and party tips</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#989AA3]" />
        </button>

        <button
          id="home-custom-words-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onCustomWords();
          }}
          className="w-full min-h-[56px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#D8C08E]/12 text-[#D8C08E] flex items-center justify-center">
              <FolderPlus className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">Custom Categories &amp; Words</div>
              <div className="text-xs text-[#989AA3]">
                Add inside jokes, friends&apos; names, or local decks
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#989AA3]" />
        </button>
      </section>
    </div>
  );
}
