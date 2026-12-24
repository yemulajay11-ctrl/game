import { ArrowRight, Check, Lock, Users, Vote } from 'lucide-react';
import type { VotingMode } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';

interface VotingModeScreenProps {
  selectedMode: VotingMode;
  onSelectMode: (mode: VotingMode) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function VotingModeScreen({
  selectedMode,
  onSelectMode,
  onContinue,
  onBack,
}: VotingModeScreenProps) {
  const options: Array<{
    id: VotingMode;
    badge: string;
    title: string;
    subtitle: string;
    bullets: string[];
    pointsLabel: string;
    tone: 'champagne' | 'lavender';
    icon: typeof Users;
  }> = [
    {
      id: 'group',
      badge: 'Option A',
      title: 'Group Voting',
      subtitle: 'Discuss openly and agree on one prime suspect together.',
      bullets: [
        'Group selects exactly 1 suspected imposter',
        'If accused player is an imposter → normal players win',
        'If accused player is innocent → imposters escape',
      ],
      pointsLabel: '+2 pts each normal player on catch · +3 pts imposter escape',
      tone: 'champagne',
      icon: Users,
    },
    {
      id: 'individual',
      badge: 'Option B',
      title: 'Individual Voting',
      subtitle: 'Pass the phone privately so each player locks in 1 secret vote.',
      bullets: [
        'Players cannot vote for themselves',
        'All votes stay hidden until everyone has voted',
        'Tallies votes with fair tie-handling & individual points',
      ],
      pointsLabel: '+3 pts per correct guess · +3 pts imposter escape',
      tone: 'lavender',
      icon: Lock,
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <div className="space-y-1">
        <span className="text-xs font-medium text-[#DEC492]">Continuous Play · Step 2</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Choose Voting Mode</h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          Pick how suspects are accused and how points are scored across rounds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = selectedMode === opt.id;
          const isLavender = opt.tone === 'lavender';
          return (
            <button
              key={opt.id}
              id={`voting-mode-${opt.id}-btn`}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                soundEngine.play('tap');
                onSelectMode(opt.id);
              }}
              className={`w-full p-5 rounded-[24px] border text-left transition-all cursor-pointer flex flex-col justify-between gap-4 active:scale-[0.99] ${
                active
                  ? isLavender
                    ? 'gupt-glass-lavender border-[#B8AFDF]/65'
                    : 'gupt-glass-champagne border-[#DEC492]/65'
                  : 'gupt-glass hover:border-white/20'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-[14px] flex items-center justify-center ${
                        active
                          ? isLavender
                            ? 'bg-[#B8AFDF] text-[#101114]'
                            : 'bg-[#DEC492] text-[#101114]'
                          : isLavender
                          ? 'bg-[#B8AFDF]/14 text-[#B8AFDF]'
                          : 'bg-[#DEC492]/14 text-[#DEC492]'
                      }`}
                    >
                      <Icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <span
                        className={`text-xs font-medium ${
                          isLavender ? 'text-[#B8AFDF]' : 'text-[#DEC492]'
                        }`}
                      >
                        {opt.badge}
                      </span>
                      <h2 className="text-lg font-semibold text-[#F5F5F7]">{opt.title}</h2>
                    </div>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
                      active
                        ? isLavender
                          ? 'bg-[#B8AFDF] border-[#B8AFDF] text-[#101114]'
                          : 'bg-[#DEC492] border-[#DEC492] text-[#101114]'
                        : 'border-white/20'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#F5F5F7]/85 leading-relaxed">
                  {opt.subtitle}
                </p>

                <ul className="space-y-1.5 text-xs text-[#989AA3]">
                  {opt.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isLavender ? 'bg-[#B8AFDF]/75' : 'bg-[#DEC492]/75'
                        }`}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`pt-3 border-t border-white/[0.07] flex items-center gap-2 text-xs font-medium ${
                  isLavender ? 'text-[#B8AFDF]' : 'text-[#DEC492]'
                }`}
              >
                <Vote className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
                <span>{opt.pointsLabel}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <Button
          id="voting-mode-continue-btn"
          type="button"
          variant="primary"
          fullWidth
          onClick={() => {
            soundEngine.play('tap');
            onContinue();
          }}
        >
          <span>Select Categories</span>
          <ArrowRight className="w-4 h-4 stroke-[2]" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="md"
          fullWidth
          onClick={() => {
            soundEngine.play('tap');
            onBack();
          }}
        >
          Back to Setup
        </Button>
      </div>
    </div>
  );
}
