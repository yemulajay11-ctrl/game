import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Hand, HelpCircle, RotateCcw, Timer, Volume2, VolumeX, X } from 'lucide-react';
import type { GameSettings, RevealMode, TimerDuration } from '../types/game';
import { soundEngine } from '../utils/sound';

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
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] apple-glass-nav p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5 max-h-[88dvh] overflow-y-auto overscroll-contain"
            initial={{ y: 32, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 32, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#F5F5F7]">Settings</h2>
                <p className="text-xs text-[#989AA3] mt-0.5">
                  Saved locally on this device
                </p>
              </div>
              <button
                id="settings-close-btn"
                type="button"
                onClick={handleClose}
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#989AA3] hover:text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close settings"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sound toggle */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.07]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#D8C08E]/12 text-[#D8C08E] flex items-center justify-center">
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
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  settings.soundEnabled ? 'bg-[#30D158]' : 'bg-white/15'
                }`}
                aria-pressed={settings.soundEnabled}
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
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
                <Eye className="w-3.5 h-3.5 text-[#D8C08E]" />
                Secret Card Reveal Mode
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
                      className={`min-h-[56px] p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'surface-card-gold border-[#D8C08E]/60 text-[#F5F5F7]'
                          : 'bg-white/[0.03] border-white/[0.08] text-[#989AA3] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F7]">
                        <Icon className={`w-4 h-4 ${active ? 'text-[#D8C08E]' : 'text-[#989AA3]'}`} />
                        <span>{option.label}</span>
                      </div>
                      <p className="text-[11px] text-[#989AA3] mt-0.5">{option.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Imposter last chance guess */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.07]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#5E9EFF]/12 text-[#5E9EFF] flex items-center justify-center">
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
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  settings.allowImposterGuess ? 'bg-[#30D158]' : 'bg-white/15'
                }`}
                aria-pressed={settings.allowImposterGuess}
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
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
                <Timer className="w-3.5 h-3.5 text-[#5E9EFF]" />
                Default Discussion Timer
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
                      className={`min-h-[44px] py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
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
            </div>

            {/* Reset saved data */}
            <div className="pt-2 border-t border-white/[0.08]">
              {!confirmReset ? (
                <button
                  id="settings-reset-data-btn"
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setConfirmReset(true);
                  }}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#FF453A]/10 hover:bg-[#FF453A]/18 border border-[#FF453A]/25 text-[#FF6961] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Saved Players &amp; Custom Words
                </button>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#FF453A]/10 border border-[#FF453A]/30 space-y-3">
                  <p className="text-xs text-[#F5F5F7] text-center">
                    Clear all saved players, custom categories, and preferences?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tap');
                        setConfirmReset(false);
                      }}
                      className="min-h-[40px] py-2 rounded-xl btn-apple-secondary text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      id="settings-confirm-reset-btn"
                      type="button"
                      onClick={() => {
                        soundEngine.play('hide');
                        setConfirmReset(false);
                        onResetAllData();
                      }}
                      className="min-h-[40px] py-2 rounded-xl bg-[#FF453A] text-xs font-semibold text-white cursor-pointer"
                    >
                      Yes, Reset Everything
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
