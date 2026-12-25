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
import { pickSameCategoryAlternativeWord } from '../data/alternativeWords';

export function getMaxImposters(playerCount: number): number {
  if (playerCount <= 4) return 1;
  if (playerCount <= 7) return 2;
  return 3;
}

export function clampImposterCount(imposterCount: number, playerCount: number): number {
  const max = getMaxImposters(playerCount);
  return Math.max(1, Math.min(imposterCount, max));
}

export function shuffleArray<T>(
  items: T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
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

/**
 * Selects a DIFFERENT valid word from the EXACT SAME category for imposters in `same_category_word` mode.
 */
export function selectSameCategoryAlternativeWord(
  category: Category,
  secretWord: WordEntry,
  difficulty: Difficulty,
  recentAlternatives: string[] = [],
  rng: () => number = Math.random
): { clue: string | null; updatedRecentClues: string[] } {
  const pick = pickSameCategoryAlternativeWord(
    category,
    secretWord,
    difficulty,
    recentAlternatives,
    rng
  );
  return {
    clue: pick.alternativeWord ? pick.alternativeWord.word : null,
    updatedRecentClues: pick.updatedRecentAlternatives,
  };
}

export function createRound(
  allCategories: Category[],
  config: GameConfig,
  roundNumber: number,
  recentWordIds: string[],
  previousRoundWordId: string | null,
  recentClues: string[] = [],
  previousImposterIds: readonly string[] = [],
  rng: () => number = Math.random
): {
  round: ActiveRound;
  updatedRecentWordIds: string[];
  updatedRecentClues: string[];
  selectedImposterIds: string[];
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
    categoriesInPool[Math.floor(rng() * categoriesInPool.length)];
  const categoryWords = finalPool.filter((p) => p.category.id === chosenCategoryId);
  const chosen = categoryWords[Math.floor(rng() * categoryWords.length)];

  const safeImposterCount = clampImposterCount(config.imposterCount, config.players.length);
  const assignments = assignRoles(config.players, safeImposterCount, previousImposterIds, rng);
  const selectedImposterIds = assignments.filter((a) => a.isImposter).map((a) => a.playerId);
  const startingPlayer =
    config.players[Math.floor(rng() * config.players.length)]?.name ?? 'Player 1';

  const updatedRecentWordIds =
    freshPairs.length > 0 ? [...recentWordIds, chosen.word.id] : [chosen.word.id];

  const clueType = config.imposterClueType ?? 'category';
  const knowsClue = typeof config.imposterKnowsClue === 'boolean' ? config.imposterKnowsClue : true;

  let imposterClueWord: string | null = null;
  let updatedRecentClues = recentClues;

  if (clueType === 'same_category_word') {
    const cluePick = selectSameCategoryAlternativeWord(
      chosen.category,
      chosen.word,
      config.difficulty,
      recentClues,
      rng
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
    selectedImposterIds,
  };
}

/**
 * Assigns imposters with fair anti-repeat rotation:
 * - Prioritizes players who were NOT imposters in `previousImposterIds`
 * - Minimizes overlap with the previous imposter team when full avoidance isn't mathematically possible
 * - Preserves unbiased randomness among eligible players and never violates valid player/imposter counts
 */
export function assignRoles(
  players: Player[],
  imposterCount: number,
  previousImposterIds: readonly string[] = [],
  rng: () => number = Math.random
): RoundAssignment[] {
  if (players.length === 0) return [];
  const maxAllowed = Math.max(0, players.length - 1);
  const safeCount = Math.max(0, Math.min(imposterCount, maxAllowed));

  const prevSet = new Set(previousImposterIds);
  const eligibleFreshIds = players.filter((p) => !prevSet.has(p.id)).map((p) => p.id);
  const previousCohortIds = players.filter((p) => prevSet.has(p.id)).map((p) => p.id);

  const shuffledFresh = shuffleArray(eligibleFreshIds, rng);
  const selectedIds = shuffledFresh.slice(0, safeCount);

  if (selectedIds.length < safeCount) {
    const shuffledPrevious = shuffleArray(previousCohortIds, rng);
    const needed = safeCount - selectedIds.length;
    selectedIds.push(...shuffledPrevious.slice(0, needed));
  }

  const imposterIds = new Set(selectedIds);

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
