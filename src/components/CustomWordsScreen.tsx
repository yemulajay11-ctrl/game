import { useState } from 'react';
import { FolderHeart, Play, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Category, Difficulty, WordEntry } from '../types/game';
import { soundEngine } from '../utils/sound';

interface CustomWordsScreenProps {
  customCategories: Category[];
  onSaveCustomCategories: (next: Category[]) => void;
  onGoToSetup: () => void;
}

export function CustomWordsScreen({
  customCategories,
  onSaveCustomCategories,
  onGoToSetup,
}: CustomWordsScreenProps) {
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState('');

  const [wordDrafts, setWordDrafts] = useState<Record<string, string>>({});
  const [diffDrafts, setDiffDrafts] = useState<Record<string, Difficulty>>({});

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError('Please enter a category name.');
      return;
    }
    if (customCategories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCatError('A custom category with that name already exists.');
      return;
    }

    soundEngine.play('tap');
    const created: Category = {
      id: `custom_${Date.now()}`,
      name: trimmed,
      description: newCatDesc.trim() || 'Custom party category',
      icon: 'FolderHeart',
      isCustom: true,
      words: [],
    };
    onSaveCustomCategories([created, ...customCategories]);
    setNewCatName('');
    setNewCatDesc('');
    setCatError('');
  };

  const handleDeleteCategory = (catId: string) => {
    soundEngine.play('hide');
    onSaveCustomCategories(customCategories.filter((c) => c.id !== catId));
  };

  const handleAddWords = (catId: string) => {
    const raw = (wordDrafts[catId] ?? '').trim();
    if (!raw) return;

    const difficulty = diffDrafts[catId] ?? 'easy';
    const pieces = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (pieces.length === 0) return;

    soundEngine.play('tap');
    const updated = customCategories.map((cat) => {
      if (cat.id !== catId) return cat;
      const existingLower = new Set(cat.words.map((w) => w.word.toLowerCase()));
      const newEntries: WordEntry[] = [];
      pieces.forEach((word, index) => {
        if (!existingLower.has(word.toLowerCase())) {
          existingLower.add(word.toLowerCase());
          newEntries.push({
            id: `${catId}_w_${Date.now()}_${index}`,
            word,
            difficulty,
          });
        }
      });
      return { ...cat, words: [...cat.words, ...newEntries] };
    });

    onSaveCustomCategories(updated);
    setWordDrafts((prev) => ({ ...prev, [catId]: '' }));
  };

  const handleRemoveWord = (catId: string, wordId: string) => {
    soundEngine.play('tap');
    onSaveCustomCategories(
      customCategories.map((cat) =>
        cat.id === catId ? { ...cat, words: cat.words.filter((w) => w.id !== wordId) } : cat
      )
    );
  };

  return (
    <div className="flex-1 flex flex-col px-4 sm:px-6 pt-5 pb-28 md:pb-10 max-w-3xl mx-auto w-full space-y-5">
      <div>
        <span className="text-xs font-medium text-[#D8C08E]">Custom Deck Builder</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">
          Custom Categories &amp; Words
        </h1>
        <p className="text-xs sm:text-sm text-[#989AA3] mt-1">
          Add inside jokes, friends&apos; nicknames, or local spots. Saved offline on this device.
        </p>
      </div>

      {/* Create New Category Form */}
      <form
        onSubmit={handleCreateCategory}
        className="surface-card-gold rounded-[24px] p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#D8C08E]">
          <FolderHeart className="w-4 h-4 stroke-[1.75]" />
          <span>Create New Category</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            id="custom-cat-name-input"
            type="text"
            value={newCatName}
            onChange={(e) => {
              setNewCatName(e.target.value);
              if (catError) setCatError('');
            }}
            placeholder="Category name (e.g. Hostel Gang)"
            maxLength={40}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 focus:border-[#5E9EFF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/65"
          />
          <input
            id="custom-cat-desc-input"
            type="text"
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short description (optional)"
            maxLength={70}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 focus:border-[#5E9EFF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/65"
          />
        </div>

        {catError && <p className="text-xs text-[#FF6961]">{catError}</p>}

        <button
          id="create-custom-cat-btn"
          type="submit"
          className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl btn-gold-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </form>

      {/* Custom Categories List */}
      {customCategories.length === 0 ? (
        <div className="surface-card rounded-[24px] p-8 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-[#D8C08E]/70 mx-auto stroke-[1.75]" />
          <h2 className="text-base font-semibold text-[#F5F5F7]">No Custom Categories Yet</h2>
          <p className="text-xs text-[#989AA3] max-w-xs mx-auto leading-relaxed">
            Create your first custom category above and add words separated by commas to play with
            your own group references.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {customCategories.map((cat) => {
            const draftWord = wordDrafts[cat.id] ?? '';
            const draftDiff = diffDrafts[cat.id] ?? 'easy';
            return (
              <div key={cat.id} className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-[#F5F5F7]">{cat.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#D8C08E]/15 text-[#D8C08E]">
                        {cat.words.length} {cat.words.length === 1 ? 'word' : 'words'}
                      </span>
                    </div>
                    <p className="text-xs text-[#989AA3] mt-0.5">{cat.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="w-10 h-10 rounded-xl text-[#989AA3] hover:text-[#FF6961] hover:bg-[#FF453A]/10 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Add words row */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={draftWord}
                    onChange={(e) =>
                      setWordDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddWords(cat.id);
                      }
                    }}
                    placeholder="Add word(s), comma-separated..."
                    className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 focus:border-[#5E9EFF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#989AA3]/65"
                  />
                  <div className="flex gap-2">
                    <select
                      value={draftDiff}
                      onChange={(e) =>
                        setDiffDrafts((prev) => ({
                          ...prev,
                          [cat.id]: e.target.value as Difficulty,
                        }))
                      }
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-black/35 border border-white/10 text-xs font-medium text-[#F5F5F7] focus:border-[#5E9EFF] focus:outline-none"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAddWords(cat.id)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D8C08E] hover:bg-[#E5CEA0] text-[#101114] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                {/* Word chips */}
                {cat.words.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {cat.words.map((w) => (
                      <span
                        key={w.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-xs text-[#F5F5F7]"
                      >
                        <span>{w.word}</span>
                        <span className="text-[10px] uppercase text-[#989AA3]">
                          ({w.difficulty[0]})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveWord(cat.id, w.id)}
                          className="ml-0.5 w-5 h-5 flex items-center justify-center text-[#989AA3] hover:text-[#FF6961] cursor-pointer"
                          aria-label={`Remove ${w.word}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#989AA3] italic">
                    Add at least 1 word to include this category in rounds.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-1">
        <button
          id="custom-words-goto-setup-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onGoToSetup();
          }}
          className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Go to Game Setup</span>
        </button>
      </div>
    </div>
  );
}
