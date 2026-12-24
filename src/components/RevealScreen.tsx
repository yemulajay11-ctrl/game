import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Hand, Lock, ShieldCheck, Smartphone, Sparkles, Users } from 'lucide-react';
import type { RevealMode, RoundAssignment } from '../types/game';
import { soundEngine } from '../utils/sound';

interface RevealScreenProps {
  assignments: RoundAssignment[];
  categoryName: string;
  secretWord: string;
  revealMode: RevealMode;
  impostersKnowEachOther: boolean;
  onComplete: () => void;
}

type RevealStage = 'handoff' | 'sealed' | 'revealed' | 'clearing';

export function RevealScreen({
  assignments,
  categoryName,
  secretWord,
  revealMode,
  impostersKnowEachOther,
  onComplete,
}: RevealScreenProps) {
  const [playerIndex, setPlayerIndex] = useState(0);
  const [stage, setStage] = useState<RevealStage>('handoff');
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const pointerStartYRef = useRef<number | null>(null);

  const currentPlayer = assignments[playerIndex];
  const totalImposters = assignments.filter((a) => a.isImposter).length;

  // Strictly compute fellow imposters ONLY when the active card belongs to an imposter
  // AND multiple imposters exist AND team awareness is enabled.
  const fellowImposterNames =
    currentPlayer?.isImposter && totalImposters >= 2 && impostersKnowEachOther
      ? assignments
          .filter((a) => a.isImposter && a.playerId !== currentPlayer.playerId)
          .map((a) => a.playerName)
      : [];

  const isTeamAwareImposter =
    Boolean(currentPlayer?.isImposter) &&
    totalImposters >= 2 &&
    impostersKnowEachOther &&
    fellowImposterNames.length > 0;

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        window.clearInterval(holdTimerRef.current);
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
    if (currentPlayer?.isImposter) {
      soundEngine.play('imposter', 0.8);
    } else {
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
    stopHold();
    soundEngine.play('hide');
    setStage('clearing');

    window.setTimeout(() => {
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
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-lg mx-auto w-full">
      {/* Minimal Progress Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#989AA3]">
          <span className="font-medium text-[#D8C08E]">Role Reveal</span>
          <span className="font-medium tabular-nums">
            Player {playerIndex + 1} of {assignments.length}
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#D8C08E] transition-all duration-300"
            style={{
              width: `${((playerIndex + (stage === 'revealed' ? 1 : 0.35)) / assignments.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Immersive Centered Reveal Stage */}
      <div className="my-auto py-4">
        <AnimatePresence mode="wait">
          {stage === 'handoff' && (
            <motion.div
              key={`handoff-${currentPlayer.playerId}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="surface-card rounded-[30px] p-7 sm:p-9 text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D8C08E]/12 border border-[#D8C08E]/25 text-[#D8C08E] flex items-center justify-center">
                <Smartphone className="w-8 h-8 stroke-[1.65]" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#989AA3]">
                  Pass the phone to
                </p>
                <h1 className="font-display-title text-3xl sm:text-4xl font-bold text-[#F5F5F7] break-words">
                  {currentPlayer.playerName}
                </h1>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.07] text-xs sm:text-sm text-[#989AA3] flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D8C08E] shrink-0" />
                <span>Make sure nobody else is looking.</span>
              </div>

              <button
                id="reveal-im-ready-btn"
                type="button"
                onClick={handleReady}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-base font-semibold cursor-pointer"
              >
                I&apos;m Ready
              </button>
            </motion.div>
          )}

          {stage === 'sealed' && (
            <motion.div
              key={`sealed-${currentPlayer.playerId}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="surface-card-gold rounded-[30px] p-7 sm:p-9 text-center space-y-6 select-none"
            >
              <div className="space-y-1">
                <span className="text-xs font-medium text-[#D8C08E]">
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
                className="relative w-full min-h-[144px] py-10 px-6 rounded-[24px] bg-black/30 border border-[#D8C08E]/35 hover:border-[#D8C08E]/65 overflow-hidden flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer touch-pan-y"
              >
                {revealMode === 'hold' && holdProgress > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 bg-[#D8C08E]/20 transition-none"
                    style={{ width: `${holdProgress}%` }}
                  />
                )}
                <div className="relative w-14 h-14 rounded-2xl bg-[#D8C08E]/15 text-[#D8C08E] flex items-center justify-center">
                  {revealMode === 'hold' ? (
                    <Hand className="w-7 h-7 stroke-[1.65]" />
                  ) : (
                    <Eye className="w-7 h-7 stroke-[1.65]" />
                  )}
                </div>
                <span className="relative text-sm font-semibold text-[#D8C08E]">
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
            </motion.div>
          )}

          {stage === 'revealed' && (
            <motion.div
              key={`revealed-${currentPlayer.playerId}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`rounded-[32px] p-7 sm:p-10 text-center space-y-5 ${
                currentPlayer.isImposter ? 'surface-card-imposter' : 'surface-card-gold'
              }`}
            >
              {currentPlayer.isImposter ? (
                /* IMPOSTER SCREEN — NEVER receives or renders secretWord */
                <>
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FF453A]/18 border border-[#FF453A]/35 text-[#FF6961] flex items-center justify-center">
                    {isTeamAwareImposter ? (
                      <Users className="w-8 h-8 stroke-[1.75]" />
                    ) : (
                      <EyeOff className="w-8 h-8 stroke-[1.75]" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#FF453A]/20 text-[#FF6961] text-[11px] font-semibold uppercase tracking-[0.14em]">
                      {isTeamAwareImposter ? 'Imposter · Team Mode' : 'Imposter'}
                    </span>
                    <h2 className="font-display-title text-2xl sm:text-4xl font-bold text-[#F5F5F7]">
                      {totalImposters >= 2 ? 'YOU ARE AN IMPOSTER' : 'YOU ARE THE IMPOSTER'}
                    </h2>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] space-y-1">
                    <div className="text-[11px] uppercase tracking-[0.14em] text-[#989AA3]">
                      Category
                    </div>
                    <div className="text-lg font-semibold text-[#F5F5F7]">{categoryName}</div>
                  </div>

                  {isTeamAwareImposter ? (
                    <div className="p-4 rounded-2xl bg-[#FF453A]/10 border border-[#FF453A]/25 space-y-2.5">
                      <div className="text-xs font-medium text-[#FF6961]">
                        Your fellow {fellowImposterNames.length === 1 ? 'imposter' : 'imposters'}:
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {fellowImposterNames.map((name) => (
                          <span
                            key={name}
                            className="px-3 py-1.5 rounded-xl bg-black/35 border border-[#FF453A]/35 text-sm font-semibold text-[#F5F5F7]"
                          >
                            {name}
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

                  <button
                    id="reveal-hide-btn"
                    type="button"
                    onClick={handleHideAndNext}
                    className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#FF453A] hover:bg-[#FF5B52] active:scale-[0.985] text-white text-base font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {playerIndex + 1 < assignments.length
                        ? 'Hide Role & Pass'
                        : 'Hide Role & Start'}
                    </span>
                  </button>
                </>
              ) : (
                /* NORMAL PLAYER SCREEN — Never shows imposter identities */
                <>
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D8C08E]/15 border border-[#D8C08E]/30 text-[#D8C08E] flex items-center justify-center">
                    <Sparkles className="w-8 h-8 stroke-[1.75]" />
                  </div>

                  <div className="space-y-2.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#D8C08E]/15 text-[#D8C08E] text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Your Secret Word
                    </span>
                    <h2 className="font-display-title text-3xl sm:text-5xl font-bold text-[#F5F5F7] break-words leading-[1.12]">
                      {secretWord}
                    </h2>
                  </div>

                  <div className="text-xs sm:text-sm text-[#989AA3]">
                    Category: <span className="text-[#F5F5F7] font-medium">{categoryName}</span>
                  </div>

                  <button
                    id="reveal-hide-btn"
                    type="button"
                    onClick={handleHideAndNext}
                    className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {playerIndex + 1 < assignments.length
                        ? 'Hide Word & Pass'
                        : 'Hide Word & Start'}
                    </span>
                  </button>
                </>
              )}
            </motion.div>
          )}

          {stage === 'clearing' && (
            <motion.div
              key="clearing-shield"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="surface-card rounded-[30px] p-10 text-center space-y-3"
            >
              <Lock className="w-8 h-8 text-[#D8C08E] mx-auto stroke-[1.75]" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#989AA3]">
                Card Hidden
              </p>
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
