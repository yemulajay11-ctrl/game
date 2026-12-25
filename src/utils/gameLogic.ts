import type {
  ActiveRound,
  Category,
  Difficulty,
  GameConfig,
  LeaderboardEntry,
  Player,
  RoundAssignment,
  ScoreEvent,
  VotingMode,
  WordEntry,
} from '../types/game';
import { getAllRelatedCluesForWord, getRelatedCluePool } from '../data/relatedWords';

export function getMaxImposters(playerCount: number): number {
  if (playerCount <= 4) return 1;
  if (playerCount <= 7) return 2;
  return 3;
}

export function clampImposterCount(imposterCount: number, playerCount: number): number {
  const max = getMaxImposters(playerCount);
  return Math.max(1, Math.min(imposterCount, max));
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getWordsForDifficulty(category: Category, difficulty: Difficulty): WordEntry[] {
  if (category.words.length === 0) return [];

  let pool: WordEntry[];
  if (difficulty === 'easy') {
    pool = category.words.filter((w) => w.difficulty === 'easy');
  } else if (difficulty === 'medium') {
    pool = category.words.filter((w) => w.difficulty === 'easy' || w.difficulty === 'medium');
  } else {
    pool = category.words.filter((w) => w.difficulty === 'medium' || w.difficulty === 'hard');
  }

  return pool.length > 0 ? pool : category.words;
}

export function getAvailableCategories(
  allCategories: Category[],
  config: GameConfig
): Category[] {
  const nonEmpty = allCategories.filter((c) => c.words.length > 0);
  if (config.randomCategoryMode) {
    return nonEmpty;
  }
  const selected = nonEmpty.filter((c) => config.selectedCategoryIds.includes(c.id));
  return selected.length > 0 ? selected : [];
}

function isSameWord(a: string, b: string): boolean {
  const lowerA = a.trim().toLowerCase();
  const lowerB = b.trim().toLowerCase();
  if (!lowerA || !lowerB) return false;
  if (lowerA === lowerB) return true;
  const normA = normalizeAnswer(a);
  const normB = normalizeAnswer(b);
  return Boolean(normA && normB && normA === normB);
}

/**
 * Selects one non-identical related word clue for imposters in `related_word` mode.
 * Handles missing mappings (e.g. custom words) via same-category siblings or category fallback.
 */
export function selectRelatedWordClue(
  category: Category,
  secretWord: WordEntry,
  difficulty: Difficulty,
  recentClues: string[] = []
): { clue: string | null; updatedRecentClues: string[] } {
  const recentSet = new Set(recentClues.map((c) => c.trim().toLowerCase()));

  const dedupeSafe = (candidates: string[]): string[] => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of candidates) {
      const trimmed = item.trim();
      if (!trimmed || isSameWord(trimmed, secretWord.word)) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(trimmed);
      }
    }
    return out;
  };

  // Tier 1: Curated related-word pool for selected difficulty, then any difficulty tier
  let safeCandidates = dedupeSafe(
    getRelatedCluePool(secretWord.id, secretWord.word, difficulty)
  );
  if (safeCandidates.length === 0) {
    safeCandidates = dedupeSafe(getAllRelatedCluesForWord(secretWord.id, secretWord.word));
  }

  // Tier 2: Missing mapping fallback (e.g. custom category) -> sibling word in same category
  if (safeCandidates.length === 0) {
    const difficultySiblings = getWordsForDifficulty(category, difficulty).map((w) => w.word);
    safeCandidates = dedupeSafe(difficultySiblings);
    if (safeCandidates.length === 0) {
      safeCandidates = dedupeSafe(category.words.map((w) => w.word));
    }
  }

  // Tier 3: Single-word unmapped custom category fallback -> category name if distinct from secret word
  if (safeCandidates.length === 0) {
    if (category.name.trim() && !isSameWord(category.name, secretWord.word)) {
      safeCandidates = [category.name.trim()];
    } else {
      return { clue: null, updatedRecentClues: recentClues };
    }
  }

  const freshCandidates = safeCandidates.filter((c) => !recentSet.has(c.toLowerCase()));
  const pool = freshCandidates.length > 0 ? freshCandidates : safeCandidates;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const nextRecent =
    freshCandidates.length > 0 ? [...recentClues.slice(-24), chosen] : [chosen];

  return { clue: chosen, updatedRecentClues: nextRecent };
}

