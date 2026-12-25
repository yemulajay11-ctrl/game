import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Hand, Lock, ShieldCheck, Smartphone, Sparkles, Users } from 'lucide-react';
import type { ImposterClueType, RevealMode, RoundAssignment } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface RevealScreenProps {
  assignments: RoundAssignment[];
  categoryName: string;
  secretWord: string;
  revealMode: RevealMode;
  impostersKnowEachOther: boolean;
  imposterClueType: ImposterClueType;
  imposterKnowsClue: boolean;
  imposterClueWord: string | null;
  onComplete: () => void;
}

type RevealStage = 'handoff' | 'sealed' | 'revealed' | 'clearing';

export function RevealScreen({
  assignments,
  categoryName,
  secretWord,
  revealMode,
  impostersKnowEachOther,
  imposterClueType,
  imposterKnowsClue,
  imposterClueWord,
  onComplete,
}: RevealScreenProps) {
  const [playerIndex, setPlayerIndex] = useState(0);
  const [stage, setStage] = useState<RevealStage>('handoff');
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const pointerStartYRef = useRef<number | null>(null);

  const currentPlayer = assignments[playerIndex];
  const totalImposters = assignments.filter((a) => a.isImposter).length;

  const fellowImposterNames =
    currentPlayer?.isImposter && totalImposters >= 2 && impostersKnowEachOther
      ? assignments
          .filter((a) => a.isImposter && a.playerId !== currentPlayer.playerId)
          .map((a) => a.playerName)
      : [];

  const isBlindAlternativeImposter =
    Boolean(currentPlayer?.isImposter) &&
    imposterClueType === 'same_category_word' &&
    !imposterKnowsClue &&
    Boolean(imposterClueWord);

  const showImposterCard = Boolean(currentPlayer?.isImposter) && !isBlindAlternativeImposter;

  const isTeamAwareImposter =
    showImposterCard &&
    totalImposters >= 2 &&
    impostersKnowEachOther &&
    fellowImposterNames.length > 0;

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        window.clearInterval(holdTimerRef.current);
      }
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const stopHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    pointerStartYRef.current = null;
    setHoldProgress(0);
  };

  const triggerReveal = () => {
    stopHold();
    setStage('revealed');
    if (showImposterCard) {
      triggerHaptic('warning');
      soundEngine.play('imposter', 0.8);
    } else {
      triggerHaptic('success');
      soundEngine.play('reveal', 0.75);
    }
  };

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'sealed' || revealMode !== 'hold') return;

    stopHold();
    pointerStartYRef.current = e.clientY;
    const startTime = Date.now();
    const duration = 320;
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        triggerReveal();
      }
    }, 16);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (pointerStartYRef.current !== null && Math.abs(e.clientY - pointerStartYRef.current) > 8) {
      stopHold();
    }
  };

  const handleReady = () => {
    soundEngine.play('tap');
    setStage('sealed');
  };

  const handleHideAndNext = () => {
    if (stage === 'clearing') return;
    stopHold();
    soundEngine.play('hide');
    setStage('clearing');

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      if (playerIndex + 1 < assignments.length) {
        setPlayerIndex((prev) => prev + 1);
        setStage('handoff');
      } else {
        onComplete();
      }
    }, 220);
  };

  if (!currentPlayer) return null;

  return (
    <div className="relative flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-lg mx-auto w-full">
      {/* Subtle Ambient Light behind revealed card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10 overflow-hidden"
      >
        <div
          className={`w-72 h-72 rounded-full blur-3xl transition-colors duration-500 ${
            stage === 'revealed'
              ? showImposterCard
                ? 'bg-[#FF453A]/[0.08]'
                : 'bg-[#DEC492]/[0.08]'
              : 'bg-[#B8AFDF]/[0.04]'
          }`}
        />
      </div>

      {/* Minimal Progress Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#989AA3]">
          <span className="font-medium text-[#DEC492]">Role Reveal</span>
          <span className="font-medium tabular-nums">
            Player {playerIndex + 1} of {assignments.length}
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#DEC492] transition-all duration-300"
            style={{
              width: `${((playerIndex + (stage === 'revealed' ? 1 : 0.35)) / assignments.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Distraction-Free Reveal Stage */}
      <div className="my-auto py-4">
        <AnimatePresence mode="wait">
          {stage === 'handoff' && (
            <motion.div
              key={`handoff-${currentPlayer.playerId}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <GlassCard variant="elevated" padding="lg" className="text-center space-y-6">
                <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#DEC492]/12 border border-[#DEC492]/25 text-[#DEC492] flex items-center justify-center">
                  <Smartphone className="w-8 h-8 stroke-[1.6]" />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#989AA3]">Pass the phone to</p>
                  <div className="flex items-center justify-center gap-3">
                    <PlayerAvatar name={currentPlayer.playerName} size="md" tone="champagne" />
                    <h1 className="font-display-title text-3xl sm:text-4xl font-bold text-[#F5F5F7] break-words">
                      {currentPlayer.playerName}
                    </h1>
                  </div>
                </div>

                <div className="px-4 py-3 rounded-[14px] bg-white/[0.04] border border-white/[0.07] text-xs sm:text-sm text-[#989AA3] flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#DEC492] shrink-0 stroke-[1.75]" />
                  <span>Make sure nobody else is looking.</span>
                </div>

                <Button
                  id="reveal-im-ready-btn"
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={handleReady}
                >
                  I&apos;m Ready
                </Button>
              </GlassCard>
            </motion.div>
          )}

          {stage === 'sealed' && (
            <motion.div
              key={`sealed-${currentPlayer.playerId}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
            >
              <GlassCard
                variant="champagne"
                padding="lg"
                className="text-center space-y-6 select-none"
              >
                <div className="space-y-1">
                  <span className="text-xs font-medium text-[#DEC492]">
                    {currentPlayer.playerName}
                  </span>
                  <h2 className="text-2xl font-bold text-[#F5F5F7]">
                    {revealMode === 'hold' ? 'Press & Hold to Reveal' : 'Tap to Reveal Your Role'}
                  </h2>
                  <p className="text-xs text-[#989AA3]">Keep the screen angled toward yourself.</p>
                </div>

                <button
                  id="reveal-unlock-btn"
                  type="button"
                  onClick={revealMode === 'tap' ? triggerReveal : undefined}
                  onPointerDown={startHold}
                  onPointerMove={handlePointerMove}
                  onPointerUp={stopHold}
                  onPointerLeave={stopHold}
                  onPointerCancel={stopHold}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerReveal();
                    }
                  }}
                  className="relative w-full min-h-[148px] py-10 px-6 rounded-[22px] bg-[#101114]/65 border border-[#DEC492]/30 hover:border-[#DEC492]/60 overflow-hidden flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer touch-pan-y"
                >
                  {revealMode === 'hold' && holdProgress > 0 && (
                    <div
                      className="absolute inset-y-0 left-0 bg-[#DEC492]/20 transition-none"
                      style={{ width: `${holdProgress}%` }}
                    />
                  )}
                  <div className="relative w-14 h-14 rounded-[16px] bg-[#DEC492]/15 text-[#DEC492] flex items-center justify-center">
                    {revealMode === 'hold' ? (
                      <Hand className="w-7 h-7 stroke-[1.6]" />
                    ) : (
                      <Eye className="w-7 h-7 stroke-[1.6]" />
                    )}
                  </div>
                  <span className="relative text-sm font-semibold text-[#DEC492]">
                    {revealMode === 'hold' ? 'Hold Here to Open' : 'Tap to Open Card'}
                  </span>
                </button>

                {revealMode === 'hold' && (
                  <button
                    type="button"
                    onClick={triggerReveal}
                    className="min-h-[44px] px-3 text-xs text-[#989AA3] hover:text-[#F5F5F7] underline underline-offset-4 cursor-pointer"
                  >
                    Prefer single tap? Tap here to reveal
                  </button>
                )}
              </GlassCard>
            </motion.div>
          )}

          {stage === 'revealed' && (
            <motion.div
              key={`revealed-${currentPlayer.playerId}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            >
              <GlassCard
                variant={showImposterCard ? 'danger' : 'champagne'}
                padding="lg"
                className="text-center space-y-5 rounded-[28px]"
              >
                {showImposterCard ? (
                  <>
                    <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#FF453A]/16 border border-[#FF453A]/30 text-[#FF6961] flex items-center justify-center">
                      {isTeamAwareImposter ? (
                        <Users className="w-8 h-8 stroke-[1.75]" />
                      ) : (
                        <EyeOff className="w-8 h-8 stroke-[1.75]" />
                      )}
                    </div>

                    <div className="space-y-2">
                      <span className="inline-block px-3 py-1 rounded-[10px] bg-[#FF453A]/18 text-[#FF6961] text-xs font-semibold">
                        {isTeamAwareImposter ? 'Imposter · Team Mode' : 'Imposter'}
                      </span>
                      <h2 className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
                        {totalImposters >= 2 ? 'YOU ARE AN IMPOSTER' : 'YOU ARE THE IMPOSTER'}
                      </h2>
                    </div>

                    {imposterClueType === 'category' && (
                      <div className="p-4 rounded-[18px] bg-[#101114]/65 border border-white/[0.08] space-y-1">
                        <div className="text-xs text-[#989AA3]">Category</div>
                        <div className="text-lg font-semibold text-[#F5F5F7]">{categoryName}</div>
                      </div>
                    )}

                    {imposterClueType === 'same_category_word' &&
                      (imposterClueWord ? (
                        <div
                          id="reveal-imposter-clue-box"
                          className={`p-4 rounded-[18px] bg-[#101114]/65 border ${
                            imposterKnowsClue
                              ? 'border-[#DEC492]/28 space-y-1.5'
                              : 'border-white/[0.08]'
                          }`}
                        >
                          {imposterKnowsClue && (
                            <div className="text-xs font-medium text-[#DEC492]">
                              Your alternative word
                            </div>
                          )}
                          <div className="font-display-title text-2xl sm:text-3xl font-bold text-[#F5F5F7] break-words">
                            {imposterClueWord}
                          </div>
                        </div>
                      ) : (
                        <div
                          id="reveal-imposter-no-hint-box"
                          className="p-4 rounded-[18px] bg-[#101114]/65 border border-white/[0.08] space-y-1"
                        >
                          <div className="text-sm font-semibold text-[#F5F5F7]">No Alternative Available</div>
                          <p className="text-xs text-[#989AA3]">
                            This category needs at least 2 distinct words for an alternative word.
                          </p>
                        </div>
                      ))}

                    {imposterClueType === 'none' && (
                      <div
                        id="reveal-imposter-no-hint-box"
                        className="p-4 rounded-[18px] bg-[#101114]/65 border border-white/[0.08] space-y-1"
                      >
                        <div className="text-sm font-semibold text-[#F5F5F7]">No Hint</div>
                        <p className="text-xs text-[#989AA3]">
                          Listen closely and deduce the secret word.
                        </p>
                      </div>
                    )}

                    {isTeamAwareImposter ? (
                      <div className="p-4 rounded-[18px] bg-[#FF453A]/10 border border-[#FF453A]/25 space-y-2.5">
                        <div className="text-xs font-medium text-[#FF6961]">
                          Your fellow {fellowImposterNames.length === 1 ? 'imposter' : 'imposters'}:
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {fellowImposterNames.map((name) => (
                            <span
                              key={name}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[12px] bg-[#101114]/70 border border-[#FF453A]/30 text-sm font-semibold text-[#F5F5F7]"
                            >
                              <PlayerAvatar name={name} size="sm" tone="danger" />
                              <span>{name}</span>
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[#F5F5F7]/85 leading-relaxed pt-1">
                          You are on the same team. Work together without revealing yourselves.
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-[#FF6961] font-medium">
                        Blend in. Don&apos;t get caught.
                      </p>
                    )}

                    <Button
                      id="reveal-hide-btn"
                      type="button"
                      variant="danger"
                      fullWidth
                      onClick={handleHideAndNext}
                    >
                      <Lock className="w-4 h-4 stroke-[1.75]" />
                      <span>
                        {playerIndex + 1 < assignments.length
                          ? 'Hide Role & Pass'
                          : 'Hide Role & Start'}
                      </span>
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#DEC492]/15 border border-[#DEC492]/30 text-[#DEC492] flex items-center justify-center">
                      <Sparkles className="w-8 h-8 stroke-[1.75]" />
                    </div>

                    <div className="space-y-2.5">
                      <span className="inline-block px-3 py-1 rounded-[10px] bg-[#DEC492]/15 text-[#DEC492] text-xs font-semibold">
                        Your Secret Word
                      </span>
                      <h2 className="font-display-title text-3xl sm:text-5xl font-bold text-[#F5F5F7] break-words leading-[1.12]">
                        {isBlindAlternativeImposter ? imposterClueWord : secretWord}
                      </h2>
                    </div>

                    <div className="text-xs sm:text-sm text-[#989AA3]">
                      Category: <span className="text-[#F5F5F7] font-medium">{categoryName}</span>
                    </div>

                    <Button
                      id="reveal-hide-btn"
                      type="button"
                      variant="primary"
                      fullWidth
                      onClick={handleHideAndNext}
                    >
                      <Lock className="w-4 h-4 stroke-[1.75]" />
                      <span>
                        {playerIndex + 1 < assignments.length
                          ? 'Hide Word & Pass'
                          : 'Hide Word & Start'}
                      </span>
                    </Button>
                  </>
                )}
              </GlassCard>
            </motion.div>
          )}

          {stage === 'clearing' && (
            <motion.div
              key="clearing-shield"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <GlassCard padding="lg" className="text-center space-y-3 py-12">
                <Lock className="w-8 h-8 text-[#DEC492] mx-auto stroke-[1.75]" />
                <p className="text-xs font-semibold tracking-wider text-[#989AA3]">
                  Card Hidden
                </p>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-center text-xs text-[#989AA3]">
        {stage === 'revealed'
          ? 'Tap Hide before passing the phone.'
          : 'Private pass-and-play protection active.'}
      </p>
    </div>
  );
}
