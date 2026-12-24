import { useState } from 'react';
import { Eye, Hand, HelpCircle, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import type { GameSettings, RevealMode, TimerDuration } from '../types/game';
import { soundEngine } from '../utils/sound';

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
        <span className="text-xs font-medium text-[#D8C08E]">Preferences</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">Settings</h1>
        <p className="text-xs sm:text-sm text-[#989AA3] mt-1">
          Stored offline on this device. Active secret roles are never saved to storage.
        </p>
      </div>

      {/* Audio & Gameplay Grouped Card */}
      <section className="surface-card rounded-[24px] divide-y divide-white/[0.07] overflow-hidden">
        {/* Sound toggle */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#D8C08E]/12 text-[#D8C08E] flex items-center justify-center">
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

        {/* Imposter Final Guess */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#5E9EFF]/12 text-[#5E9EFF] flex items-center justify-center">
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
      </section>

      {/* Secret Reveal Mode */}
      <section className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
          <Eye className="w-3.5 h-3.5 text-[#D8C08E]" />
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
                className={`min-h-[56px] p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'surface-card-gold border-[#D8C08E]/60'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F7]">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#D8C08E]' : 'text-[#989AA3]'}`} />
                  <span>{opt.label}</span>
                </div>
                <p className="text-xs text-[#989AA3] mt-0.5">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Default Discussion Timer */}
      <section className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
          <Timer className="w-3.5 h-3.5 text-[#5E9EFF]" />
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
                className={`min-h-[44px] py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#D8C08E] text-[#101114] border-[#D8C08E]'
                    : 'bg-white/[0.04] text-[#F5F5F7] border-white/[0.08] hover:border-white/20'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Reset Local Data */}
      <section className="surface-card rounded-[24px] p-4 sm:p-5">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              setConfirmReset(true);
            }}
            className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#FF453A]/10 hover:bg-[#FF453A]/18 border border-[#FF453A]/25 text-xs font-semibold text-[#FF6961] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Saved Players &amp; Custom Words</span>
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#F5F5F7] text-center">
              Clear all saved player names, custom categories, and preferences?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setConfirmReset(false);
                }}
                className="min-h-[44px] py-2.5 rounded-xl btn-apple-secondary text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('hide');
                  setConfirmReset(false);
                  onResetAllData();
                }}
                className="min-h-[44px] py-2.5 rounded-xl bg-[#FF453A] text-xs font-semibold text-white cursor-pointer"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
