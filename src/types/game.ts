export type Difficulty = 'easy' | 'medium' | 'hard';

export type RevealMode = 'hold' | 'tap';

export type TimerDuration = 0 | 60 | 90 | 120;

export type GameMode = 'quick' | 'continuous';

export type VotingMode = 'group' | 'individual';

export type ImposterClueType = 'category' | 'same_category_word' | 'none';

export interface WordEntry {
  id: string;
  word: string;
  difficulty: Difficulty;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  isCustom?: boolean;
  words: WordEntry[];
}

export interface Player {
  id: string;
  name: string;
}

export interface RoundAssignment {
  playerId: string;
  playerName: string;
  isImposter: boolean;
}

export type GamePhase =
  | 'home'
  | 'setup'
  | 'rules'
  | 'custom-words'
  | 'leaderboard'
  | 'settings'
  | 'voting-mode'
  | 'category-select'
  | 'round-intro'
  | 'reveal'
  | 'discussion'
  | 'voting'
  | 'individual-voting'
  | 'voting-results'
  | 'results'
  | 'tournament-end';

export interface GameSettings {
  soundEnabled: boolean;
  revealMode: RevealMode;
  allowImposterGuess: boolean;
  defaultTimer: TimerDuration;
}

export interface GameConfig {
  players: Player[];
  imposterCount: number;
  impostersKnowEachOther: boolean;
  imposterClueType: ImposterClueType;
  imposterKnowsClue: boolean;
  selectedCategoryIds: string[];
  randomCategoryMode: boolean;
  difficulty: Difficulty;
  timerDuration: TimerDuration;
}

export interface ScoreEvent {
  playerId: string;
  playerName: string;
  points: number;
  reason: string;
}

export interface LeaderboardEntry {
  playerId: string;
  playerName: string;
  totalPoints: number;
  rank: number;
  previousRank: number | null;
  rankDelta: number | null;
  roundPoints: number;
  reasons: string[];
}

export interface ActiveRound {
  roundNumber: number;
  category: Category;
  secretWord: WordEntry;
  assignments: RoundAssignment[];
  impostersKnowEachOther: boolean;
  imposterClueType: ImposterClueType;
  imposterKnowsClue: boolean;
  imposterClueWord: string | null;
  startingPlayerName: string;
  votedPlayerIds: string[];
  imposterGuessAttempt: string | null;
  imposterGuessCorrect: boolean | null;
  winner: 'citizens' | 'imposters' | null;
  // Continuous Play extensions
  individualVotes?: Record<string, string>;
  tiedSuspectIds?: string[];
  tieBroken?: boolean;
  caughtImposterIds?: string[];
  scoreEvents?: ScoreEvent[];
  pointsAwarded?: boolean;
}

export interface RoundHistoryItem {
  roundNumber: number;
  categoryName: string;
  winner: 'citizens' | 'imposters';
  events: ScoreEvent[];
}

export interface ContinuousTournamentState {
  votingMode: VotingMode;
  scores: Record<string, number>;
  previousRanks: Record<string, number>;
  scoredRounds: number[];
  latestRoundScores: ScoreEvent[];
  roundHistory: RoundHistoryItem[];
  roundsCompleted: number;
}

export interface SessionStats {
  roundsPlayed: number;
  citizenWins: number;
  imposterWins: number;
}
