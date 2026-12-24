import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  FolderPlus,
  Home,
  Play,
  RotateCcw,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameMode, GamePhase } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';

export type NavTab = 'home' | 'play' | 'leaderboard' | 'settings';

interface AppNavigationProps {
  phase: GamePhase;
  gameMode: GameMode;
  soundEnabled: boolean;
  roundNumber?: number;
  roundsCompleted: number;
  hasActiveRound: boolean;
  onSelectTab: (tab: NavTab) => void;
  onOpenRules: () => void;
  onOpenCustomWords: () => void;
  onToggleSound: () => void;
  onOpenSettingsModal: () => void;
  onBackHome: () => void;
  onAbortRound: () => void;
}

function getActiveTab(phase: GamePhase): NavTab {
  if (phase === 'leaderboard') return 'leaderboard';
  if (phase === 'settings') return 'settings';
  if (
    phase === 'setup' ||
    phase === 'voting-mode' ||
    phase === 'category-select' ||
    phase === 'round-intro' ||
    phase === 'reveal' ||
    phase === 'discussion' ||
    phase === 'voting' ||
    phase === 'individual-voting' ||
    phase === 'voting-results' ||
    phase === 'results' ||
    phase === 'tournament-end'
  ) {
    return 'play';
  }
  return 'home';
}

function isPrivateOrFocusedPhase(phase: GamePhase): boolean {
  return (
    phase === 'setup' ||
    phase === 'voting-mode' ||
    phase === 'category-select' ||
    phase === 'round-intro' ||
    phase === 'reveal' ||
    phase === 'discussion' ||
    phase === 'voting' ||
    phase === 'individual-voting' ||
    phase === 'voting-results' ||
    phase === 'results' ||
    phase === 'tournament-end'
  );
}

function isStrictPrivacyPhase(phase: GamePhase): boolean {
  return phase === 'reveal' || phase === 'individual-voting';
}

