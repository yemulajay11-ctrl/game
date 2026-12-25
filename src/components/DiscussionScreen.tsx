import { useEffect, useState } from 'react';
import {
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Timer,
  Users,
  Vote,
} from 'lucide-react';
import type { Difficulty, ImposterClueType, TimerDuration } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface DiscussionScreenProps {
  categoryName: string;
  categoryIcon: string;
  playerCount: number;
  imposterCount: number;
  difficulty: Difficulty;
  initialTimer: TimerDuration;
  startingPlayerName: string;
  playerNames: string[];
  imposterClueType?: ImposterClueType;
  onStartVoting: () => void;
}

export function DiscussionScreen({
  categoryName,
  categoryIcon,
  playerCount,
  imposterCount,
  difficulty,
  initialTimer,
  startingPlayerName,
  playerNames,
  imposterClueType = 'category',
  onStartVoting,
}: DiscussionScreenProps) {
  const [selectedDuration, setSelectedDuration] = useState<TimerDuration>(initialTimer);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialTimer);
  const [started, setStarted] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [speaker, setSpeaker] = useState<string>(startingPlayerName);

  useEffect(() => {
    if (!started || paused || selectedDuration === 0) return;
    if (secondsLeft <= 0) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 10) {
          soundEngine.play('tick', 0.45);
        } else if (next === 0) {
          triggerHaptic('warning');
          soundEngine.play('alarm', 0.75);
        }
        return Math.max(0, next);
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [started, paused, selectedDuration, secondsLeft]);

  const handleSelectDuration = (dur: TimerDuration) => {
    soundEngine.play('tap');
    setSelectedDuration(dur);
    setSecondsLeft(dur);
    setStarted(false);
    setPaused(false);
  };

  const handleStartDiscussion = () => {
    soundEngine.play('tap');
    if (selectedDuration > 0 && secondsLeft === 0) {
      setSecondsLeft(selectedDuration);
    }
    setStarted(true);
    setPaused(false);
  };

  const handleRerollSpeaker = () => {
    if (playerNames.length <= 1) return;
    soundEngine.play('tap');
    const others = playerNames.filter((n) => n !== speaker);
    const pool = others.length > 0 ? others : playerNames;
    setSpeaker(pool[Math.floor(Math.random() * pool.length)]);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isTimeUp = started && selectedDuration > 0 && secondsLeft === 0;
  const isUrgent = started && selectedDuration > 0 && secondsLeft > 0 && secondsLeft <= 10;

  // Circular SVG progress ring math
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progressRatio =
    selectedDuration > 0 ? Math.max(0, Math.min(1, secondsLeft / selectedDuration)) : 1;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      {/* Category Header (Never shows secret word or imposter clue word) */}
      <GlassCard variant="champagne" className="text-center space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[10px] bg-[#DEC492]/15 text-[#DEC492] text-xs font-medium">
          <CategoryIcon name={categoryIcon} className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>{imposterClueType === 'category' ? 'Active Category' : 'Discussion Phase'}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
          {imposterClueType === 'category'
            ? categoryName
            : imposterClueType === 'same_category_word'
            ? 'Same Category Word Mode'
            : 'No Hint Mode'}
        </h1>

        <div className="flex items-center justify-center gap-3 text-xs text-[#989AA3] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-[#DEC492] stroke-[1.75]" />
            {playerCount} Players
          </span>
          <span className="text-white/20">•</span>
          <span className="text-[#FF6961] font-medium">
            {imposterCount} {imposterCount === 1 ? 'Imposter' : 'Imposters'}
          </span>
          <span className="text-white/20">•</span>
          <span className="capitalize">{difficulty}</span>
        </div>
      </GlassCard>

      {/* Circular Countdown Timer + Discussion Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        <GlassCard className="space-y-4 text-center flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#989AA3]">
              <Timer className="w-4 h-4 text-[#B8AFDF] stroke-[1.75]" />
              <span>Timer</span>
            </span>
            <div className="flex gap-1 bg-[#101114]/60 p-1 rounded-[11px] border border-white/[0.06]">
              {([0, 60, 90, 120] as TimerDuration[]).map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => handleSelectDuration(dur)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-colors tabular-nums cursor-pointer ${
                    selectedDuration === dur
                      ? 'bg-[#DEC492] text-[#101114]'
                      : 'text-[#989AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {dur === 0 ? 'Off' : `${dur}s`}
                </button>
              ))}
            </div>
          </div>

          {selectedDuration > 0 ? (
            <div className="space-y-4 py-1 flex flex-col items-center">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 152 152">
                  <circle
                    cx="76"
                    cy="76"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="76"
                    cy="76"
                    r={ringRadius}
                    fill="none"
                    stroke={isUrgent || isTimeUp ? '#FF453A' : '#DEC492'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset,stroke] duration-500 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div
                    className={`font-display-title text-4xl font-bold tabular-nums tracking-tight ${
                      isTimeUp || isUrgent ? 'text-[#FF6961]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {formatTime(secondsLeft)}
                  </div>
                  <div className="text-[11px] text-[#989AA3] mt-0.5">
                    {isTimeUp
                      ? 'Time is up'
                      : paused
                      ? 'Paused'
                      : started
                      ? 'Remaining'
                      : 'Ready'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2">
                {!started ? (
                  <Button
                    id="discussion-start-timer-btn"
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="text-[#DEC492]"
                    onClick={handleStartDiscussion}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Discussion</span>
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        soundEngine.play('tap');
                        setPaused((p) => !p);
                      }}
                    >
                      {paused ? (
                        <Play className="w-3.5 h-3.5 stroke-[1.75]" />
                      ) : (
                        <Pause className="w-3.5 h-3.5 stroke-[1.75]" />
                      )}
                      <span>{paused ? 'Resume' : 'Pause'}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        soundEngine.play('tap');
                        setSecondsLeft(selectedDuration);
                        setStarted(false);
                        setPaused(false);
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
                      <span>Reset</span>
                    </Button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="py-6 space-y-3 my-auto">
              <p className="text-xs text-[#989AA3]">Free-form discussion — no countdown active.</p>
              {!started && (
                <Button
                  id="discussion-start-timer-btn"
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="text-[#DEC492]"
                  onClick={() => {
                    soundEngine.play('tap');
                    setStarted(true);
                  }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Discussion</span>
                </Button>
              )}
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PlayerAvatar name={speaker} size="md" tone="champagne" />
              <div className="min-w-0">
                <div className="text-xs text-[#989AA3]">Discussion Starts With</div>
                <div className="text-base font-semibold text-[#DEC492] truncate">{speaker}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRerollSpeaker}
              className="w-11 h-11 rounded-[12px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer shrink-0"
              title="Pick another starting player"
              aria-label="Pick another starting player"
            >
              <RefreshCw className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-[#F5F5F7]/85 leading-relaxed">
            <div className="flex items-start gap-2.5 p-3 rounded-[14px] bg-[#101114]/55 border border-white/[0.06]">
              <MessageSquare className="w-4 h-4 text-[#DEC492] shrink-0 mt-0.5 stroke-[1.75]" />
              <span>
                {imposterClueType === 'category'
                  ? 'Discuss openly and ask each other questions about the category without naming the secret word.'
                  : 'Discuss openly and ask each other sharp questions without naming the secret word.'}
              </span>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-[14px] bg-[#101114]/55 border border-white/[0.06]">
              <Users className="w-4 h-4 text-[#B8AFDF] shrink-0 mt-0.5 stroke-[1.75]" />
              <span>
                Watch for hesitation, vague answers, or anyone trying too hard to blend in.
              </span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Start Voting Primary CTA */}
      <Button
        id="discussion-start-voting-btn"
        type="button"
        variant="primary"
        fullWidth
        haptic="medium"
        onClick={() => {
          soundEngine.play('tap');
          onStartVoting();
        }}
      >
        <Vote className="w-4 h-4 stroke-[1.75]" />
        <span>Start Voting</span>
      </Button>
    </div>
  );
}
