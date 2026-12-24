import { ArrowRight, Check, Lock, Users, Vote } from 'lucide-react';
import type { VotingMode } from '../types/game';
import { soundEngine } from '../utils/sound';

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
      icon: Lock,
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <div className="space-y-1">
        <span className="text-xs font-medium text-[#D8C08E]">Continuous Play · Step 2</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Choose Voting Mode</h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          Pick how suspects are accused and how points are scored across rounds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = selectedMode === opt.id;
          return (
            <button
              key={opt.id}
              id={`voting-mode-${opt.id}-btn`}
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                onSelectMode(opt.id);
              }}
              className={`w-full p-5 rounded-[26px] border text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                active
                  ? 'surface-card-gold border-[#D8C08E]/65'
                  : 'surface-card hover:border-white/20'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                        active
                          ? 'bg-[#D8C08E] text-[#101114]'
                          : 'bg-white/[0.06] text-[#D8C08E]'
                      }`}
                    >
                      <Icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-medium text-[#D8C08E]">{opt.badge}</span>
                      <h2 className="text-lg font-semibold text-[#F5F5F7]">{opt.title}</h2>
                    </div>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
                      active
                        ? 'bg-[#D8C08E] border-[#D8C08E] text-[#101114]'
                        : 'border-white/20'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#F5F5F7]/85">{opt.subtitle}</p>

                <ul className="space-y-1.5 text-xs text-[#989AA3]">
                  {opt.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D8C08E]/75 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-white/[0.07] flex items-center gap-2 text-xs font-medium text-[#D8C08E]">
                <Vote className="w-3.5 h-3.5 shrink-0" />
                <span>{opt.pointsLabel}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <button
          id="voting-mode-continue-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onContinue();
          }}
          className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Select Categories</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onBack();
          }}
          className="w-full min-h-[44px] py-2.5 text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
        >
          Back to Setup
        </button>
      </div>
    </div>
  );
}
