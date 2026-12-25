import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Ban,
  Eye,
  EyeOff,
  FolderPlus,
  Link2,
  Minus,
  Play,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Tags,
  Timer,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  Category,
  Difficulty,
  GameConfig,
  GameMode,
  ImposterClueType,
  TimerDuration,
} from '../types/game';
import { clampImposterCount, getMaxImposters, getWordsForDifficulty } from '../utils/gameLogic';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { CategoryCard } from './ui/CategoryCard';
import { GlassCard } from './ui/GlassCard';
import { InputField } from './ui/InputField';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface SetupScreenProps {
  config: GameConfig;
  allCategories: Category[];
  gameMode?: GameMode;
  onChangeConfig: (next: GameConfig) => void;
  onStartGame: () => void;
  onOpenCustomWords: () => void;
  onNotify?: (msg: string) => void;
}

export function SetupScreen({
  config,
  allCategories,
  gameMode = 'quick',
  onChangeConfig,
  onStartGame,
  onOpenCustomWords,
  onNotify,
}: SetupScreenProps) {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const isContinuous = gameMode === 'continuous';

  const playerCount = config.players.length;
  const maxImposters = getMaxImposters(playerCount);
  const effectiveImposters = clampImposterCount(config.imposterCount, playerCount);

  const playableCategories = useMemo(
    () => allCategories.filter((c) => c.words.length > 0),
    [allCategories]
  );

  const filteredCategories = useMemo(() => {
    const q = categoryFilter.trim().toLowerCase();
    if (!q) return allCategories;
    return allCategories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [allCategories, categoryFilter]);

  const trimmedNames = config.players.map((p) => p.name.trim());
  const hasEmptyName = trimmedNames.some((n) => n.length === 0);
  const hasDuplicateNames =
    new Set(trimmedNames.map((n) => n.toLowerCase())).size !== trimmedNames.length;

  const selectedPlayableCount = config.randomCategoryMode
    ? playableCategories.length
    : playableCategories.filter((c) => config.selectedCategoryIds.includes(c.id)).length;

  const canStart =
    playerCount >= 3 &&
    playerCount <= 12 &&
    !hasEmptyName &&
    !hasDuplicateNames &&
    (isContinuous || selectedPlayableCount > 0) &&
    playerCount - effectiveImposters >= 2;

  const setPlayerCount = (targetCount: number) => {
    const clamped = Math.max(3, Math.min(12, targetCount));
    if (clamped === playerCount) return;

    triggerHaptic('light');
    soundEngine.play('tap');
    let nextPlayers = [...config.players];
    if (clamped > playerCount) {
      for (let i = playerCount; i < clamped; i++) {
        nextPlayers.push({
          id: `p_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          name: `Player ${i + 1}`,
        });
      }
    } else {
      nextPlayers = nextPlayers.slice(0, clamped);
    }

    onChangeConfig({
      ...config,
      players: nextPlayers,
      imposterCount: clampImposterCount(config.imposterCount, nextPlayers.length),
    });
  };

  const handleAddNamedPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerCount >= 12) return;
    const trimmed = newPlayerName.trim();
    const fallbackName = trimmed || `Player ${playerCount + 1}`;
    triggerHaptic('light');
    soundEngine.play('tap');
    const nextPlayers = [
      ...config.players,
      {
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: fallbackName,
      },
    ];
    onChangeConfig({
      ...config,
      players: nextPlayers,
      imposterCount: clampImposterCount(config.imposterCount, nextPlayers.length),
    });
    setNewPlayerName('');
    onNotify?.(`Added ${fallbackName}`);
  };

  const handleUpdatePlayerName = (id: string, name: string) => {
    onChangeConfig({
      ...config,
      players: config.players.map((p) => (p.id === id ? { ...p, name } : p)),
    });
  };

  const handleRemovePlayer = (id: string) => {
    if (playerCount <= 3) return;
    triggerHaptic('light');
    soundEngine.play('tap');
    const nextPlayers = config.players.filter((p) => p.id !== id);
    onChangeConfig({
      ...config,
      players: nextPlayers,
      imposterCount: clampImposterCount(config.imposterCount, nextPlayers.length),
    });
  };

  const handleToggleCategory = (catId: string) => {
    triggerHaptic('light');
    soundEngine.play('tap');
    const exists = config.selectedCategoryIds.includes(catId);
    const nextIds = exists
      ? config.selectedCategoryIds.filter((id) => id !== catId)
      : [...config.selectedCategoryIds, catId];

    onChangeConfig({
      ...config,
      randomCategoryMode: false,
      selectedCategoryIds: nextIds,
    });
  };

  const handleSelectAll = () => {
    soundEngine.play('tap');
    onChangeConfig({
      ...config,
      randomCategoryMode: false,
      selectedCategoryIds: playableCategories.map((c) => c.id),
    });
  };

  const handleDeselectAll = () => {
    soundEngine.play('tap');
    onChangeConfig({
      ...config,
      randomCategoryMode: false,
      selectedCategoryIds: [],
    });
  };

  const difficulties: Array<{ value: Difficulty; label: string; desc: string }> = [
    { value: 'easy', label: 'Easy', desc: 'Household icons' },
    { value: 'medium', label: 'Medium', desc: 'Pop culture mix' },
    { value: 'hard', label: 'Hard', desc: 'Deep references' },
  ];

  const timers: Array<{ value: TimerDuration; label: string }> = [
    { value: 0, label: 'Off' },
    { value: 60, label: '60s' },
    { value: 90, label: '90s' },
    { value: 120, label: '120s' },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-36 max-w-3xl mx-auto w-full space-y-5">
      <div>
        <span className="text-xs font-medium text-[#DEC492]">
          {isContinuous ? 'Continuous Play · Step 1' : 'Quick Game · Setup'}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">
          Configure Your Room
        </h1>
      </div>

      {/* 1. Players Section */}
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#DEC492]/14 text-[#DEC492] flex items-center justify-center">
              <Users className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7] tabular-nums">
                Players ({playerCount}/12)
              </h2>
              <p className="text-xs text-[#989AA3]">Minimum 3 players · Pass &amp; Play</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#101114]/70 p-1 rounded-[13px] border border-white/[0.08]">
            <button
              id="setup-players-dec-btn"
              type="button"
              disabled={playerCount <= 3}
              onClick={() => setPlayerCount(playerCount - 1)}
              className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[#F5F5F7] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label="Decrease player count"
            >
              <Minus className="w-4 h-4 stroke-[1.75]" />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-[#DEC492] tabular-nums">
              {playerCount}
            </span>
            <button
              id="setup-players-inc-btn"
              type="button"
              disabled={playerCount >= 12}
              onClick={() => setPlayerCount(playerCount + 1)}
              className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[#F5F5F7] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label="Increase player count"
            >
              <Plus className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>
        </div>

        {/* Editable player cards with smooth add/remove */}
        <div className="grid sm:grid-cols-2 gap-2.5">
          <AnimatePresence initial={false}>
            {config.players.map((player, idx) => (
              <motion.div
                key={player.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.16 }}
                className="min-h-[52px] flex items-center gap-2.5 bg-[#101114]/65 border border-white/[0.08] focus-within:border-[#B8AFDF] rounded-[15px] px-2.5 py-1.5 transition-colors"
              >
                <PlayerAvatar name={player.name || `P${idx + 1}`} size="sm" />
                <input
                  type="text"
                  value={player.name}
                  maxLength={22}
                  onChange={(e) => handleUpdatePlayerName(player.id, e.target.value)}
                  placeholder={`Player ${idx + 1}`}
                  aria-label={`Player ${idx + 1} name`}
                  className="flex-1 bg-transparent text-sm font-medium text-[#F5F5F7] placeholder:text-[#989AA3]/55 focus:outline-none min-w-0"
                />
                {playerCount > 3 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(player.id)}
                    className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[#989AA3] hover:text-[#FF6961] hover:bg-[#FF453A]/10 transition-colors cursor-pointer shrink-0"
                    aria-label={`Remove ${player.name || `Player ${idx + 1}`}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Quick add player input */}
        {playerCount < 12 && (
          <form onSubmit={handleAddNamedPlayer} className="flex gap-2">
            <div className="flex-1">
              <InputField
                id="setup-add-player-input"
                type="text"
                value={newPlayerName}
                maxLength={22}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Add another friend's name..."
              />
            </div>
            <Button
              id="setup-add-player-btn"
              type="submit"
              variant="secondary"
              size="md"
              className="text-[#DEC492]"
            >
              <UserPlus className="w-4 h-4 stroke-[1.75]" />
              <span>Add</span>
            </Button>
          </form>
        )}

        {(hasEmptyName || hasDuplicateNames) && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {hasEmptyName
                ? 'Every player needs a name before starting.'
                : 'Each player needs a unique name so nobody gets confused during pass-and-play.'}
            </span>
          </div>
        )}
      </GlassCard>

      {/* 2. Imposter Count & Discussion Timer */}
      <section className="grid sm:grid-cols-2 gap-4">
        <GlassCard className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Imposters</h2>
            <span className="text-xs text-[#989AA3] tabular-nums">
              {playerCount - effectiveImposters} normal players
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-[#101114]/60 p-1 rounded-[14px] border border-white/[0.07]">
            {[1, 2, 3].map((count) => {
              const allowed = count <= maxImposters;
              const active = effectiveImposters === count;
              return (
                <button
                  key={count}
                  id={`setup-imposter-${count}-btn`}
                  type="button"
                  disabled={!allowed}
                  onClick={() => {
                    triggerHaptic('light');
                    soundEngine.play('tap');
                    onChangeConfig({ ...config, imposterCount: count });
                  }}
                  className={`min-h-[44px] py-2 rounded-[11px] text-sm font-semibold transition-all tabular-nums ${
                    !allowed
                      ? 'opacity-25 cursor-not-allowed text-[#989AA3]'
                      : active
                      ? 'bg-[#FF453A] text-white shadow cursor-pointer'
                      : 'text-[#F5F5F7] hover:bg-white/[0.06] cursor-pointer'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#989AA3] leading-snug">
            {maxImposters === 1
              ? 'Add 5+ players for 2 imposters, or 8+ for 3.'
              : maxImposters === 2
              ? 'Add 8+ players to unlock 3 imposters.'
              : 'Up to 3 imposters unlocked.'}
          </p>
        </GlassCard>

        <GlassCard className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-[#B8AFDF] stroke-[1.75]" />
              <span>Discussion Timer</span>
            </h2>
            <span className="text-xs text-[#989AA3]">Optional</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 bg-[#101114]/60 p-1 rounded-[14px] border border-white/[0.07]">
            {timers.map((t) => {
              const active = config.timerDuration === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    soundEngine.play('tap');
                    onChangeConfig({ ...config, timerDuration: t.value });
                  }}
                  className={`min-h-[44px] py-2 rounded-[11px] text-xs font-semibold transition-all tabular-nums cursor-pointer ${
                    active
                      ? 'bg-[#DEC492] text-[#101114] shadow'
                      : 'text-[#F5F5F7] hover:bg-white/[0.06]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#989AA3] leading-snug">
            Keep debates lively with a countdown, or choose Off for relaxed rounds.
          </p>
        </GlassCard>
      </section>

      {/* 2b. Imposter Team Awareness */}
      <GlassCard className={`space-y-3 transition-opacity ${effectiveImposters < 2 ? 'opacity-60' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Imposter Team Awareness</h2>
            <p className="text-xs text-[#989AA3] mt-0.5">
              Choose whether imposters know the identities of the other imposters.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-[10px] text-[11px] font-medium tabular-nums ${
              effectiveImposters >= 2
                ? 'bg-[#DEC492]/15 text-[#DEC492]'
                : 'bg-white/[0.06] text-[#989AA3]'
            }`}
          >
            {effectiveImposters >= 2 ? `${effectiveImposters} Imposters` : '1 Imposter Only'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            id="setup-awareness-know-btn"
            type="button"
            disabled={effectiveImposters < 2}
            onClick={() => {
              triggerHaptic('light');
              soundEngine.play('tap');
              onChangeConfig({ ...config, impostersKnowEachOther: true });
            }}
            className={`min-h-[60px] p-3.5 rounded-[16px] border text-left flex items-start gap-3 transition-all ${
              effectiveImposters < 2
                ? 'cursor-not-allowed bg-white/[0.02] border-white/[0.06]'
                : config.impostersKnowEachOther
                ? 'gupt-glass-champagne border-[#DEC492]/60 cursor-pointer'
                : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 cursor-pointer'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-[11px] shrink-0 flex items-center justify-center ${
                config.impostersKnowEachOther && effectiveImposters >= 2
                  ? 'bg-[#DEC492]/20 text-[#DEC492]'
                  : 'bg-white/[0.05] text-[#989AA3]'
              }`}
            >
              <Eye className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F5F5F7]">
                Imposters Know Each Other
              </div>
              <div className="text-xs text-[#989AA3] mt-0.5 leading-snug">
                Imposters privately see fellow imposters&apos; names.
              </div>
            </div>
          </button>

          <button
            id="setup-awareness-blind-btn"
            type="button"
            disabled={effectiveImposters < 2}
            onClick={() => {
              triggerHaptic('light');
              soundEngine.play('tap');
              onChangeConfig({ ...config, impostersKnowEachOther: false });
            }}
            className={`min-h-[60px] p-3.5 rounded-[16px] border text-left flex items-start gap-3 transition-all ${
              effectiveImposters < 2
                ? 'cursor-not-allowed bg-white/[0.02] border-white/[0.06]'
                : !config.impostersKnowEachOther
                ? 'gupt-glass-champagne border-[#DEC492]/60 cursor-pointer'
                : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 cursor-pointer'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-[11px] shrink-0 flex items-center justify-center ${
                !config.impostersKnowEachOther && effectiveImposters >= 2
                  ? 'bg-[#DEC492]/20 text-[#DEC492]'
                  : 'bg-white/[0.05] text-[#989AA3]'
              }`}
            >
              <EyeOff className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F5F5F7]">
                Imposters Do Not Know Each Other
              </div>
              <div className="text-xs text-[#989AA3] mt-0.5 leading-snug">
                Each imposter sees only their role and the category.
              </div>
            </div>
          </button>
        </div>

        {effectiveImposters < 2 && (
          <p className="text-xs text-[#989AA3]">
            Automatically disabled with 1 imposter. Select 2 or more imposters above to configure.
          </p>
        )}
      </GlassCard>

      {/* 2c. Imposter Clue Mode & Clue Awareness */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Imposter Clue Mode</h2>
            <p className="text-xs text-[#989AA3] mt-0.5">
              Choose what hint imposters receive instead of the secret word.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-[10px] text-[11px] font-medium bg-[#DEC492]/15 text-[#DEC492]">
            {config.imposterClueType === 'category'
              ? 'Category Hint'
              : config.imposterClueType === 'same_category_word'
              ? 'Same Category Word'
              : 'No Hint'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              {
                value: 'category' as ImposterClueType,
                label: 'Category Hint',
                desc: 'Imposter sees the category name',
                icon: Tags,
              },
              {
                value: 'same_category_word' as ImposterClueType,
                label: 'Same Category Word',
                desc: 'Another word from same category',
                icon: Link2,
              },
              {
                value: 'none' as ImposterClueType,
                label: 'No Hint',
                desc: 'Play with no clue',
                icon: Ban,
              },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = config.imposterClueType === opt.value;
            return (
              <button
                key={opt.value}
                id={`setup-clue-type-${opt.value}-btn`}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  soundEngine.play('tap');
                  onChangeConfig({ ...config, imposterClueType: opt.value });
                }}
                className={`min-h-[60px] p-3 rounded-[16px] border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  active
                    ? 'gupt-glass-champagne border-[#DEC492]/60'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-[10px] shrink-0 flex items-center justify-center ${
                    active ? 'bg-[#DEC492]/20 text-[#DEC492]' : 'bg-white/[0.05] text-[#989AA3]'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[1.75]" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F5F5F7]">{opt.label}</div>
                  <div className="text-[11px] text-[#989AA3] mt-0.5 leading-snug">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Independent Clue Awareness Setting */}
        <div
          className={`pt-3.5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
            config.imposterClueType !== 'same_category_word' ? 'opacity-65' : ''
          }`}
        >
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs sm:text-sm font-medium text-[#F5F5F7]">
              Should the imposter know it&apos;s an alternative word?
            </div>
            <p className="text-xs text-[#989AA3] leading-snug">
              {config.imposterClueType === 'same_category_word'
                ? config.imposterKnowsClue
                  ? 'ON — Displays "Your alternative word: [Word]" on their card.'
                  : 'OFF — Hides imposter role and shows "[Word]" like a normal secret word.'
                : config.imposterClueType === 'category'
                ? 'Category Hint keeps the existing category presentation.'
                : 'Has no effect in No Hint mode.'}
            </p>
          </div>

          <div
            role="group"
            aria-label="Should the imposter know it's an alternative word?"
            className="grid grid-cols-2 gap-1 bg-[#101114]/65 p-1 rounded-[12px] border border-white/[0.07] shrink-0 self-start sm:self-center min-w-[132px]"
          >
            <button
              id="setup-clue-awareness-on-btn"
              type="button"
              aria-pressed={config.imposterKnowsClue}
              onClick={() => {
                triggerHaptic('light');
                soundEngine.play('tap');
                onChangeConfig({ ...config, imposterKnowsClue: true });
              }}
              className={`min-h-[38px] px-3 rounded-[9px] text-xs font-semibold transition-all cursor-pointer ${
                config.imposterKnowsClue
                  ? 'bg-[#DEC492] text-[#101114] shadow'
                  : 'text-[#989AA3] hover:text-[#F5F5F7]'
              }`}
            >
              ON
            </button>
            <button
              id="setup-clue-awareness-off-btn"
              type="button"
              aria-pressed={!config.imposterKnowsClue}
              onClick={() => {
                triggerHaptic('light');
                soundEngine.play('tap');
                onChangeConfig({ ...config, imposterKnowsClue: false });
              }}
              className={`min-h-[38px] px-3 rounded-[9px] text-xs font-semibold transition-all cursor-pointer ${
                !config.imposterKnowsClue
                  ? 'bg-[#B8AFDF] text-[#101114] shadow'
                  : 'text-[#989AA3] hover:text-[#F5F5F7]'
              }`}
            >
              OFF
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 3. Difficulty */}
      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
            <span>Word Difficulty</span>
          </h2>
          <span className="text-xs text-[#989AA3]">Filters secret words</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {difficulties.map((d) => {
            const active = config.difficulty === d.value;
            return (
              <button
                key={d.value}
                id={`setup-diff-${d.value}-btn`}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  soundEngine.play('tap');
                  onChangeConfig({ ...config, difficulty: d.value });
                }}
                className={`min-h-[58px] p-3 rounded-[16px] border text-left transition-all cursor-pointer ${
                  active
                    ? 'gupt-glass-champagne border-[#DEC492]/60'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div
                  className={`text-sm font-semibold ${
                    active ? 'text-[#DEC492]' : 'text-[#F5F5F7]'
                  }`}
                >
                  {d.label}
                </div>
                <div className="text-[11px] text-[#989AA3] mt-0.5 leading-tight">{d.desc}</div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* 4. Categories (Quick Game inline) */}
      {!isContinuous && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7]">Indian Categories</h2>
              <p className="text-xs text-[#989AA3] tabular-nums">
                {config.randomCategoryMode
                  ? `Random Mode — draws from all ${playableCategories.length} categories`
                  : `${selectedPlayableCount} of ${playableCategories.length} selected`}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                id="setup-random-mode-btn"
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  soundEngine.play('tap');
                  onChangeConfig({
                    ...config,
                    randomCategoryMode: !config.randomCategoryMode,
                  });
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-[11px] text-xs font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                  config.randomCategoryMode
                    ? 'bg-[#DEC492] text-[#101114] border-[#DEC492]'
                    : 'bg-white/[0.05] text-[#F5F5F7] border-white/[0.09] hover:border-white/20'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Random</span>
              </button>

              <Button
                id="setup-select-all-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSelectAll}
              >
                All
              </Button>
              <Button
                id="setup-deselect-all-btn"
                type="button"
                variant="secondary"
                size="sm"
                className="text-[#989AA3]"
                onClick={handleDeselectAll}
              >
                None
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <InputField
                type="text"
                leadingIcon={<Search className="w-4 h-4 stroke-[1.75]" />}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                placeholder="Filter categories..."
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="text-[#DEC492]"
              onClick={() => {
                soundEngine.play('tap');
                onOpenCustomWords();
              }}
            >
              <FolderPlus className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden sm:inline">Custom</span>
            </Button>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="p-4 rounded-[16px] bg-white/[0.03] border border-white/[0.07] text-center text-xs text-[#989AA3]">
              No categories match &ldquo;{categoryFilter.trim()}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredCategories.map((category) => {
                const wordCount = getWordsForDifficulty(category, config.difficulty).length;
                const isEmpty = category.words.length === 0;
                const isSelected =
                  !isEmpty &&
                  (config.randomCategoryMode || config.selectedCategoryIds.includes(category.id));

                return (
                  <CategoryCard
                    key={category.id}
                    name={category.name}
                    icon={category.icon}
                    subtitle={isEmpty ? 'No words yet' : `${wordCount} words`}
                    isCustom={category.isCustom}
                    selected={isSelected}
                    disabled={isEmpty}
                    onClick={() => handleToggleCategory(category.id)}
                  />
                );
              })}
            </div>
          )}

          {selectedPlayableCount === 0 && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Select at least one category (or enable Random mode) to start.</span>
            </div>
          )}
        </GlassCard>
      )}

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 lg:pl-64 z-20 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#101114] via-[#101114]/95 to-transparent">
        <div className="max-w-3xl mx-auto">
          <Button
            id="setup-start-round-btn"
            type="button"
            variant="primary"
            fullWidth
            haptic="medium"
            disabled={!canStart}
            onClick={() => {
              soundEngine.play('tap');
              onStartGame();
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span className="tabular-nums">
              {isContinuous
                ? `Next: Select Voting Mode (${playerCount} Players)`
                : `Start Round (${playerCount} Players · ${effectiveImposters} ${
                    effectiveImposters === 1 ? 'Imposter' : 'Imposters'
                  })`}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
