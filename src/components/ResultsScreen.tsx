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
import type { ActiveRound, GameMode, LeaderboardEntry, RoundHistoryItem } from '../types/game';
import { isGuessMatch } from '../utils/gameLogic';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';
import { Button } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { GlassCard } from './ui/GlassCard';
import { InputField } from './ui/InputField';

interface ResultsScreenProps {
  round: ActiveRound;
  allowImposterGuess: boolean;
  gameMode?: GameMode;
  leaderboardEntries?: LeaderboardEntry[];
  roundHistory?: RoundHistoryItem[];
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
  roundHistory = [],
  onResolveRound,
  onPlayAgain,
  onChangeSetup,
  onChangeCategories,
  onEndTournament,
  onGoHome,
}: ResultsScreenProps) {
  const [guessInput, setGuessInput] = useState('');
  const [pendingGuessReview, setPendingGuessReview] = useState<string | null>(null);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);

  const isContinuous = gameMode === 'continuous';
  const imposters = round.assignments.filter((a) => a.isImposter);
  const imposterIds = new Set(imposters.map((i) => i.playerId));
  const caughtImposters = round.caughtImposterIds
    ? round.caughtImposterIds
    : round.votedPlayerIds.filter((id) => imposterIds.has(id));
  const wrongVotes = round.votedPlayerIds.filter((id) => !imposterIds.has(id));

  const isImposterCaught = caughtImposters.length > 0;
  const caughtAllImposters = caughtImposters.length === imposters.length;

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
      triggerHaptic('success');
      soundEngine.play('imposter-win', 0.85);
      setPendingGuessReview(null);
      onResolveRound('imposters', trimmed, true);
    } else if (isContinuous) {
      soundEngine.play('tap');
      setPendingGuessReview(trimmed);
    } else {
      triggerHaptic('success');
      soundEngine.play('victory', 0.85);
      onResolveRound('citizens', trimmed, false);
    }
  };

  const handleSkipGuess = () => {
    soundEngine.play('victory', 0.85);
    setPendingGuessReview(null);
    onResolveRound('citizens', '(Skipped)', false);
  };

  const votedPlayers = round.assignments.filter((a) =>
    round.votedPlayerIds.includes(a.playerId)
  );

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      {awaitingFinalGuess && pendingGuessReview ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-auto max-w-lg mx-auto w-full"
        >
          <GlassCard variant="champagne" padding="lg" className="text-center space-y-5 rounded-[28px]">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#DEC492]">Group Decision Required</span>
              <h1 className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
                Close Enough?
              </h1>
              <p className="text-xs sm:text-sm text-[#989AA3] leading-relaxed">
                Confirm whether the guess counts before locking Continuous Play tournament points.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              <div className="p-3.5 rounded-[16px] bg-[#101114]/65 border border-white/[0.08] space-y-1">
                <div className="text-[11px] text-[#989AA3]">Submitted Guess</div>
                <div className="text-base font-bold text-[#F5F5F7] break-words">
                  &ldquo;{pendingGuessReview}&rdquo;
                </div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[#101114]/65 border border-[#DEC492]/30 space-y-1">
                <div className="text-[11px] text-[#DEC492]">Actual Secret Word</div>
                <div className="text-base font-bold text-[#F5F5F7] break-words">
                  {round.secretWord.word}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                id="results-review-reject-btn"
                type="button"
                variant="primary"
                fullWidth
                haptic="medium"
                onClick={() => {
                  triggerHaptic('success');
                  soundEngine.play('victory', 0.85);
                  const attempt = pendingGuessReview;
                  setPendingGuessReview(null);
                  onResolveRound('citizens', attempt, false);
                }}
              >
                <CheckCircle2 className="w-4 h-4 stroke-[1.75]" />
                <span>Incorrect — Normal Players Win</span>
              </Button>

              <Button
                id="results-review-accept-btn"
                type="button"
                variant="danger"
                fullWidth
                haptic="medium"
                onClick={() => {
                  triggerHaptic('warning');
                  soundEngine.play('imposter-win', 0.85);
                  const attempt = pendingGuessReview;
                  setPendingGuessReview(null);
                  onResolveRound('imposters', attempt, true);
                }}
              >
                <EyeOff className="w-4 h-4 stroke-[1.75]" />
                <span>Close Enough — Imposter Wins (+5 pts)</span>
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      ) : awaitingFinalGuess ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-auto max-w-lg mx-auto w-full"
        >
          <GlassCard variant="danger" padding="lg" className="text-center space-y-5 rounded-[28px]">
            <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#FF453A]/18 border border-[#FF453A]/35 text-[#FF6961] flex items-center justify-center">
              <EyeOff className="w-8 h-8 stroke-[1.75]" />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#FF6961]">Imposter Caught</span>
              <h1 className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
                {(caughtImposters.length > 0
                  ? round.assignments.filter((a) => caughtImposters.includes(a.playerId))
                  : imposters
                )
                  .map((i) => i.playerName)
                  .join(' & ')}
              </h1>
              <p className="text-xs sm:text-sm text-[#F5F5F7]/85 max-w-md mx-auto leading-relaxed">
                {round.imposterClueType === 'category' ? (
                  <>
                    The group spotted you. You have <strong>one final chance</strong> to guess the
                    secret word in <strong>{round.category.name}</strong> and steal the win.
                  </>
                ) : (
                  <>
                    The group spotted you. You have <strong>one final chance</strong> to guess the
                    secret word and steal the win.
                  </>
                )}
              </p>
            </div>

            <form onSubmit={handleSubmitGuess} className="space-y-3 pt-1">
              <InputField
                id="results-imposter-guess-input"
                type="text"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder="Type your final guess..."
                autoFocus
                className="text-center text-base font-semibold"
              />

              <Button
                id="results-submit-guess-btn"
                type="submit"
                variant="primary"
                fullWidth
                disabled={!guessInput.trim()}
              >
                <Send className="w-4 h-4 stroke-[1.75]" />
                <span>Lock In Final Guess</span>
              </Button>
            </form>

            <button
              id="results-skip-guess-btn"
              type="button"
              onClick={handleSkipGuess}
              className="min-h-[44px] px-4 text-xs text-[#989AA3] hover:text-[#F5F5F7] underline underline-offset-4 cursor-pointer"
            >
              Skip guess &amp; reveal secret word
            </button>
          </GlassCard>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 my-auto"
        >
          {/* Winner Banner + Secret Word */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard
              variant={round.winner === 'citizens' ? 'champagne' : 'danger'}
              padding="lg"
              className="text-center space-y-2.5 flex flex-col justify-center"
            >
              <div
                className={`w-13 h-13 mx-auto rounded-[16px] flex items-center justify-center ${
                  round.winner === 'citizens'
                    ? 'bg-[#DEC492]/18 text-[#DEC492] border border-[#DEC492]/35'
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
                  className={`text-xs font-medium tabular-nums ${
                    round.winner === 'citizens' ? 'text-[#DEC492]' : 'text-[#FF6961]'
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
                      : caughtAllImposters
                      ? imposters.length > 1
                        ? 'You spotted all Imposters!'
                        : 'You spotted the Imposter!'
                      : 'You caught an Imposter on the vote!'
                    : round.imposterGuessCorrect
                    ? 'Caught — but the Imposter guessed the secret word!'
                    : wrongVotes.length > 0 && caughtImposters.length === 0
                    ? 'An innocent player was accused. The Imposter slipped away.'
                    : 'No Imposter was caught.'}
                </p>
              </div>
            </GlassCard>

            <GlassCard padding="lg" className="text-center space-y-2 flex flex-col justify-center">
              <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#DEC492]">
                <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>The Secret Word Was</span>
              </div>
              <div className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7] break-words">
                {round.secretWord.word}
              </div>
              <div className="text-xs text-[#989AA3]">Category: {round.category.name}</div>
            </GlassCard>
          </div>

          {/* Round Summary Details */}
          <GlassCard className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#FF6961]">
                  {imposters.length === 1 ? 'The Imposter' : 'The Imposters'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {imposters.map((imp) => (
                    <span
                      key={imp.playerId}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] bg-[#FF453A]/15 border border-[#FF453A]/30 text-xs font-semibold text-[#F5F5F7]"
                    >
                      <EyeOff className="w-3.5 h-3.5 text-[#FF6961] stroke-[1.75]" />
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
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] border text-xs font-semibold ${
                            wasImp
                              ? 'bg-[#30D158]/15 border-[#30D158]/35 text-[#30D158]'
                              : 'bg-white/[0.05] border-white/10 text-[#F5F5F7]'
                          }`}
                        >
                          {wasImp ? (
                            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-[#FF6961] stroke-[1.75]" />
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
                      className="text-xs font-medium text-[#B8AFDF] hover:underline cursor-pointer"
                    >
                      Close enough? Award Imposter Win
                    </button>
                  )}
              </div>
            )}
          </GlassCard>

          {/* Continuous Play Live Leaderboard */}
          {isContinuous && leaderboardEntries.length > 0 && (
            <LeaderboardPanel
              entries={leaderboardEntries}
              roundNumber={round.roundNumber}
              roundHistory={roundHistory}
              title="Tournament Leaderboard"
            />
          )}

          {/* Actions */}
          {isContinuous ? (
            <div className="space-y-2.5 pt-1">
              <Button
                id="results-next-round-btn"
                type="button"
                variant="primary"
                fullWidth
                haptic="medium"
                onClick={() => {
                  soundEngine.play('tap');
                  onPlayAgain();
                }}
              >
                <span>Next Round</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </Button>

              <div className="grid grid-cols-2 gap-2.5">
                {onChangeCategories && (
                  <Button
                    id="results-change-categories-btn"
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      soundEngine.play('tap');
                      onChangeCategories();
                    }}
                  >
                    <FolderOpen className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
                    <span>Categories</span>
                  </Button>
                )}

                <Button
                  id="results-end-game-btn"
                  type="button"
                  variant="secondary"
                  size="md"
                  className="text-[#FF6961] border-[#FF453A]/30 bg-[#FF453A]/10 hover:bg-[#FF453A]/18"
                  onClick={() => {
                    soundEngine.play('tap');
                    setConfirmEndOpen(true);
                  }}
                >
                  <Flag className="w-4 h-4 stroke-[1.75]" />
                  <span>End Game</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              <Button
                id="results-play-again-btn"
                type="button"
                variant="primary"
                fullWidth
                haptic="medium"
                onClick={() => {
                  soundEngine.play('tap');
                  onPlayAgain();
                }}
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" />
                <span>Play Again (New Word)</span>
              </Button>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  id="results-change-setup-btn"
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    soundEngine.play('tap');
                    onChangeSetup();
                  }}
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
                  <span>Change Setup</span>
                </Button>

                <Button
                  id="results-home-btn"
                  type="button"
                  variant="secondary"
                  size="md"
                  className="text-[#989AA3]"
                  onClick={() => {
                    soundEngine.play('tap');
                    onGoHome();
                  }}
                >
                  <Home className="w-4 h-4 stroke-[1.75]" />
                  <span>Home</span>
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      <ConfirmDialog
        open={confirmEndOpen}
        onClose={() => setConfirmEndOpen(false)}
        onConfirm={() => {
          soundEngine.play('victory');
          setConfirmEndOpen(false);
          onEndTournament?.();
        }}
        icon={<Crown className="w-6 h-6 text-[#DEC492] stroke-[1.75]" />}
        title="End Tournament?"
        description="Finish Continuous Play now and declare the tournament winner based on current standings?"
        cancelLabel="Keep Playing"
        confirmLabel="Declare Winner"
        confirmVariant="primary"
        confirmButtonId="confirm-end-tournament-btn"
      />
    </div>
  );
}
