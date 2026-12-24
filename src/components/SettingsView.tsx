import { useState } from 'react';
import { Eye, Hand, HelpCircle, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import type { GameSettings, RevealMode, TimerDuration } from '../types/game';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { GlassCard } from './ui/GlassCard';

interface SettingsViewProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetAllData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetAllData,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const timerOptions: Array<{ value: TimerDuration; label: string }> = [
    { value: 0, label: 'Off' },
    { value: 60, label: '60s' },
    { value: 90, label: '90s' },
    { value: 120, label: '120s' },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      <div>
        <span className="text-xs font-medium text-[#DEC492]">Preferences</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">Settings</h1>
        <p className="text-xs sm:text-sm text-[#989AA3] mt-1">
          Stored offline on this device. Active secret roles are never saved to storage.
        </p>
      </div>

      {/* Audio & Gameplay Grouped Card */}
      <GlassCard padding="none" className="divide-y divide-white/[0.07] overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#DEC492]/12 text-[#DEC492] flex items-center justify-center">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 stroke-[1.75]" />
              ) : (
                <VolumeX className="w-5 h-5 stroke-[1.75] text-[#FF453A]" />
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">Sound Effects</div>
              <div className="text-xs text-[#989AA3]">
                Tactile taps, reveal chimes, and timer alerts
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !settings.soundEnabled;
              onUpdateSettings({ ...settings, soundEnabled: next });
              if (next) {
                soundEngine.setMuted(false);
                soundEngine.play('tap');
              }
            }}
            className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
              settings.soundEnabled ? 'bg-[#30D158]' : 'bg-white/15'
            }`}
            aria-pressed={settings.soundEnabled}
            aria-label="Toggle Sound Effects"
          >
            <span
              className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#B8AFDF]/12 text-[#B8AFDF] flex items-center justify-center">
              <HelpCircle className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F7]">Imposter Final Guess</div>
              <div className="text-xs text-[#989AA3]">
                Caught imposter gets 1 final shot to guess the secret word
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onUpdateSettings({
                ...settings,
                allowImposterGuess: !settings.allowImposterGuess,
              });
            }}
            className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
              settings.allowImposterGuess ? 'bg-[#30D158]' : 'bg-white/15'
            }`}
            aria-pressed={settings.allowImposterGuess}
            aria-label="Toggle Imposter Final Guess"
          >
            <span
              className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                settings.allowImposterGuess ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </GlassCard>

      {/* Secret Reveal Mode */}
      <GlassCard className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#989AA3]">
          <Eye className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
          <span>Secret Card Reveal Mode</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(
            [
              {
                value: 'hold',
                label: 'Press & Hold',
                desc: 'Prevents accidental shoulder-peeks',
                icon: Hand,
              },
              {
                value: 'tap',
                label: 'Tap to Reveal',
                desc: 'Single tap opens secret card',
                icon: Eye,
              },
            ] as Array<{ value: RevealMode; label: string; desc: string; icon: typeof Hand }>
          ).map((opt) => {
            const Icon = opt.icon;
            const active = settings.revealMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onUpdateSettings({ ...settings, revealMode: opt.value });
                }}
                className={`min-h-[58px] p-3.5 rounded-[16px] border text-left transition-all cursor-pointer ${
                  active
                    ? 'gupt-glass-champagne border-[#DEC492]/60'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F7]">
                  <Icon
                    className={`w-4 h-4 stroke-[1.75] ${
                      active ? 'text-[#DEC492]' : 'text-[#989AA3]'
                    }`}
                  />
                  <span>{opt.label}</span>
                </div>
                <p className="text-xs text-[#989AA3] mt-0.5">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Default Discussion Timer */}
      <GlassCard className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#989AA3]">
          <Timer className="w-4 h-4 text-[#B8AFDF] stroke-[1.75]" />
          <span>Default Discussion Timer</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {timerOptions.map((opt) => {
            const active = settings.defaultTimer === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onUpdateSettings({ ...settings, defaultTimer: opt.value });
                }}
                className={`min-h-[44px] py-2 rounded-[12px] text-xs font-semibold border transition-all cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#DEC492] text-[#101114] border-[#DEC492]'
                    : 'bg-white/[0.04] text-[#F5F5F7] border-white/[0.08] hover:border-white/20'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Reset Local Data */}
      <GlassCard>
        <Button
          type="button"
          variant="secondary"
          size="md"
          fullWidth
          className="text-[#FF6961] border-[#FF453A]/25 hover:bg-[#FF453A]/10"
          onClick={() => {
            soundEngine.play('tap');
            setConfirmReset(true);
          }}
        >
          <RotateCcw className="w-4 h-4 stroke-[1.75]" />
          <span>Reset Saved Players &amp; Custom Words</span>
        </Button>
      </GlassCard>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          soundEngine.play('hide');
          setConfirmReset(false);
          onResetAllData();
        }}
        icon={<RotateCcw className="w-6 h-6 text-[#FF6961] stroke-[1.75]" />}
        title="Reset Saved Data?"
        description="This will clear all saved player names, custom categories, and local preferences."
        confirmLabel="Yes, Reset All"
        confirmVariant="danger"
      />
    </div>
  );
}