export function createRound(
  allCategories: Category[],
  config: GameConfig,
  roundNumber: number,
  recentWordIds: string[],
  previousRoundWordId: string | null,
  recentClues: string[] = []
): {
  round: ActiveRound;
  updatedRecentWordIds: string[];
  updatedRecentClues: string[];
} | null {
  const candidateCategories = getAvailableCategories(allCategories, config);
  if (candidateCategories.length === 0) return null;

  const allPairs: Array<{ category: Category; word: WordEntry }> = [];
  for (const category of candidateCategories) {
    const words = getWordsForDifficulty(category, config.difficulty);
    for (const word of words) {
      allPairs.push({ category, word });
    }
  }

  if (allPairs.length === 0) return null;

  const withoutImmediateRepeat =
    allPairs.length > 1 && previousRoundWordId
      ? allPairs.filter((p) => p.word.id !== previousRoundWordId)
      : allPairs;

  const freshPairs = withoutImmediateRepeat.filter((p) => !recentWordIds.includes(p.word.id));
  const finalPool = freshPairs.length > 0 ? freshPairs : withoutImmediateRepeat;

  const categoriesInPool = Array.from(new Set(finalPool.map((p) => p.category.id)));
  const chosenCategoryId =
    categoriesInPool[Math.floor(Math.random() * categoriesInPool.length)];
  const categoryWords = finalPool.filter((p) => p.category.id === chosenCategoryId);
  const chosen = categoryWords[Math.floor(Math.random() * categoryWords.length)];

  const safeImposterCount = clampImposterCount(config.imposterCount, config.players.length);
  const assignments = assignRoles(config.players, safeImposterCount);
  const startingPlayer =
    config.players[Math.floor(Math.random() * config.players.length)]?.name ?? 'Player 1';

  const updatedRecentWordIds =
    freshPairs.length > 0 ? [...recentWordIds, chosen.word.id] : [chosen.word.id];

  const clueType = config.imposterClueType ?? 'category';
  const knowsClue = typeof config.imposterKnowsClue === 'boolean' ? config.imposterKnowsClue : true;

  let imposterClueWord: string | null = null;
  let updatedRecentClues = recentClues;

  if (clueType === 'related_word') {
    const cluePick = selectRelatedWordClue(
      chosen.category,
      chosen.word,
      config.difficulty,
      recentClues
    );
    imposterClueWord = cluePick.clue;
    updatedRecentClues = cluePick.updatedRecentClues;
  }

  return {
    round: {
      roundNumber,
      category: chosen.category,
      secretWord: chosen.word,
      assignments,
      impostersKnowEachOther: safeImposterCount >= 2 ? config.impostersKnowEachOther : false,
      imposterClueType: clueType,
      imposterKnowsClue: knowsClue,
      imposterClueWord,
      startingPlayerName: startingPlayer,
      votedPlayerIds: [],
      imposterGuessAttempt: null,
      imposterGuessCorrect: null,
      winner: null,
    },
    updatedRecentWordIds,
    updatedRecentClues,
  };
}

export function assignRoles(players: Player[], imposterCount: number): RoundAssignment[] {
  const shuffledIds = shuffleArray(players.map((p) => p.id));
  const imposterIds = new Set(shuffledIds.slice(0, imposterCount));

  return players.map((player) => ({
    playerId: player.id,
    playerName: player.name.trim() || 'Player',
    isImposter: imposterIds.has(player.id),
  }));
}

function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isGuessMatch(guess: string, secretWord: string): boolean {
  const normalizedGuess = normalizeAnswer(guess);
  if (!normalizedGuess) return false;

  const fullNormalized = secretWord
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const strippedNormalized = normalizeAnswer(secretWord);

  if (normalizedGuess === fullNormalized || normalizedGuess === strippedNormalized) {
    return true;
  }

  const compactGuess = normalizedGuess.replace(/\s+/g, '');
  const compactTarget = strippedNormalized.replace(/\s+/g, '');
  if (compactTarget.length >= 4 && compactGuess === compactTarget) {
    return true;
  }

  return false;
}

export interface VoteTallyResult {
  counts: Record<string, number>;
  votersByTarget: Record<string, string[]>;
  maxVotes: number;
  topCandidateIds: string[];
  isTie: boolean;
}

