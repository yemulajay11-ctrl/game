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
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface HomeScreenProps {
  onPlayNow: () => void;
  onContinuousPlay: () => void;
  onHowToPlay: () => void;
  onCustomWords: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  totalCategories: number;
  totalWords: number;
  playerCount: number;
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
  playerCount,
  sessionStats,
  onResetSession,
  leaderboardEntries,
  roundsCompleted,
  lastCategoryName,
  lastWinner,
}: HomeScreenProps) {
  const leader = roundsCompleted > 0 ? leaderboardEntries[0] : null;

  return (
    <div className="relative flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      {/* Subtle Ambient Motion Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden -z-10"
      >
        <motion.div
          animate={{ x: [0, 14, 0], y: [0, -8, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#DEC492]/[0.06] blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -14, 0], y: [0, 10, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-16 right-1/5 w-64 h-64 rounded-full bg-[#B8AFDF]/[0.05] blur-3xl"
        />
      </div>

      {/* Welcome & GUPT. Wordmark Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
      >
        <GlassCard variant="elevated" padding="lg" className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#DEC492]">
                <Users className="w-3.5 h-3.5 stroke-[1.75]" />
                <span className="tabular-nums">{playerCount} Players Ready · Pass &amp; Play</span>
              </div>

              <h1 className="font-display-title text-4xl sm:text-5xl font-bold text-[#F5F5F7] tracking-tight">
                GUPT<span className="text-[#DEC492]">.</span>
              </h1>

              <p className="text-xs sm:text-sm font-medium tracking-[0.14em] text-[#989AA3]">
                THE ART OF NOT GETTING CAUGHT.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                onOpenSettings();
              }}
              className="w-11 h-11 rounded-[14px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.09] text-[#989AA3] hover:text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Open Settings"
            >
              <Settings className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>

          <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs text-[#989AA3]">
            <span>Gather around one phone. Everyone sees the secret word except the imposter.</span>
            <span className="font-medium text-[#F5F5F7] tabular-nums">
              {totalCategories} categories · {totalWords}+ words
            </span>
          </div>
        </GlassCard>
      </motion.section>

      {/* Primary Game Modes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }}>
          <GlassCard variant="champagne" className="h-full flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[13px] bg-[#DEC492]/15 border border-[#DEC492]/25 text-[#DEC492] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-[10px] bg-white/[0.06] text-[#DEC492]">
                  Single Round
                </span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[#F5F5F7]">Quick Game</h2>
                <p className="text-xs sm:text-sm text-[#989AA3] mt-1 leading-relaxed">
                  Choose players and categories, pass the phone privately, and expose who is
                  faking it.
                </p>
              </div>
            </div>

            <Button
              id="home-play-now-btn"
              type="button"
              variant="primary"
              fullWidth
              onClick={() => {
                soundEngine.play('tap');
                onPlayNow();
              }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Quick Game</span>
            </Button>
          </GlassCard>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }}>
          <GlassCard variant="lavender" className="h-full flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[13px] bg-[#B8AFDF]/15 border border-[#B8AFDF]/25 text-[#B8AFDF] flex items-center justify-center">
                  <Trophy className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-[10px] bg-[#B8AFDF]/12 text-[#B8AFDF]">
                  Tournament
                </span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[#F5F5F7]">Continuous Play</h2>
                <p className="text-xs sm:text-sm text-[#989AA3] mt-1 leading-relaxed">
                  Play unlimited rounds with Group or Private Individual Voting, cumulative points,
                  and a live podium.
                </p>
              </div>
            </div>

            <Button
              id="home-continuous-play-btn"
              type="button"
              variant="lavender"
              fullWidth
              onClick={() => {
                soundEngine.play('tap');
                onContinuousPlay();
              }}
            >
              <Trophy className="w-4 h-4 stroke-[1.75]" />
              <span>Play Continuous</span>
            </Button>
          </GlassCard>
        </motion.div>
      </section>

      {/* Leaderboard Preview & Recent Game Info */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onOpenLeaderboard();
          }}
          className="gupt-glass rounded-[22px] p-4 sm:p-5 text-left flex items-center justify-between gap-4 hover:border-white/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {leader ? (
              <PlayerAvatar name={leader.playerName} size="md" tone="champagne" />
            ) : (
              <div className="w-10 h-10 rounded-[12px] bg-[#DEC492]/12 border border-[#DEC492]/25 text-[#DEC492] flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 stroke-[1.75]" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#989AA3]">Leaderboard</div>
              {leader ? (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate tabular-nums">
                    #1 {leader.playerName} · {leader.totalPoints} pts
                  </div>
                  <div className="text-xs text-[#989AA3] tabular-nums">
                    {roundsCompleted} {roundsCompleted === 1 ? 'round' : 'rounds'} played
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7]">
                    No active tournament
                  </div>
                  <div className="text-xs text-[#989AA3]">View podium &amp; scoring guide</div>
                </>
              )}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#989AA3] shrink-0" />
        </button>

        <GlassCard className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#B8AFDF]/12 border border-[#B8AFDF]/25 text-[#B8AFDF] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#989AA3]">Recent Game</div>
              {sessionStats.roundsPlayed > 0 ? (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                    {lastCategoryName ?? 'Session Active'}
                  </div>
                  <div className="text-xs text-[#989AA3] tabular-nums">
                    {sessionStats.roundsPlayed}{' '}
                    {sessionStats.roundsPlayed === 1 ? 'round' : 'rounds'} ·{' '}
                    {lastWinner === 'citizens'
                      ? 'Normal Players won'
                      : lastWinner === 'imposters'
                      ? 'Imposter won'
                      : `${sessionStats.citizenWins}P / ${sessionStats.imposterWins}I`}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm sm:text-base font-semibold text-[#F5F5F7]">
                    Ready to Play
                  </div>
                  <div className="text-xs text-[#989AA3]">100% offline on a single device</div>
                </>
              )}
            </div>
          </div>
          {sessionStats.roundsPlayed > 0 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                soundEngine.play('tap');
                onResetSession();
              }}
            >
              Reset
            </Button>
          )}
        </GlassCard>
      </section>

      {/* iOS Grouped Utility List */}
      <GlassCard padding="none" className="divide-y divide-white/[0.07] overflow-hidden">
        <button
          id="home-how-to-play-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onHowToPlay();
          }}
          className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-[11px] bg-[#B8AFDF]/14 text-[#B8AFDF] flex items-center justify-center">
              <BookOpen className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">How to Play</div>
              <div className="text-xs text-[#989AA3]">Rules, voting modes, and strategy</div>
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
          className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-[11px] bg-[#DEC492]/14 text-[#DEC492] flex items-center justify-center">
              <FolderPlus className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">
                Custom Categories &amp; Words
              </div>
              <div className="text-xs text-[#989AA3]">
                Add inside jokes, nicknames, or personal word decks
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#989AA3]" />
        </button>
      </GlassCard>
    </div>
  );
}
