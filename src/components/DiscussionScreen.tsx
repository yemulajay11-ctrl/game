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
import type { Difficulty, TimerDuration } from '../types/game';
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';

interface DiscussionScreenProps {
  categoryName: string;
  categoryIcon: string;
  playerCount: number;
  imposterCount: number;
  difficulty: Difficulty;
  initialTimer: TimerDuration;
  startingPlayerName: string;
  playerNames: string[];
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

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      {/* Category Header (Never shows secret word) */}
      <div className="surface-card-gold rounded-[26px] p-5 sm:p-6 text-center space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8C08E]/15 text-[#D8C08E] text-xs font-medium">
          <CategoryIcon name={categoryIcon} className="w-3.5 h-3.5" />
          <span>Active Category</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">{categoryName}</h1>

        <div className="flex items-center justify-center gap-3 text-xs text-[#989AA3]">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-[#D8C08E]" />
            {playerCount} Players
          </span>
          <span className="text-white/20">•</span>
          <span className="text-[#FF6961] font-medium">
            {imposterCount} {imposterCount === 1 ? 'Imposter' : 'Imposters'}
          </span>
          <span className="text-white/20">•</span>
          <span className="capitalize">{difficulty}</span>
        </div>
      </div>

      {/* Discussion & Timer Two-Column Grid on Tablet/Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        <div className="surface-card rounded-[24px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#D8C08E]/12 text-[#D8C08E] flex items-center justify-center">
                <MessageSquare className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#989AA3]">
                  Discussion Starts With
                </div>
                <div className="text-base font-semibold text-[#D8C08E]">{speaker}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRerollSpeaker}
              className="w-11 h-11 rounded-xl btn-apple-secondary flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
              title="Pick another starting player"
              aria-label="Pick another starting player"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-[#F5F5F7]/85 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="text-[#D8C08E] font-semibold">1.</span>
              <span>
                Discuss openly and ask each other questions about the category without giving away
                the secret word.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#D8C08E] font-semibold">2.</span>
              <span>
                Watch for hesitation, vague answers, or anyone trying too hard to blend in.
              </span>
            </li>
          </ul>
        </div>

        <div className="surface-card rounded-[24px] p-5 space-y-4 text-center flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#989AA3]">
              <Timer className="w-4 h-4 text-[#5E9EFF]" />
              <span>Timer</span>
            </span>
            <div className="flex gap-1">
              {([0, 60, 90, 120] as TimerDuration[]).map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => handleSelectDuration(dur)}
                  className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedDuration === dur
                      ? 'bg-[#D8C08E] text-[#101114]'
                      : 'bg-white/[0.06] text-[#989AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {dur === 0 ? 'Off' : `${dur}s`}
                </button>
              ))}
            </div>
          </div>

          {selectedDuration > 0 ? (
            <div className="space-y-3 py-1">
              <div
                className={`font-display-title text-5xl font-bold tabular-nums tracking-tight ${
                  isTimeUp
                    ? 'text-[#FF6961]'
                    : isUrgent
                    ? 'text-[#FF6961] animate-pulse'
                    : 'text-[#F5F5F7]'
                }`}
              >
                {formatTime(secondsLeft)}
              </div>

              {isTimeUp && (
                <p className="text-xs font-semibold text-[#FF6961]">Time&apos;s Up — Ready to Vote</p>
              )}

              <div className="flex items-center justify-center gap-2">
                {!started ? (
                  <button
                    id="discussion-start-timer-btn"
                    type="button"
                    onClick={handleStartDiscussion}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl btn-apple-secondary text-xs font-semibold text-[#D8C08E] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Discussion</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tap');
                        setPaused((p) => !p);
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl btn-apple-secondary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {paused ? (
                        <Play className="w-3.5 h-3.5" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )}
                      <span>{paused ? 'Resume' : 'Pause'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tap');
                        setSecondsLeft(selectedDuration);
                        setStarted(false);
                        setPaused(false);
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl btn-apple-secondary text-xs font-medium text-[#989AA3] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="py-3 space-y-2.5 my-auto">
              <p className="text-xs text-[#989AA3]">Free-form discussion — no countdown active.</p>
              {!started && (
                <button
                  id="discussion-start-timer-btn"
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setStarted(true);
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl btn-apple-secondary text-xs font-semibold text-[#D8C08E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Discussion</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Start Voting Primary CTA */}
      <button
        id="discussion-start-voting-btn"
        type="button"
        onClick={() => {
          soundEngine.play('tap');
          onStartVoting();
        }}
        className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
      >
        <Vote className="w-4 h-4" />
        <span>Start Voting</span>
      </button>
    </div>
  );
}
