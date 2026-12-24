import { EyeOff, MessageCircle, Play, Smartphone, Target, Vote } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';

interface RulesScreenProps {
  onStartSetup: () => void;
  onBack: () => void;
}

export function RulesScreen({ onStartSetup, onBack }: RulesScreenProps) {
  const steps = [
    {
      icon: Smartphone,
      title: '1. Pass the Phone Secretly',
      desc: 'Each player takes the phone privately and views their secret card. Never peek at someone else’s screen.',
    },
    {
      icon: EyeOff,
      title: '2. Know Your Role',
      desc: 'Normal players see the exact Indian Secret Word. Imposters see ONLY the Category (and fellow imposters if Team Awareness is on).',
    },
    {
      icon: MessageCircle,
      title: '3. Discuss & Spot Suspicion',
      desc: 'Talk openly and ask each other questions about the category. Watch who hesitates, stays vague, or mirrors others.',
    },
    {
      icon: Vote,
      title: '4. Vote & Final Shot',
      desc: 'Vote out who you suspect. If caught, the Imposter gets one final guess at the secret word to steal the victory.',
    },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      <div className="space-y-1">
        <span className="text-xs font-medium text-[#DEC492]">Field Manual</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">How to Play</h1>
        <p className="text-sm text-[#989AA3]">
          One phone. Sharp questions. Spot who doesn&apos;t know the word before they fool
          everyone.
        </p>
      </div>

      <GlassCard padding="none" className="divide-y divide-white/[0.07] overflow-hidden">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="p-4 sm:p-5 flex items-start gap-4">
              <div className="w-10 h-10 shrink-0 rounded-[12px] bg-[#DEC492]/12 border border-[#DEC492]/25 text-[#DEC492] flex items-center justify-center">
                <Icon className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#F5F5F7]">{step.title}</h2>
                <p className="text-xs sm:text-sm text-[#989AA3] mt-1 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </GlassCard>

      <div className="grid sm:grid-cols-2 gap-3.5">
        <GlassCard variant="champagne" className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#DEC492]">
            <Target className="w-4 h-4 stroke-[1.75]" />
            <span>Tips for Normal Players</span>
          </div>
          <p className="text-xs sm:text-sm text-[#F5F5F7]/85 leading-relaxed">
            Ask specific questions about the topic without naming the secret word directly, and pay
            attention to anyone stalling or echoing others.
          </p>
        </GlassCard>

        <GlassCard variant="danger" className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#FF6961]">
            <EyeOff className="w-4 h-4 stroke-[1.75]" />
            <span>Tips for Imposters</span>
          </div>
          <p className="text-xs sm:text-sm text-[#F5F5F7]/85 leading-relaxed">
            Listen closely to the discussion, ask confident follow-up questions, and deduce the
            secret word in case you get caught.
          </p>
        </GlassCard>
      </div>

      <div className="pt-1 flex flex-col sm:flex-row gap-3">
        <Button
          id="rules-play-btn"
          type="button"
          variant="primary"
          className="flex-1"
          onClick={() => {
            soundEngine.play('tap');
            onStartSetup();
          }}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Set Up a Game</span>
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            soundEngine.play('tap');
            onBack();
          }}
        >
          Back Home
        </Button>
      </div>
    </div>
  );
}