export function AppNavigation({
  phase,
  gameMode,
  soundEnabled,
  roundNumber,
  roundsCompleted,
  hasActiveRound,
  onSelectTab,
  onOpenRules,
  onOpenCustomWords,
  onToggleSound,
  onOpenSettingsModal,
  onBackHome,
  onAbortRound,
}: AppNavigationProps) {
  const activeTab = getActiveTab(phase);
  const focused = isPrivateOrFocusedPhase(phase);
  const strictPrivacy = isStrictPrivacyPhase(phase);
  const isInActiveRound =
    phase === 'round-intro' ||
    phase === 'reveal' ||
    phase === 'discussion' ||
    phase === 'voting' ||
    phase === 'individual-voting' ||
    phase === 'voting-results' ||
    phase === 'results';

  const tabs: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'play', label: hasActiveRound ? 'Resume' : 'Play', icon: Play },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleTabClick = (tab: NavTab) => {
    triggerHaptic('light');
    soundEngine.play('tap');
    onSelectTab(tab);
  };

  return (
    <>
      {/* 1. MOBILE TOP COMPACT BAR (< md) */}
      <header className="md:hidden sticky top-0 z-30 w-full pt-safe bg-[#101114]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="px-4 h-13 flex items-center justify-between gap-2">
          <div className="min-w-[80px] flex items-center">
            {phase !== 'home' && phase !== 'leaderboard' && phase !== 'settings' ? (
              <button
                id="topbar-back-btn"
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  soundEngine.play('tap');
                  if (isInActiveRound) {
                    onAbortRound();
                  } else {
                    onBackHome();
                  }
                }}
                className="min-h-[44px] inline-flex items-center gap-1 px-2 -ml-2 rounded-[12px] text-sm font-medium text-[#B8AFDF] active:opacity-70 transition-opacity cursor-pointer"
                aria-label={isInActiveRound ? 'Exit round' : 'Back'}
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
                <span>{isInActiveRound ? 'Exit' : 'Back'}</span>
              </button>
            ) : (
              <span className="text-[11px] font-medium text-[#989AA3]">Offline Ready</span>
            )}
          </div>

          <div className="text-center truncate">
            <span className="text-sm font-bold tracking-tight text-[#F5F5F7]">
              {isInActiveRound && roundNumber
                ? gameMode === 'continuous'
                  ? `Round ${roundNumber} · Continuous`
                  : `Round ${roundNumber}`
                : 'GUPT.'}
            </span>
          </div>

          <div className="min-w-[80px] flex items-center justify-end gap-0.5">
            {isInActiveRound && phase !== 'results' && (
              <button
                id="topbar-reset-round-btn"
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onAbortRound();
                }}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
                aria-label="Restart round"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" />
              </button>
            )}
            <button
              id="topbar-sound-btn"
              type="button"
              onClick={onToggleSound}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 stroke-[1.75]" />
              ) : (
                <VolumeX className="w-4 h-4 stroke-[1.75] text-[#FF453A]" />
              )}
            </button>
            {focused && (
              <button
                id="topbar-settings-btn"
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onOpenSettingsModal();
                }}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
                aria-label="Game Settings"
              >
                <Settings className="w-4 h-4 stroke-[1.75]" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. MOBILE FLOATING BOTTOM TAB BAR (< md) */}
      {!focused && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
        >
          <div className="max-w-md mx-auto gupt-nav-glass rounded-[24px] p-1.5 grid grid-cols-4 gap-1 pointer-events-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`mobile-nav-${tab.id}`}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative min-h-[48px] rounded-[18px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-[#F5F5F7]' : 'text-[#989AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[18px] bg-white/[0.11] border border-white/[0.1]"
                    />
                  )}
                  <Icon
                    className={`relative w-[19px] h-[19px] stroke-[1.75] ${
                      isActive ? 'text-[#DEC492]' : ''
                    }`}
                  />
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* 3. TABLET COMPACT TOP NAVIGATION (md to lg) */}
      <header className="hidden md:flex lg:hidden sticky top-0 z-30 w-full bg-[#101114]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="w-full max-w-4xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-[130px]">
            {isInActiveRound ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  onAbortRound();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-[12px] text-sm font-medium text-[#B8AFDF] hover:bg-white/[0.06] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
                <span>Exit Round</span>
              </button>
            ) : (
              <span className="text-lg font-bold tracking-tight text-[#F5F5F7]">
                GUPT<span className="text-[#DEC492]">.</span>
              </span>
            )}
          </div>

          {!strictPrivacy ? (
            <nav
              aria-label="Tablet navigation"
              className="gupt-nav-glass rounded-[16px] p-1 flex items-center gap-1"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tablet-nav-${tab.id}`}
                    type="button"
                    onClick={() => handleTabClick(tab.id)}
                    className={`relative min-h-[40px] px-3.5 py-1.5 rounded-[12px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive ? 'text-[#F5F5F7]' : 'text-[#989AA3] hover:text-[#F5F5F7]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tablet-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-[12px] bg-white/[0.11] border border-white/[0.08]"
                      />
                    )}
                    <Icon
                      className={`relative w-3.5 h-3.5 stroke-[1.75] ${
                        isActive ? 'text-[#DEC492]' : ''
                      }`}
                    />
                    <span className="relative">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          ) : (
            <span className="text-xs font-semibold text-[#DEC492]">
              Round {roundNumber} · Private Mode
            </span>
          )}

          <div className="flex items-center justify-end gap-1.5 min-w-[130px]">
            <button
              type="button"
              onClick={onToggleSound}
              className="w-10 h-10 rounded-[12px] flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.06] cursor-pointer"
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 stroke-[1.75]" />
              ) : (
                <VolumeX className="w-4 h-4 stroke-[1.75] text-[#FF453A]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                onOpenSettingsModal();
              }}
              className="w-10 h-10 rounded-[12px] flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.06] cursor-pointer"
              aria-label="Quick Settings"
            >
              <Settings className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>
        </div>
      </header>

      {/* 4. DESKTOP macOS SEQUOIA SIDEBAR (>= lg) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 p-4 z-30 flex-col">
        <div className="flex-1 gupt-nav-glass rounded-[26px] p-4 flex flex-col justify-between">
          <div className="space-y-6">
            {/* App identity */}
            <div className="px-2 pt-1 flex items-center justify-between">
              <div>
                <div className="text-xl font-bold tracking-tight text-[#F5F5F7]">
                  GUPT<span className="text-[#DEC492]">.</span>
                </div>
                <div className="text-[11px] font-medium text-[#989AA3]">
                  Indian Imposter Game
                </div>
              </div>
              <span
                className="w-2 h-2 rounded-full bg-[#30D158]"
                title="Offline PWA Ready"
              />
            </div>

            {strictPrivacy ? (
              <div className="p-3.5 rounded-[18px] bg-white/[0.04] border border-white/[0.08] space-y-2.5">
                <div className="text-xs font-semibold text-[#DEC492]">Privacy Lock Active</div>
                <p className="text-xs text-[#989AA3] leading-relaxed">
                  Navigation is paused while players secretly view roles or cast private ballots.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onAbortRound();
                  }}
                  className="w-full min-h-[40px] py-2 px-3 rounded-[12px] bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-[#F5F5F7] cursor-pointer"
                >
                  Exit Round
                </button>
              </div>
            ) : (
              <nav aria-label="Desktop sidebar" className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`desktop-nav-${tab.id}`}
                      type="button"
                      onClick={() => handleTabClick(tab.id)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-[12px] text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white/[0.11] text-[#F5F5F7] border border-white/[0.08]'
                          : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.05] border border-transparent'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 stroke-[1.75] ${
                          isActive ? 'text-[#DEC492]' : ''
                        }`}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}

                <div className="pt-3 mt-3 border-t border-white/[0.07] space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('tap');
                      onOpenRules();
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-[12px] text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer ${
                      phase === 'rules'
                        ? 'bg-white/[0.11] text-[#F5F5F7]'
                        : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.05]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 stroke-[1.75]" />
                    <span>How to Play</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('tap');
                      onOpenCustomWords();
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-[12px] text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer ${
                      phase === 'custom-words'
                        ? 'bg-white/[0.11] text-[#F5F5F7]'
                        : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.05]'
                    }`}
                  >
                    <FolderPlus className="w-4 h-4 stroke-[1.75]" />
                    <span>Custom Words</span>
                  </button>
                </div>
              </nav>
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-white/[0.07]">
            {roundsCompleted > 0 && (
              <div className="px-3 py-2.5 rounded-[16px] bg-white/[0.04] border border-white/[0.06] text-xs">
                <div className="text-[#989AA3]">Tournament Progress</div>
                <div className="font-semibold text-[#F5F5F7] mt-0.5 tabular-nums">
                  {roundsCompleted} {roundsCompleted === 1 ? 'Round' : 'Rounds'} Completed
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              className="w-full min-h-[44px] px-3 py-2 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-[#F5F5F7] flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#FF453A] stroke-[1.75]" />
                )}
                <span>Sound Effects</span>
              </span>
              <span className="text-[#989AA3]">{soundEnabled ? 'On' : 'Muted'}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
