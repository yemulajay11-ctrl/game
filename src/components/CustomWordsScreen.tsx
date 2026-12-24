import { useState } from 'react';
import { FolderHeart, Play, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Category, Difficulty, WordEntry } from '../types/game';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { InputField } from './ui/InputField';

interface CustomWordsScreenProps {
  customCategories: Category[];
  onSaveCustomCategories: (next: Category[]) => void;
  onGoToSetup: () => void;
  onNotify?: (msg: string) => void;
}

export function CustomWordsScreen({
  customCategories,
  onSaveCustomCategories,
  onGoToSetup,
  onNotify,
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
    onNotify?.(`Created "${trimmed}"`);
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
    let addedCount = 0;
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
      addedCount = newEntries.length;
      return { ...cat, words: [...cat.words, ...newEntries] };
    });

    onSaveCustomCategories(updated);
    setWordDrafts((prev) => ({ ...prev, [catId]: '' }));
    if (addedCount > 0) {
      onNotify?.(`Added ${addedCount} ${addedCount === 1 ? 'word' : 'words'}`);
    }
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
        <span className="text-xs font-medium text-[#DEC492]">Custom Deck Builder</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7] mt-0.5">
          Custom Categories &amp; Words
        </h1>
        <p className="text-xs sm:text-sm text-[#989AA3] mt-1">
          Add inside jokes, friends&apos; nicknames, or local spots. Saved offline on this device.
        </p>
      </div>

      {/* Create New Category Form */}
      <form onSubmit={handleCreateCategory}>
        <GlassCard variant="champagne" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#DEC492]">
            <FolderHeart className="w-4 h-4 stroke-[1.75]" />
            <span>Create New Category</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <InputField
              id="custom-cat-name-input"
              type="text"
              value={newCatName}
              onChange={(e) => {
                setNewCatName(e.target.value);
                if (catError) setCatError('');
              }}
              placeholder="Category name (e.g. Hostel Gang)"
              maxLength={40}
              error={catError}
            />
            <InputField
              id="custom-cat-desc-input"
              type="text"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short description (optional)"
              maxLength={70}
            />
          </div>

          <Button
            id="create-custom-cat-btn"
            type="submit"
            variant="primary"
            size="md"
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>Add Category</span>
          </Button>
        </GlassCard>
      </form>

      {/* Custom Categories List */}
      {customCategories.length === 0 ? (
        <GlassCard padding="lg" className="text-center space-y-2">
          <Sparkles className="w-8 h-8 text-[#DEC492]/70 mx-auto stroke-[1.75]" />
          <h2 className="text-base font-semibold text-[#F5F5F7]">No Custom Categories Yet</h2>
          <p className="text-xs text-[#989AA3] max-w-xs mx-auto leading-relaxed">
            Create your first custom category above and add words separated by commas to play with
            your own group references.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {customCategories.map((cat) => {
            const draftWord = wordDrafts[cat.id] ?? '';
            const draftDiff = diffDrafts[cat.id] ?? 'easy';
            return (
              <GlassCard key={cat.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-[#F5F5F7]">{cat.name}</h3>
                      <span className="px-2 py-0.5 rounded-[8px] text-[11px] font-medium bg-[#DEC492]/15 text-[#DEC492] tabular-nums">
                        {cat.words.length} {cat.words.length === 1 ? 'word' : 'words'}
                      </span>
                    </div>
                    <p className="text-xs text-[#989AA3] mt-0.5">{cat.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="w-10 h-10 rounded-[12px] text-[#989AA3] hover:text-[#FF6961] hover:bg-[#FF453A]/10 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4 stroke-[1.75]" />
                  </button>
                </div>

                {/* Add words row */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1">
                    <InputField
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
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={draftDiff}
                      onChange={(e) =>
                        setDiffDrafts((prev) => ({
                          ...prev,
                          [cat.id]: e.target.value as Difficulty,
                        }))
                      }
                      className="min-h-[44px] px-3 py-2 rounded-[12px] bg-[#101114]/75 border border-white/10 text-xs font-medium text-[#F5F5F7] focus:border-[#B8AFDF] focus:outline-none"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => handleAddWords(cat.id)}
                    >
                      <Plus className="w-4 h-4 stroke-[2]" />
                      <span>Add</span>
                    </Button>
                  </div>
                </div>

                {cat.words.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {cat.words.map((w) => (
                      <span
                        key={w.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] bg-white/[0.05] border border-white/[0.08] text-xs text-[#F5F5F7]"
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
              </GlassCard>
            );
          })}
        </div>
      )}

      <div className="pt-1">
        <Button
          id="custom-words-goto-setup-btn"
          type="button"
          variant="primary"
          fullWidth
          onClick={() => {
            soundEngine.play('tap');
            onGoToSetup();
          }}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Go to Game Setup</span>
        </Button>
      </div>
    </div>
  );
}
