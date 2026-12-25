import { useState } from 'react';
import { Eye, Hand, HelpCircle, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import type { GameSettings, RevealMode, TimerDuration } from '../types/game';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { ModalSheet } from './ui/ModalSheet';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onClose: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetAllData: () => void;
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onUpdateSettings,
  onResetAllData,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const timerOptions: Array<{ value: TimerDuration; label: string }> = [
    { value: 0, label: 'Off' },
    { value: 60, label: '60s' },
    { value: 90, label: '90s' },
    { value: 120, label: '120s' },
  ];

  const handleClose = () => {
    setConfirmReset(false);
    soundEngine.play('tap');
    onClose();
  };

  return (
    <ModalSheet
      open={open}
      onClose={handleClose}
      title="Settings"
      subtitle="Saved locally on this device"
    >
      {/* Sound toggle */}
      <div className="flex items-center justify-between gap-4 p-4 rounded-[18px] bg-white/[0.04] border border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[11px] bg-[#DEC492]/12 text-[#DEC492] flex items-center justify-center">
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 stroke-[1.75]" />
            ) : (
              <VolumeX className="w-4 h-4 stroke-[1.75] text-[#FF453A]" />
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F5F5F7]">Sound Effects</div>
            <div className="text-xs text-[#989AA3]">Audio cues &amp; timer alerts</div>
          </div>
        </div>
        <button
          id="settings-sound-toggle"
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

      {/* Reveal interaction mode */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#989AA3]">
          <Eye className="w-3.5 h-3.5 text-[#DEC492] stroke-[1.75]" />
          <span>Secret Card Reveal Mode</span>
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              {
                value: 'hold',
                label: 'Press & Hold',
                desc: 'Extra peek protection',
                icon: Hand,
              },
              {
                value: 'tap',
                label: 'Tap to Reveal',
                desc: 'Single tap unlock',
                icon: Eye,
              },
            ] as Array<{
              value: RevealMode;
              label: string;
              desc: string;
              icon: typeof Hand;
            }>
          ).map((option) => {
            const Icon = option.icon;
            const active = settings.revealMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onUpdateSettings({ ...settings, revealMode: option.value });
                }}
                className={`min-h-[56px] p-3.5 rounded-[16px] border text-left transition-all cursor-pointer ${
                  active
                    ? 'gupt-glass-champagne border-[#DEC492]/60 text-[#F5F5F7]'
                    : 'bg-white/[0.03] border-white/[0.08] text-[#989AA3] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F7]">
                  <Icon
                    className={`w-4 h-4 stroke-[1.75] ${
                      active ? 'text-[#DEC492]' : 'text-[#989AA3]'
                    }`}
                  />
                  <span>{option.label}</span>
                </div>
                <p className="text-[11px] text-[#989AA3] mt-0.5">{option.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Imposter last chance guess */}
      <div className="flex items-center justify-between gap-4 p-4 rounded-[18px] bg-white/[0.04] border border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[11px] bg-[#B8AFDF]/12 text-[#B8AFDF] flex items-center justify-center">
            <HelpCircle className="w-4 h-4 stroke-[1.75]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F5F5F7]">Imposter Final Guess</div>
            <div className="text-xs text-[#989AA3]">1 shot to guess secret word</div>
          </div>
        </div>
        <button
          id="settings-guess-toggle"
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

      {/* Default timer */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#989AA3]">
          <Timer className="w-3.5 h-3.5 text-[#B8AFDF] stroke-[1.75]" />
          <span>Default Discussion Timer</span>
        </label>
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
      </div>

      {/* Reset saved data */}
      <div className="pt-2 border-t border-white/[0.08]">
        {!confirmReset ? (
          <Button
            id="settings-reset-data-btn"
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
        ) : (
          <div className="p-3.5 rounded-[18px] bg-[#FF453A]/10 border border-[#FF453A]/30 space-y-3">
            <p className="text-xs text-[#F5F5F7] text-center">
              Clear all saved players, custom categories, and preferences?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  soundEngine.play('tap');
                  setConfirmReset(false);
                }}
              >
                Cancel
              </Button>
              <Button
                id="settings-confirm-reset-btn"
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  soundEngine.play('hide');
                  setConfirmReset(false);
                  onResetAllData();
                }}
              >
                Yes, Reset All
              </Button>
            </div>
          </div>
        )}
      </div>
    </ModalSheet>
  );
}
