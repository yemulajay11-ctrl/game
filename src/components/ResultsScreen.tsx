import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  EyeOff,
  Flag,
  FolderOpen,
  Home,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ActiveRound, GameMode, LeaderboardEntry } from '../types/game';
import { isGuessMatch } from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';

interface ResultsScreenProps {
  round: ActiveRound;
  allowImposterGuess: boolean;
  gameMode?: GameMode;
  leaderboardEntries?: LeaderboardEntry[];
  onResolveRound: (
    winner: 'citizens' | 'imposters',
    guessAttempt: string | null,
    guessCorrect: boolean | null
  ) => void;
  onPlayAgain: () => void;
  onChangeSetup: () => void;
  onChangeCategories?: () => void;
  onEndTournament?: () => void;
  onGoHome: () => void;
}

export function ResultsScreen({
  round,
  allowImposterGuess,
  gameMode = 'quick',
  leaderboardEntries = [],
  onResolveRound,
  onPlayAgain,
  onChangeSetup,
  onChangeCategories,
  onEndTournament,
  onGoHome,
}: ResultsScreenProps) {
  const [guessInput, setGuessInput] = useState('');
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);

  const isContinuous = gameMode === 'continuous';
  const imposters = round.assignments.filter((a) => a.isImposter);
  const imposterIds = new Set(imposters.map((i) => i.playerId));
  const caughtImposters = round.caughtImposterIds
    ? round.caughtImposterIds
    : round.votedPlayerIds.filter((id) => imposterIds.has(id));
  const wrongVotes = round.votedPlayerIds.filter((id) => !imposterIds.has(id));

  const isImposterCaught = isContinuous
    ? caughtImposters.length > 0
    : caughtImposters.length === imposters.length;

  const awaitingFinalGuess =
    round.winner === null && isImposterCaught && allowImposterGuess;

  useEffect(() => {
    if (round.winner !== null) return;
    if (!isImposterCaught) {
      soundEngine.play('imposter-win', 0.8);
      onResolveRound('imposters', null, null);
    } else if (!allowImposterGuess) {
      soundEngine.play('victory', 0.8);
      onResolveRound('citizens', null, null);
    }
  }, [round.winner, isImposterCaught, allowImposterGuess, onResolveRound]);

  const handleSubmitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guessInput.trim();
    if (!trimmed) return;

    const matched = isGuessMatch(trimmed, round.secretWord.word);
    if (matched) {
      soundEngine.play('imposter-win', 0.85);
      onResolveRound('imposters', trimmed, true);
    } else {
      soundEngine.play('victory', 0.85);
      onResolveRound('citizens', trimmed, false);
    }
  };

  const handleSkipGuess = () => {
    soundEngine.play('victory', 0.85);
    onResolveRound('citizens', '(Skipped)', false);
  };

  const votedPlayers = round.assignments.filter((a) =>
    round.votedPlayerIds.includes(a.playerId)
  );

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      {awaitingFinalGuess ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-auto max-w-lg mx-auto w-full"
        >
          <div className="surface-card-imposter rounded-[30px] p-6 sm:p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FF453A]/18 border border-[#FF453A]/35 text-[#FF6961] flex items-center justify-center">
              <EyeOff className="w-8 h-8 stroke-[1.75]" />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6961]">
                Imposter Caught
              </span>
              <h1 className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
                {(caughtImposters.length > 0
                  ? round.assignments.filter((a) => caughtImposters.includes(a.playerId))
                  : imposters
                )
                  .map((i) => i.playerName)
                  .join(' & ')}
              </h1>
              <p className="text-xs sm:text-sm text-[#F5F5F7]/85 max-w-md mx-auto leading-relaxed">
                The group spotted you. You have <strong>one final chance</strong> to guess the
                secret word in <strong>{round.category.name}</strong> and steal the win.
              </p>
            </div>

            <form onSubmit={handleSubmitGuess} className="space-y-3 pt-1">
              <input
                id="results-imposter-guess-input"
                type="text"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder="Type your final guess..."
                autoFocus
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-black/35 border border-[#FF6961]/35 focus:border-[#D8C08E] focus:outline-none text-center text-base font-semibold text-[#F5F5F7] placeholder:text-[#989AA3]/65"
              />

              <button
                id="results-submit-guess-btn"
                type="submit"
                disabled={!guessInput.trim()}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Lock In Final Guess</span>
              </button>
            </form>

            <button
              id="results-skip-guess-btn"
              type="button"
              onClick={handleSkipGuess}
              className="min-h-[44px] px-4 text-xs text-[#989AA3] hover:text-[#F5F5F7] underline underline-offset-4 cursor-pointer"
            >
              Skip guess &amp; reveal secret word
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 my-auto"
        >
          {/* Winner Banner + Secret Word Two-Column on Tablet/Desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`rounded-[26px] p-6 text-center space-y-2.5 flex flex-col justify-center ${
                round.winner === 'citizens' ? 'surface-card-gold' : 'surface-card-imposter'
              }`}
            >
              <div
                className={`w-13 h-13 mx-auto rounded-2xl flex items-center justify-center ${
                  round.winner === 'citizens'
                    ? 'bg-[#D8C08E]/18 text-[#D8C08E] border border-[#D8C08E]/35'
                    : 'bg-[#FF453A]/18 text-[#FF6961] border border-[#FF453A]/35'
                }`}
              >
                {round.winner === 'citizens' ? (
                  <Crown className="w-6 h-6 stroke-[1.75]" />
                ) : (
                  <EyeOff className="w-6 h-6 stroke-[1.75]" />
                )}
              </div>

              <div className="space-y-1">
                <span
                  className={`text-xs font-medium ${
                    round.winner === 'citizens' ? 'text-[#D8C08E]' : 'text-[#FF6961]'
                  }`}
                >
                  Round {round.roundNumber} Result
                </span>
                <h1 className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
                  {round.winner === 'citizens' ? 'Normal Players Win!' : 'Imposter Wins!'}
                </h1>
                <p className="text-xs sm:text-sm text-[#989AA3] leading-relaxed">
                  {round.winner === 'citizens'
                    ? round.imposterGuessAttempt
                      ? 'The Imposter was caught and missed the final guess.'
                      : 'You spotted the Imposter!'
                    : round.imposterGuessCorrect
                    ? 'Caught — but the Imposter guessed the secret word!'
                    : wrongVotes.length > 0 && caughtImposters.length === 0
                    ? 'An innocent player was accused. The Imposter slipped away.'
                    : 'At least one Imposter escaped detection.'}
                </p>
              </div>
            </div>

            <div className="surface-card rounded-[26px] p-6 text-center space-y-2 flex flex-col justify-center">
              <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#D8C08E]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Secret Word Was</span>
              </div>
              <div className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7] break-words">
                {round.secretWord.word}
              </div>
              <div className="text-xs text-[#989AA3]">Category: {round.category.name}</div>
            </div>
          </div>

          {/* Round Summary Details */}
          <div className="surface-card rounded-[24px] p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#FF6961]">
                  {imposters.length === 1 ? 'The Imposter' : 'The Imposters'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {imposters.map((imp) => (
                    <span
                      key={imp.playerId}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF453A]/15 border border-[#FF453A]/30 text-xs font-semibold text-[#F5F5F7]"
                    >
                      <EyeOff className="w-3.5 h-3.5 text-[#FF6961]" />
                      {imp.playerName}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#989AA3]">Accused Player(s)</div>
                <div className="flex flex-wrap gap-2">
                  {votedPlayers.length > 0 ? (
                    votedPlayers.map((vp) => {
                      const wasImp = imposterIds.has(vp.playerId);
                      return (
                        <span
                          key={vp.playerId}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                            wasImp
                              ? 'bg-[#30D158]/15 border-[#30D158]/35 text-[#30D158]'
                              : 'bg-white/[0.05] border-white/10 text-[#F5F5F7]'
                          }`}
                        >
                          {wasImp ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-[#FF6961]" />
                          )}
                          {vp.playerName}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs text-[#989AA3]">No majority (tie)</span>
                  )}
                </div>
              </div>
            </div>

            {round.imposterGuessAttempt && (
              <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[#989AA3]">Imposter&apos;s Guess: </span>
                  <span className="font-semibold text-[#F5F5F7]">
                    &ldquo;{round.imposterGuessAttempt}&rdquo;
                  </span>
                </div>
                {round.winner === 'citizens' &&
                  round.imposterGuessAttempt !== '(Skipped)' &&
                  !isContinuous && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('imposter-win', 0.8);
                        onResolveRound('imposters', round.imposterGuessAttempt, true);
                      }}
                      className="text-xs font-medium text-[#5E9EFF] hover:underline cursor-pointer"
                    >
                      Close enough? Award Imposter Win
                    </button>
                  )}
              </div>
            )}
          </div>

          {/* Continuous Play Live Leaderboard */}
          {isContinuous && leaderboardEntries.length > 0 && (
            <LeaderboardPanel
              entries={leaderboardEntries}
              roundNumber={round.roundNumber}
              title="Tournament Leaderboard"
            />
          )}

          {/* Actions */}
          {isContinuous ? (
            <div className="space-y-2.5 pt-1">
              <button
                id="results-next-round-btn"
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onPlayAgain();
                }}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next Round</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                {onChangeCategories && (
                  <button
                    id="results-change-categories-btn"
                    type="button"
                    onClick={() => {
                      soundEngine.play('tap');
                      onChangeCategories();
                    }}
                    className="min-h-[48px] py-3 px-4 rounded-2xl btn-apple-secondary text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FolderOpen className="w-4 h-4 text-[#D8C08E]" />
                    <span>Categories</span>
                  </button>
                )}

                <button
                  id="results-end-game-btn"
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setConfirmEndOpen(true);
                  }}
                  className="min-h-[48px] py-3 px-4 rounded-2xl bg-[#FF453A]/12 hover:bg-[#FF453A]/20 border border-[#FF453A]/30 text-xs sm:text-sm font-semibold text-[#FF6961] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>End Game</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              <button
                id="results-play-again-btn"
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onPlayAgain();
                }}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again (New Word)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  id="results-change-setup-btn"
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onChangeSetup();
                  }}
                  className="min-h-[48px] py-3 px-4 rounded-2xl btn-apple-secondary text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#D8C08E]" />
                  <span>Change Setup</span>
                </button>

                <button
                  id="results-home-btn"
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onGoHome();
                  }}
                  className="min-h-[48px] py-3 px-4 rounded-2xl btn-apple-secondary text-xs sm:text-sm font-semibold text-[#989AA3] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Confirmation Modal Before Ending Tournament */}
      {confirmEndOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
          onClick={() => setConfirmEndOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[28px] apple-glass-nav p-6 text-center space-y-4 max-h-[88dvh] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#D8C08E]/15 text-[#D8C08E] flex items-center justify-center">
              <Crown className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#F5F5F7]">End Tournament?</h2>
              <p className="text-xs text-[#989AA3] leading-relaxed">
                Finish Continuous Play now and declare the tournament winner based on current
                standings?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setConfirmEndOpen(false);
                }}
                className="min-h-[44px] py-2.5 rounded-xl btn-apple-secondary text-xs font-semibold cursor-pointer"
              >
                Keep Playing
              </button>
              <button
                id="confirm-end-tournament-btn"
                type="button"
                onClick={() => {
                  soundEngine.play('victory');
                  setConfirmEndOpen(false);
                  onEndTournament?.();
                }}
                className="min-h-[44px] py-2.5 rounded-xl btn-gold-primary text-xs font-semibold cursor-pointer"
              >
                Declare Winner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
