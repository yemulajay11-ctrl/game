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
import { soundEngine } from '../utils/sound';
import { CategoryIcon } from './CategoryIcon';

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
    soundEngine.play('tap');
    const exists = selectedCategoryIds.includes(catId);
    const nextIds = exists
      ? selectedCategoryIds.filter((id) => id !== catId)
      : [...selectedCategoryIds, catId];
    onUpdateSelection(nextIds, false);
  };

  const handleToggleRandom = () => {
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
      <div className="space-y-1">
        <span className="text-xs font-medium text-[#D8C08E]">
          Continuous Play · Category Deck
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Select Categories</h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          Pick one, several, all, or Random. Every new round selects a fresh category from your
          pool.
        </p>
      </div>

      {/* Dedicated Random Category Card */}
      <button
        id="cat-select-random-card"
        type="button"
        onClick={handleToggleRandom}
        className={`w-full p-4 rounded-[22px] border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
          randomCategoryMode
            ? 'surface-card-gold border-[#D8C08E]/65'
            : 'surface-card hover:border-white/20'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
              randomCategoryMode
                ? 'bg-[#D8C08E] text-[#101114]'
                : 'bg-[#D8C08E]/15 text-[#D8C08E]'
            }`}
          >
            <Shuffle className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div>
            <div className="text-base font-semibold text-[#F5F5F7]">
              Random (All Categories)
            </div>
            <div className="text-xs text-[#989AA3]">
              Automatically pick from all {playableCategories.length} categories each round
            </div>
          </div>
        </div>
        <div
          className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
            randomCategoryMode
              ? 'bg-[#D8C08E] border-[#D8C08E] text-[#101114]'
              : 'border-white/20'
          }`}
        >
          {randomCategoryMode && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
        </div>
      </button>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-[#989AA3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-black/25 border border-white/[0.08] focus:border-[#5E9EFF] focus:outline-none text-xs sm:text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/55"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="cat-select-all-btn"
            type="button"
            onClick={handleSelectAll}
            className="min-h-[42px] px-3.5 py-2 rounded-xl btn-apple-secondary text-xs font-semibold cursor-pointer"
          >
            Select All
          </button>
          <button
            id="cat-select-none-btn"
            type="button"
            onClick={handleDeselectAll}
            className="min-h-[42px] px-3.5 py-2 rounded-xl btn-apple-secondary text-xs font-semibold text-[#989AA3] cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onOpenCustomWords();
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-xl btn-apple-secondary text-xs font-semibold text-[#D8C08E] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Custom</span>
          </button>
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {filteredCategories.map((cat) => {
          const wordCount = getWordsForDifficulty(cat, difficulty).length;
          const isEmpty = cat.words.length === 0;
          const isSelected =
            !isEmpty && (randomCategoryMode || selectedCategoryIds.includes(cat.id));

          return (
            <button
              key={cat.id}
              id={`cat-select-card-${cat.id}`}
              type="button"
              disabled={isEmpty}
              onClick={() => handleToggleCategory(cat.id)}
              className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                isEmpty
                  ? 'opacity-40 cursor-not-allowed bg-white/[0.01] border-white/[0.05]'
                  : isSelected
                  ? 'surface-card-gold border-[#D8C08E]/55 cursor-pointer'
                  : 'surface-card hover:border-white/20 cursor-pointer'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#D8C08E]/18 text-[#D8C08E]'
                    : 'bg-white/[0.05] text-[#989AA3]'
                }`}
              >
                <CategoryIcon name={cat.icon} className="w-4 h-4 stroke-[1.75]" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#F5F5F7] truncate">{cat.name}</span>
                  <span
                    className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border ${
                      isSelected
                        ? 'bg-[#D8C08E] border-[#D8C08E] text-[#101114]'
                        : 'border-white/20'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.75]" />}
                  </span>
                </div>
                <div className="text-[11px] text-[#989AA3] mt-0.5">
                  {isEmpty ? 'No words yet' : `${wordCount} words · ${difficulty}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedPlayableCount === 0 && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FF453A]/10 border border-[#FF453A]/25 text-xs text-[#FF6961]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Select at least one category or enable Random to start.</span>
        </div>
      )}

      {/* Bottom Sticky CTA */}
      <div className="fixed bottom-0 inset-x-0 lg:pl-64 z-20 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#101114] via-[#101114]/95 to-transparent">
        <div className="max-w-3xl mx-auto flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onBack();
            }}
            className="min-h-[52px] px-4 py-3.5 rounded-2xl btn-apple-secondary text-xs font-semibold cursor-pointer"
          >
            Back
          </button>
          <button
            id="cat-select-start-btn"
            type="button"
            disabled={selectedPlayableCount === 0}
            onClick={() => {
              soundEngine.play('tap');
              onStartRound();
            }}
            className="flex-1 min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <span>
              {roundNumber <= 1 ? 'Start Round 1' : `Continue to Round ${roundNumber}`} (
              {randomCategoryMode ? 'Random' : `${selectedPlayableCount} Selected`})
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
