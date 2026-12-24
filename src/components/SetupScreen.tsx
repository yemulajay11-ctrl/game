import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  FolderPlus,
  Minus,
  Play,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Timer,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Category, Difficulty, GameConfig, GameMode, TimerDuration } from '../types/game';
import { clampImposterCount, getMaxImposters, getWordsForDifficulty } from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';

interface SetupScreenProps {
  config: GameConfig;
  allCategories: Category[];
  gameMode?: GameMode;
  onChangeConfig: (next: GameConfig) => void;
  onStartGame: () => void;
  onOpenCustomWords: () => void;
}

export function SetupScreen({
  config,
  allCategories,
  gameMode = 'quick',
  onChangeConfig,
  onStartGame,
  onOpenCustomWords,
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

    soundEngine.play('tap');
    let nextPlayers = [...config.players];
    if (clamped > playerCount) {
      for (let i = playerCount; i < clamped; i++) {
        nextPlayers.push({
          id: `p_${Date.now()}_${i}`,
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
    soundEngine.play('tap');
    const nextPlayers = [...config.players, { id: `p_${Date.now()}`, name: fallbackName }];
    onChangeConfig({
      ...config,
      players: nextPlayers,
      imposterCount: clampImposterCount(config.imposterCount, nextPlayers.length),
    });
    setNewPlayerName('');
  };

  const handleUpdatePlayerName = (id: string, name: string) => {
    onChangeConfig({
      ...config,
      players: config.players.map((p) => (p.id === id ? { ...p, name } : p)),
    });
  };

  const handleRemovePlayer = (id: string) => {
    if (playerCount <= 3) return;
    soundEngine.play('tap');
    const nextPlayers = config.players.filter((p) => p.id !== id);
    onChangeConfig({
      ...config,
      players: nextPlayers,
      imposterCount: clampImposterCount(config.imposterCount, nextPlayers.length),
    });
  };

  const handleToggleCategory = (catId: string) => {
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
        <span className="text-xs font-medium text-[#D8C08E]">
          {isContinuous ? 'Continuous Play · Step 1' : 'Quick Game · Setup'}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">
          Configure Your Room
        </h1>
      </div>

      {/* 1. Players Section */}
      <section className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D8C08E]/12 text-[#D8C08E] flex items-center justify-center">
              <Users className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7]">
                Players ({playerCount}/12)
              </h2>
              <p className="text-xs text-[#989AA3]">Minimum 3 players · Pass &amp; Play</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/[0.08]">
            <button
              id="setup-players-dec-btn"
              type="button"
              disabled={playerCount <= 3}
              onClick={() => setPlayerCount(playerCount - 1)}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#F5F5F7] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label="Decrease player count"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-[#D8C08E] tabular-nums">
              {playerCount}
            </span>
            <button
              id="setup-players-inc-btn"
              type="button"
              disabled={playerCount >= 12}
              onClick={() => setPlayerCount(playerCount + 1)}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#F5F5F7] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label="Increase player count"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editable player list */}
        <div className="grid sm:grid-cols-2 gap-2.5">
          {config.players.map((player, idx) => (
            <div
              key={player.id}
              className="min-h-[46px] flex items-center gap-2 bg-black/25 border border-white/[0.08] focus-within:border-[#5E9EFF] rounded-xl px-3 py-1.5"
            >
              <span className="text-xs font-semibold text-[#989AA3] w-5 tabular-nums">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={player.name}
                maxLength={22}
                onChange={(e) => handleUpdatePlayerName(player.id, e.target.value)}
                placeholder={`Player ${idx + 1}`}
                aria-label={`Player ${idx + 1} name`}
                className="flex-1 bg-transparent text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/55 focus:outline-none min-w-0"
              />
              {playerCount > 3 && (
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(player.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#989AA3] hover:text-[#FF6961] transition-colors cursor-pointer"
                  aria-label={`Remove ${player.name || `Player ${idx + 1}`}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Quick add player input */}
        {playerCount < 12 && (
          <form onSubmit={handleAddNamedPlayer} className="flex gap-2">
            <input
              id="setup-add-player-input"
              type="text"
              value={newPlayerName}
              maxLength={22}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="Add another friend's name..."
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-black/25 border border-white/[0.08] focus:border-[#5E9EFF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/55"
            />
            <button
              id="setup-add-player-btn"
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl btn-apple-secondary text-xs font-semibold text-[#D8C08E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>
        )}

        {(hasEmptyName || hasDuplicateNames) && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {hasEmptyName
                ? 'Every player needs a name before starting.'
                : 'Each player needs a unique name so nobody gets confused during pass-and-play.'}
            </span>
          </div>
        )}
      </section>

      {/* 2. Imposter Count & Discussion Timer */}
      <section className="grid sm:grid-cols-2 gap-4">
        <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Imposters</h2>
            <span className="text-xs text-[#989AA3]">
              {playerCount - effectiveImposters} normal players
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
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
                    soundEngine.play('tap');
                    onChangeConfig({ ...config, imposterCount: count });
                  }}
                  className={`min-h-[46px] py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    !allowed
                      ? 'opacity-30 cursor-not-allowed bg-white/[0.02] border-white/[0.05] text-[#989AA3]'
                      : active
                      ? 'bg-[#FF453A] border-[#FF6961]/60 text-white cursor-pointer'
                      : 'bg-white/[0.04] border-white/[0.08] text-[#F5F5F7] hover:border-white/20 cursor-pointer'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#989AA3] leading-snug">
            {maxImposters === 1
              ? 'Add 5+ players to unlock 2 imposters, or 8+ for 3.'
              : maxImposters === 2
              ? 'Add 8+ players to unlock 3 imposters.'
              : 'Up to 3 imposters unlocked.'}
          </p>
        </div>

        <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-[#5E9EFF]" />
              <span>Discussion Timer</span>
            </h2>
            <span className="text-xs text-[#989AA3]">Optional</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {timers.map((t) => {
              const active = config.timerDuration === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onChangeConfig({ ...config, timerDuration: t.value });
                  }}
                  className={`min-h-[46px] py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D8C08E] border-[#D8C08E] text-[#101114]'
                      : 'bg-white/[0.04] border-white/[0.08] text-[#F5F5F7] hover:border-white/20'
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
        </div>
      </section>

      {/* 2b. Imposter Team Awareness (active when 2+ imposters) */}
      <section
        className={`surface-card rounded-[24px] p-4 sm:p-5 space-y-3 transition-opacity ${
          effectiveImposters < 2 ? 'opacity-60' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Imposter Team Awareness</h2>
            <p className="text-xs text-[#989AA3] mt-0.5">
              Choose whether imposters know the identities of the other imposters.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
              effectiveImposters >= 2
                ? 'bg-[#D8C08E]/15 text-[#D8C08E]'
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
              soundEngine.play('tap');
              onChangeConfig({ ...config, impostersKnowEachOther: true });
            }}
            className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
              effectiveImposters < 2
                ? 'cursor-not-allowed bg-white/[0.02] border-white/[0.06]'
                : config.impostersKnowEachOther
                ? 'surface-card-gold border-[#D8C08E]/60 cursor-pointer'
                : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 cursor-pointer'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                config.impostersKnowEachOther && effectiveImposters >= 2
                  ? 'bg-[#D8C08E]/20 text-[#D8C08E]'
                  : 'bg-white/[0.05] text-[#989AA3]'
              }`}
            >
              <Eye className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F5F5F7]">
                Imposters Know Each Other
              </div>
              <div className="text-[11px] text-[#989AA3] mt-0.5 leading-snug">
                Imposters privately see fellow imposters&apos; names.
              </div>
            </div>
          </button>

          <button
            id="setup-awareness-blind-btn"
            type="button"
            disabled={effectiveImposters < 2}
            onClick={() => {
              soundEngine.play('tap');
              onChangeConfig({ ...config, impostersKnowEachOther: false });
            }}
            className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
              effectiveImposters < 2
                ? 'cursor-not-allowed bg-white/[0.02] border-white/[0.06]'
                : !config.impostersKnowEachOther
                ? 'surface-card-gold border-[#D8C08E]/60 cursor-pointer'
                : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 cursor-pointer'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                !config.impostersKnowEachOther && effectiveImposters >= 2
                  ? 'bg-[#D8C08E]/20 text-[#D8C08E]'
                  : 'bg-white/[0.05] text-[#989AA3]'
              }`}
            >
              <EyeOff className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F5F5F7]">
                Imposters Do Not Know Each Other
              </div>
              <div className="text-[11px] text-[#989AA3] mt-0.5 leading-snug">
                Each imposter sees only their role and the category.
              </div>
            </div>
          </button>
        </div>

        {effectiveImposters < 2 && (
          <p className="text-[11px] text-[#989AA3]">
            Automatically disabled with 1 imposter. Select 2 or more imposters above to configure.
          </p>
        )}
      </section>

      {/* 3. Difficulty */}
      <section className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#D8C08E]" />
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
                  soundEngine.play('tap');
                  onChangeConfig({ ...config, difficulty: d.value });
                }}
                className={`min-h-[58px] p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'surface-card-gold border-[#D8C08E]/60'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div
                  className={`text-sm font-semibold ${
                    active ? 'text-[#D8C08E]' : 'text-[#F5F5F7]'
                  }`}
                >
                  {d.label}
                </div>
                <div className="text-[11px] text-[#989AA3] mt-0.5 leading-tight">{d.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Categories (Quick Game inline; Continuous Play uses dedicated screen) */}
      {!isContinuous && (
        <section className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7]">Indian Categories</h2>
              <p className="text-xs text-[#989AA3]">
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
                  soundEngine.play('tap');
                  onChangeConfig({
                    ...config,
                    randomCategoryMode: !config.randomCategoryMode,
                  });
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                  config.randomCategoryMode
                    ? 'bg-[#D8C08E] text-[#101114] border-[#D8C08E]'
                    : 'bg-white/[0.05] text-[#F5F5F7] border-white/[0.09] hover:border-white/20'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Random</span>
              </button>

              <button
                id="setup-select-all-btn"
                type="button"
                onClick={handleSelectAll}
                className="min-h-[38px] px-3 py-1.5 rounded-xl btn-apple-secondary text-xs font-medium cursor-pointer"
              >
                All
              </button>
              <button
                id="setup-deselect-all-btn"
                type="button"
                onClick={handleDeselectAll}
                className="min-h-[38px] px-3 py-1.5 rounded-xl btn-apple-secondary text-xs font-medium text-[#989AA3] cursor-pointer"
              >
                None
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#989AA3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                placeholder="Filter categories..."
                className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-black/25 border border-white/[0.08] focus:border-[#5E9EFF] focus:outline-none text-xs sm:text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/55"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                onOpenCustomWords();
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl btn-apple-secondary text-xs font-semibold text-[#D8C08E] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Custom</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredCategories.map((category) => {
              const wordCount = getWordsForDifficulty(category, config.difficulty).length;
              const isEmpty = category.words.length === 0;
              const isSelected =
                !isEmpty &&
                (config.randomCategoryMode || config.selectedCategoryIds.includes(category.id));

              return (
                <button
                  key={category.id}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => handleToggleCategory(category.id)}
                  className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    isEmpty
                      ? 'opacity-40 cursor-not-allowed bg-white/[0.01] border-white/[0.05]'
                      : isSelected
                      ? 'surface-card-gold border-[#D8C08E]/55 cursor-pointer'
                      : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#D8C08E]/18 text-[#D8C08E]'
                        : 'bg-white/[0.05] text-[#989AA3]'
                    }`}
                  >
                    <CategoryIcon name={category.icon} className="w-4 h-4 stroke-[1.75]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F5F5F7] truncate">
                        {category.name}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#D8C08E] border-[#D8C08E] text-[#101114]'
                            : 'border-white/20 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[2.75]" />}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#989AA3]">
                      <span>{isEmpty ? 'No words yet' : `${wordCount} words`}</span>
                      {category.isCustom && (
                        <span className="px-1.5 py-0.2 rounded bg-[#D8C08E]/15 text-[#D8C08E] text-[10px] font-medium">
                          Custom
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPlayableCount === 0 && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Select at least one category (or enable Random mode) to start.</span>
            </div>
          )}
        </section>
      )}

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 lg:pl-64 z-20 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#101114] via-[#101114]/95 to-transparent">
        <div className="max-w-3xl mx-auto">
          <button
            id="setup-start-round-btn"
            type="button"
            disabled={!canStart}
            onClick={() => {
              soundEngine.play('tap');
              onStartGame();
            }}
            className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {isContinuous
                ? `Next: Select Voting Mode (${playerCount} Players)`
                : `Start Round (${playerCount} Players · ${effectiveImposters} ${
                    effectiveImposters === 1 ? 'Imposter' : 'Imposters'
                  })`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