export function tallyIndividualVotes(
  assignments: RoundAssignment[],
  individualVotes: Record<string, string>
): VoteTallyResult {
  const counts: Record<string, number> = {};
  const votersByTarget: Record<string, string[]> = {};
  const nameById = new Map(assignments.map((a) => [a.playerId, a.playerName]));

  for (const a of assignments) {
    counts[a.playerId] = 0;
    votersByTarget[a.playerId] = [];
  }

  for (const [voterId, targetId] of Object.entries(individualVotes)) {
    if (voterId === targetId) continue; // safety guard: cannot self-vote
    if (counts[targetId] !== undefined) {
      counts[targetId] += 1;
      votersByTarget[targetId].push(nameById.get(voterId) ?? 'Player');
    }
  }

  let maxVotes = 0;
  for (const count of Object.values(counts)) {
    if (count > maxVotes) maxVotes = count;
  }

  const topCandidateIds =
    maxVotes > 0
      ? Object.entries(counts)
          .filter(([, c]) => c === maxVotes)
          .map(([id]) => id)
      : [];

  return {
    counts,
    votersByTarget,
    maxVotes,
    topCandidateIds,
    isTie: topCandidateIds.length > 1,
  };
}

export function calculateContinuousRoundScores(
  round: ActiveRound,
  votingMode: VotingMode
): ScoreEvent[] {
  const events: ScoreEvent[] = [];
  const imposters = round.assignments.filter((a) => a.isImposter);
  const normalPlayers = round.assignments.filter((a) => !a.isImposter);
  const imposterIds = new Set(imposters.map((i) => i.playerId));
  const caughtIds = new Set(round.caughtImposterIds ?? []);

  if (votingMode === 'group') {
    if (caughtIds.size > 0) {
      // Correct group vote: +2 points for each normal player
      for (const citizen of normalPlayers) {
        events.push({
          playerId: citizen.playerId,
          playerName: citizen.playerName,
          points: 2,
          reason: 'Correct group vote (+2)',
        });
      }
    }
  } else {
    // Individual voting: +3 points for each normal player who voted for any actual imposter
    const votes = round.individualVotes ?? {};
    for (const citizen of normalPlayers) {
      const votedTarget = votes[citizen.playerId];
      if (votedTarget && imposterIds.has(votedTarget)) {
        events.push({
          playerId: citizen.playerId,
          playerName: citizen.playerName,
          points: 3,
          reason: 'Identified imposter (+3)',
        });
      }
    }
  }

  // Imposter escapes detection: +3 points for each uncaught imposter
  for (const imp of imposters) {
    if (!caughtIds.has(imp.playerId)) {
      events.push({
        playerId: imp.playerId,
        playerName: imp.playerName,
        points: 3,
        reason: 'Escaped detection (+3)',
      });
    }
  }

  // Imposter guesses the secret word correctly after being caught: +5 bonus points
  if (round.imposterGuessCorrect && caughtIds.size > 0) {
    for (const imp of imposters) {
      if (caughtIds.has(imp.playerId)) {
        events.push({
          playerId: imp.playerId,
          playerName: imp.playerName,
          points: 5,
          reason: 'Guessed secret word (+5)',
        });
      }
    }
  }

  return events;
}

export function buildLeaderboard(
  players: Player[],
  scores: Record<string, number>,
  previousRanks: Record<string, number>,
  latestRoundEvents: ScoreEvent[]
): LeaderboardEntry[] {
  const roundPointsMap: Record<string, number> = {};
  const reasonsMap: Record<string, string[]> = {};

  for (const ev of latestRoundEvents) {
    roundPointsMap[ev.playerId] = (roundPointsMap[ev.playerId] ?? 0) + ev.points;
    if (!reasonsMap[ev.playerId]) reasonsMap[ev.playerId] = [];
    reasonsMap[ev.playerId].push(ev.reason);
  }

  const sorted = players
    .map((p, idx) => ({
      player: p,
      idx,
      totalPoints: scores[p.id] ?? 0,
    }))
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.idx - b.idx;
    });

  let currentRank = 1;
  return sorted.map((item, i) => {
    if (i > 0 && item.totalPoints < sorted[i - 1].totalPoints) {
      currentRank = i + 1;
    }
    const prev = previousRanks[item.player.id] ?? null;
    const rankDelta = prev !== null ? prev - currentRank : null;

    return {
      playerId: item.player.id,
      playerName: item.player.name,
      totalPoints: item.totalPoints,
      rank: currentRank,
      previousRank: prev,
      rankDelta,
      roundPoints: roundPointsMap[item.player.id] ?? 0,
      reasons: reasonsMap[item.player.id] ?? [],
    };
  });
}

export function extractRankMap(entries: LeaderboardEntry[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const e of entries) {
    map[e.playerId] = e.rank;
  }
  return map;
}
