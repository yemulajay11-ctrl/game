import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  FolderPlus,
  Search,
  Shuffle,
} from 'lucide-react';
import type { Category, Difficulty } from '../types/game';
import { getWordsForDifficulty } from '../utils/gameLogic';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { CategoryCard } from './ui/CategoryCard';
import { InputField } from './ui/InputField';

interface CategorySelectionScreenProps {
  allCategories: Category[];
  selectedCategoryIds: string[];
  randomCategoryMode: boolean;
  difficulty: Difficulty;
  roundNumber: number;
  onUpdateSelection: (selectedIds: string[], randomMode: boolean) => void;
  onStartRound: () => void;
  onOpenCustomWords: () => void;
  onBack: () => void;
}

export function CategorySelectionScreen({
  allCategories,
  selectedCategoryIds,
  randomCategoryMode,
  difficulty,
  roundNumber,
  onUpdateSelection,
  onStartRound,
  onOpenCustomWords,
  onBack,
}: CategorySelectionScreenProps) {
  const [search, setSearch] = useState('');

  const playableCategories = useMemo(
    () => allCategories.filter((c) => c.words.length > 0),
    [allCategories]
  );

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allCategories;
    return allCategories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [allCategories, search]);

  const selectedPlayableCount = randomCategoryMode
    ? playableCategories.length
    : playableCategories.filter((c) => selectedCategoryIds.includes(c.id)).length;

  const handleToggleCategory = (catId: string) => {
    triggerHaptic('light');
    soundEngine.play('tap');
    const exists = selectedCategoryIds.includes(catId);
    const nextIds = exists
      ? selectedCategoryIds.filter((id) => id !== catId)
      : [...selectedCategoryIds, catId];
    onUpdateSelection(nextIds, false);
  };

  const handleToggleRandom = () => {
    triggerHaptic('light');
    soundEngine.play('tap');
    onUpdateSelection(selectedCategoryIds, !randomCategoryMode);
  };

  const handleSelectAll = () => {
    soundEngine.play('tap');
    onUpdateSelection(
      playableCategories.map((c) => c.id),
      false
    );
  };

  const handleDeselectAll = () => {
    soundEngine.play('tap');
    onUpdateSelection([], false);
  };

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-36 max-w-3xl mx-auto w-full space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <span className="text-xs font-medium text-[#DEC492]">
            Continuous Play · Category Deck
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Select Categories</h1>
          <p className="text-xs sm:text-sm text-[#989AA3]">
            Pick one, several, all, or Random. Every new round picks a fresh category.
          </p>
        </div>

        <span className="px-3 py-1 rounded-[10px] bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#DEC492] tabular-nums">
          {randomCategoryMode
            ? `All ${playableCategories.length} (Random)`
            : `${selectedPlayableCount} of ${playableCategories.length} selected`}
        </span>
      </div>

      {/* Dedicated Random Category Card */}
      <button
        id="cat-select-random-card"
        type="button"
        onClick={handleToggleRandom}
        className={`w-full p-4 rounded-[22px] border text-left flex items-center justify-between gap-4 transition-all active:scale-[0.99] cursor-pointer ${
          randomCategoryMode
            ? 'gupt-glass-lavender border-[#B8AFDF]/65'
            : 'gupt-glass hover:border-white/20'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-[14px] flex items-center justify-center ${
              randomCategoryMode
                ? 'bg-[#B8AFDF] text-[#101114]'
                : 'bg-[#B8AFDF]/15 text-[#B8AFDF]'
            }`}
          >
            <Shuffle className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div>
            <div className="text-base font-semibold text-[#F5F5F7]">
              Random (All Categories)
            </div>
            <div className="text-xs text-[#989AA3] tabular-nums">
              Automatically pick from all {playableCategories.length} categories each round
            </div>
          </div>
        </div>
        <div
          className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
            randomCategoryMode
              ? 'bg-[#B8AFDF] border-[#B8AFDF] text-[#101114]'
              : 'border-white/20'
          }`}
        >
          {randomCategoryMode && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
        </div>
      </button>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex-1 min-w-[180px]">
          <InputField
            type="text"
            leadingIcon={<Search className="w-4 h-4 stroke-[1.75]" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            id="cat-select-all-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSelectAll}
          >
            Select All
          </Button>
          <Button
            id="cat-select-none-btn"
            type="button"
            variant="secondary"
            size="sm"
            className="text-[#989AA3]"
            onClick={handleDeselectAll}
          >
            Clear
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="text-[#DEC492]"
            onClick={() => {
              soundEngine.play('tap');
              onOpenCustomWords();
            }}
          >
            <FolderPlus className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Custom</span>
          </Button>
        </div>
      </div>

      {/* Category Grid */}
      {filteredCategories.length === 0 ? (
        <div className="p-5 rounded-[18px] bg-white/[0.03] border border-white/[0.07] text-center text-xs sm:text-sm text-[#989AA3]">
          No categories match &ldquo;{search.trim()}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredCategories.map((cat) => {
            const wordCount = getWordsForDifficulty(cat, difficulty).length;
            const isEmpty = cat.words.length === 0;
            const isSelected =
              !isEmpty && (randomCategoryMode || selectedCategoryIds.includes(cat.id));

            return (
              <CategoryCard
                key={cat.id}
                id={`cat-select-card-${cat.id}`}
                name={cat.name}
                icon={cat.icon}
                subtitle={isEmpty ? 'No words yet' : `${wordCount} words · ${difficulty}`}
                isCustom={cat.isCustom}
                selected={isSelected}
                disabled={isEmpty}
                onClick={() => handleToggleCategory(cat.id)}
              />
            );
          })}
        </div>
      )}

      {selectedPlayableCount === 0 && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Select at least one category or enable Random to start.</span>
        </div>
      )}

      {/* Bottom Sticky CTA */}
      <div className="fixed bottom-0 inset-x-0 lg:pl-64 z-20 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#101114] via-[#101114]/95 to-transparent">
        <div className="max-w-3xl mx-auto flex gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              soundEngine.play('tap');
              onBack();
            }}
          >
            Back
          </Button>
          <Button
            id="cat-select-start-btn"
            type="button"
            variant="primary"
            haptic="medium"
            disabled={selectedPlayableCount === 0}
            className="flex-1"
            onClick={() => {
              soundEngine.play('tap');
              onStartRound();
            }}
          >
            <span className="tabular-nums">
              {roundNumber <= 1 ? 'Start Round 1' : `Continue to Round ${roundNumber}`} (
              {randomCategoryMode ? 'Random' : `${selectedPlayableCount} Selected`})
            </span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Button>
        </div>
      </div>
    </div>
  );
}
