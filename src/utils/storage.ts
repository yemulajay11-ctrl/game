import type { Category, GameConfig, GameSettings, Player } from '../types/game';
import { BUILTIN_CATEGORIES } from '../data/words';

const KEYS = {
  SETTINGS: 'khi_settings_v1',
  CONFIG: 'khi_config_v1',
  CUSTOM_CATEGORIES: 'khi_custom_categories_v1',
} as const;

export const DEFAULT_PLAYERS: Player[] = [
  { id: 'p1', name: 'Aarav' },
  { id: 'p2', name: 'Diya' },
  { id: 'p3', name: 'Kabir' },
  { id: 'p4', name: 'Meera' },
];

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  revealMode: 'hold',
  allowImposterGuess: true,
  defaultTimer: 90,
};

export const DEFAULT_CONFIG: GameConfig = {
  players: DEFAULT_PLAYERS,
  imposterCount: 1,
  impostersKnowEachOther: true,
  imposterClueType: 'category',
  imposterKnowsClue: true,
  selectedCategoryIds: BUILTIN_CATEGORIES.map((c) => c.id),
  randomCategoryMode: false,
  difficulty: 'easy',
  timerDuration: 90,
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadSettings(): GameSettings {
  const stored = safeRead<Partial<GameSettings>>(KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...stored };
}

export function saveSettings(settings: GameSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function loadCustomCategories(): Category[] {
  const stored = safeRead<Category[]>(KEYS.CUSTOM_CATEGORIES, []);
  if (!Array.isArray(stored)) return [];
  return stored.map((cat) => ({
    ...cat,
    isCustom: true,
    words: Array.isArray(cat.words) ? cat.words : [],
  }));
}

export function saveCustomCategories(categories: Category[]): void {
  safeWrite(KEYS.CUSTOM_CATEGORIES, categories);
}

export function loadConfig(allCategoryIds: string[]): GameConfig {
  const stored = safeRead<Partial<GameConfig>>(KEYS.CONFIG, {});
  const players =
    Array.isArray(stored.players) && stored.players.length >= 3 && stored.players.length <= 12
      ? stored.players
      : DEFAULT_PLAYERS;

  const validCategoryIds = Array.isArray(stored.selectedCategoryIds)
    ? stored.selectedCategoryIds.filter((id) => allCategoryIds.includes(id))
    : allCategoryIds;

  return {
    players,
    imposterCount: typeof stored.imposterCount === 'number' ? stored.imposterCount : 1,
    impostersKnowEachOther:
      typeof stored.impostersKnowEachOther === 'boolean'
        ? stored.impostersKnowEachOther
        : true,
    imposterClueType:
      stored.imposterClueType === 'category' ||
      stored.imposterClueType === 'same_category_word' ||
      stored.imposterClueType === 'none'
        ? stored.imposterClueType
        : (stored.imposterClueType as string | undefined) === 'related_word'
        ? 'same_category_word'
        : 'category',
    imposterKnowsClue:
      typeof stored.imposterKnowsClue === 'boolean' ? stored.imposterKnowsClue : true,
    selectedCategoryIds: validCategoryIds.length > 0 ? validCategoryIds : allCategoryIds,
    randomCategoryMode: Boolean(stored.randomCategoryMode),
    difficulty:
      stored.difficulty === 'easy' || stored.difficulty === 'medium' || stored.difficulty === 'hard'
        ? stored.difficulty
        : 'easy',
    timerDuration:
      stored.timerDuration === 0 ||
      stored.timerDuration === 60 ||
      stored.timerDuration === 90 ||
      stored.timerDuration === 120
        ? stored.timerDuration
        : 90,
  };
}

export function saveConfig(config: GameConfig): void {
  safeWrite(KEYS.CONFIG, config);
}

export function clearAllSavedData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEYS.SETTINGS);
    window.localStorage.removeItem(KEYS.CONFIG);
    window.localStorage.removeItem(KEYS.CUSTOM_CATEGORIES);
  } catch {
    // Ignore errors
  }
}
