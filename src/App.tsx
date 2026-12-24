import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { BUILTIN_CATEGORIES } from './data/words';
import type {
  ActiveRound,
  Category,
  ContinuousTournamentState,
  GameConfig,
  GameMode,
  GamePhase,
  GameSettings,
  SessionStats,
  VotingMode,
} from './types/game';
import {
  buildLeaderboard,
  calculateContinuousRoundScores,
  createRound,
  extractRankMap,
} from './utils/gameLogic';
import { soundEngine } from './utils/sound';
import {
  clearAllSavedData,
  DEFAULT_CONFIG,
  DEFAULT_SETTINGS,
  loadConfig,
  loadCustomCategories,
  loadSettings,
  saveConfig,
  saveCustomCategories,
  saveSettings,
} from './utils/storage';
import { AppNavigation, type NavTab } from './components/AppNavigation';
import { SettingsModal } from './components/SettingsModal';
import { SettingsView } from './components/SettingsView';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardView } from './components/LeaderboardView';
import { RulesScreen } from './components/RulesScreen';
import { CustomWordsScreen } from './components/CustomWordsScreen';
import { SetupScreen } from './components/SetupScreen';
import { VotingModeScreen } from './components/VotingModeScreen';
import { CategorySelectionScreen } from './components/CategorySelectionScreen';
import { RoundIntroScreen } from './components/RoundIntroScreen';
import { RevealScreen } from './components/RevealScreen';
import { DiscussionScreen } from './components/DiscussionScreen';
import { VotingScreen } from './components/VotingScreen';
import { IndividualVotingScreen } from './components/IndividualVotingScreen';
import { VotingResultsScreen } from './components/VotingResultsScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { TournamentEndScreen } from './components/TournamentEndScreen';

function createInitialTournament(votingMode: VotingMode = 'group'): ContinuousTournamentState {
  return {
    votingMode,
    scores: {},
    previousRanks: {},
    scoredRounds: [],
    latestRoundScores: [],
    roundsCompleted: 0,
  };
}

export function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [customCategories, setCustomCategories] = useState<Category[]>(() =>
    loadCustomCategories()
  );

  const allCategories = useMemo(
    () => [...customCategories, ...BUILTIN_CATEGORIES],
    [customCategories]
  );

  const [config, setConfig] = useState<GameConfig>(() =>
    loadConfig([...loadCustomCategories(), ...BUILTIN_CATEGORIES].map((c) => c.id))
  );

  const [gameMode, setGameMode] = useState<GameMode>('quick');
  const [phase, setPhase] = useState<GamePhase>('home');
  const [resumePhase, setResumePhase] = useState<GamePhase | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [abortConfirmOpen, setAbortConfirmOpen] = useState(false);

  // Sensitive round roles & secret words stay strictly in React memory (never persisted)
  const [activeRound, setActiveRound] = useState<ActiveRound | null>(null);
  const [recentWordIds, setRecentWordIds] = useState<string[]>([]);
  const [lastWordId, setLastWordId] = useState<string | null>(null);
  const [lastCategoryName, setLastCategoryName] = useState<string | null>(null);
  const [lastWinner, setLastWinner] = useState<'citizens' | 'imposters' | null>(null);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    roundsPlayed: 0,
    citizenWins: 0,
    imposterWins: 0,
  });

  // Continuous Play tournament state (in-memory)
  const [tournament, setTournament] = useState<ContinuousTournamentState>(() =>
    createInitialTournament('group')
  );

  useEffect(() => {
    soundEngine.setMuted(!settings.soundEnabled);
    soundEngine.preloadAll();
  }, [settings.soundEnabled]);

  const totalWords = useMemo(
    () => allCategories.reduce((sum, cat) => sum + cat.words.length, 0),
    [allCategories]
  );

  const leaderboardEntries = useMemo(
    () =>
      buildLeaderboard(
        config.players,
        tournament.scores,
        tournament.previousRanks,
        tournament.latestRoundScores
      ),
    [config.players, tournament.scores, tournament.previousRanks, tournament.latestRoundScores]
  );

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    soundEngine.setMuted(!next.soundEnabled);
    if (next.defaultTimer !== settings.defaultTimer) {
      const updatedConfig = { ...config, timerDuration: next.defaultTimer };
      setConfig(updatedConfig);
      saveConfig(updatedConfig);
    }
  };

  const handleToggleSound = () => {
    const nextEnabled = !settings.soundEnabled;
    const next = { ...settings, soundEnabled: nextEnabled };
    setSettings(next);
    saveSettings(next);
    soundEngine.setMuted(!nextEnabled);
    if (nextEnabled) {
      soundEngine.play('tap');
    }
  };

  const handleChangeConfig = (next: GameConfig) => {
    setConfig(next);
    saveConfig(next);
  };

  const handleSaveCustomCategories = (nextCustom: Category[]) => {
    const prevIds = new Set(customCategories.map((c) => c.id));
    const newlyAddedNonEmptyIds = nextCustom
      .filter((c) => !prevIds.has(c.id) || c.words.length > 0)
      .filter((c) => c.words.length > 0 && !config.selectedCategoryIds.includes(c.id))
      .map((c) => c.id);

    setCustomCategories(nextCustom);
    saveCustomCategories(nextCustom);

    const validAllIds = new Set([...nextCustom, ...BUILTIN_CATEGORIES].map((c) => c.id));
    const cleanedSelected = config.selectedCategoryIds.filter((id) => validAllIds.has(id));
    const mergedSelected = Array.from(new Set([...cleanedSelected, ...newlyAddedNonEmptyIds]));

    const nextConfig = {
      ...config,
      selectedCategoryIds: mergedSelected,
    };
    setConfig(nextConfig);
    saveConfig(nextConfig);
  };

  const startNewRound = useCallback(
    (sourceConfig: GameConfig = config, modeOverride: GameMode = gameMode) => {
      const nextRoundNumber =
        modeOverride === 'continuous'
          ? tournament.roundsCompleted + 1
          : sessionStats.roundsPlayed + 1;

      const result = createRound(
        allCategories,
        sourceConfig,
        nextRoundNumber,
        recentWordIds,
        lastWordId
      );
      if (!result) return;

      setActiveRound(result.round);
      setRecentWordIds(result.updatedRecentWordIds);
      setLastWordId(result.round.secretWord.id);
      const nextPhase: GamePhase = modeOverride === 'continuous' ? 'round-intro' : 'reveal';
      setResumePhase(nextPhase);
      setPhase(nextPhase);
    },
    [
      allCategories,
      config,
      gameMode,
      lastWordId,
      recentWordIds,
      sessionStats.roundsPlayed,
      tournament.roundsCompleted,
    ]
  );

  const navigatePhase = (nextPhase: GamePhase) => {
    if (
      nextPhase === 'round-intro' ||
      nextPhase === 'reveal' ||
      nextPhase === 'discussion' ||
      nextPhase === 'voting' ||
      nextPhase === 'individual-voting' ||
      nextPhase === 'voting-results' ||
      nextPhase === 'results'
    ) {
      setResumePhase(nextPhase);
    }
    setPhase(nextPhase);
  };

  const handleSelectNavTab = (tab: NavTab) => {
    if (tab === 'home') {
      setPhase('home');
      return;
    }
    if (tab === 'leaderboard') {
      setPhase('leaderboard');
      return;
    }
    if (tab === 'settings') {
      setPhase('settings');
      return;
    }
    // 'play' tab
    if (activeRound && resumePhase) {
      setPhase(resumePhase);
    } else {
      setPhase('setup');
    }
  };

  // Group voting submission (Quick Game & Continuous Play Option A)
  const handleSubmitGroupVotes = (votedPlayerIds: string[]) => {
    setActiveRound((prev) => {
      if (!prev) return null;
      const imposterIds = new Set(
        prev.assignments.filter((a) => a.isImposter).map((a) => a.playerId)
      );
      const caughtImposterIds = votedPlayerIds.filter((id) => imposterIds.has(id));
      return {
        ...prev,
        votedPlayerIds,
        caughtImposterIds,
      };
    });
    navigatePhase('results');
  };

  // Individual voting submission (Continuous Play Option B)
  const handleCompleteIndividualVoting = (votes: Record<string, string>) => {
    setActiveRound((prev) => (prev ? { ...prev, individualVotes: votes } : null));
    navigatePhase('voting-results');
  };

  // Confirm accused player(s) after Individual Voting tally / tie resolution
  const handleConfirmIndividualAccused = (
    accusedPlayerIds: string[],
    tiedIds?: string[],
    tieBroken?: boolean
  ) => {
    setActiveRound((prev) => {
      if (!prev) return null;
      const imposterIds = new Set(
        prev.assignments.filter((a) => a.isImposter).map((a) => a.playerId)
      );
      const caughtImposterIds = accusedPlayerIds.filter((id) => imposterIds.has(id));
      return {
        ...prev,
        votedPlayerIds: accusedPlayerIds,
        caughtImposterIds,
        tiedSuspectIds: tiedIds,
        tieBroken,
      };
    });
    navigatePhase('results');
  };

  const handleResolveRound = useCallback(
    (
      winner: 'citizens' | 'imposters',
      guessAttempt: string | null,
      guessCorrect: boolean | null
    ) => {
      setActiveRound((prev) => {
        if (!prev) return null;
        const previousWinner = prev.winner;

        const updatedRound: ActiveRound = {
          ...prev,
          winner,
          imposterGuessAttempt: guessAttempt,
          imposterGuessCorrect: guessCorrect,
        };

        if (previousWinner === null) {
          setLastCategoryName(prev.category.name);
          setLastWinner(winner);
          setSessionStats((stats) => ({
            roundsPlayed: stats.roundsPlayed + 1,
            citizenWins: stats.citizenWins + (winner === 'citizens' ? 1 : 0),
            imposterWins: stats.imposterWins + (winner === 'imposters' ? 1 : 0),
          }));

          // Continuous Play scoring — guarded by scoredRounds so it never awards duplicate points
          if (gameMode === 'continuous') {
            setTournament((t) => {
              if (t.scoredRounds.includes(prev.roundNumber)) {
                return t;
              }
              const roundEvents = calculateContinuousRoundScores(updatedRound, t.votingMode);
              const nextScores = { ...t.scores };
              for (const p of config.players) {
                if (nextScores[p.id] === undefined) nextScores[p.id] = 0;
              }
              for (const ev of roundEvents) {
                nextScores[ev.playerId] = (nextScores[ev.playerId] ?? 0) + ev.points;
              }
              return {
                ...t,
                scores: nextScores,
                scoredRounds: [...t.scoredRounds, prev.roundNumber],
                latestRoundScores: roundEvents,
                roundsCompleted: Math.max(t.roundsCompleted, prev.roundNumber),
              };
            });
          }
        } else if (previousWinner !== winner && gameMode === 'quick') {
          setLastWinner(winner);
          setSessionStats((stats) => ({
            ...stats,
            citizenWins: Math.max(0, stats.citizenWins + (winner === 'citizens' ? 1 : -1)),
            imposterWins: Math.max(0, stats.imposterWins + (winner === 'imposters' ? 1 : -1)),
          }));
        }

        return updatedRound;
      });
    },
    [config.players, gameMode]
  );

  const handleNextContinuousRound = () => {
    const rankSnapshot = extractRankMap(leaderboardEntries);
    setTournament((prev) => ({
      ...prev,
      previousRanks: rankSnapshot,
      latestRoundScores: [],
    }));
    startNewRound(config, 'continuous');
  };

  const handleOpenCategoriesBetweenRounds = () => {
    const rankSnapshot = extractRankMap(leaderboardEntries);
    setTournament((prev) => ({
      ...prev,
      previousRanks: rankSnapshot,
      latestRoundScores: [],
    }));
    setActiveRound(null);
    setResumePhase(null);
    setPhase('category-select');
  };

  const handleStartContinuousTournamentSetup = () => {
    setGameMode('continuous');
    setActiveRound(null);
    setResumePhase(null);
    setTournament(createInitialTournament(tournament.votingMode));
    setPhase('setup');
  };

  const handleStartNewTournamentKeepingPlayers = () => {
    const initialScores: Record<string, number> = {};
    for (const p of config.players) {
      initialScores[p.id] = 0;
    }
    setActiveRound(null);
    setResumePhase(null);
    setTournament({
      votingMode: tournament.votingMode,
      scores: initialScores,
      previousRanks: {},
      scoredRounds: [],
      latestRoundScores: [],
      roundsCompleted: 0,
    });
    setPhase('voting-mode');
  };

  const handleAbortRoundRequest = () => {
    if (phase === 'results') {
      setActiveRound(null);
      setResumePhase(null);
      setPhase(gameMode === 'continuous' ? 'home' : 'setup');
      return;
    }
    setAbortConfirmOpen(true);
  };

  const confirmAbortRound = () => {
    soundEngine.play('hide');
    setAbortConfirmOpen(false);
    setActiveRound(null);
    setResumePhase(null);
    setPhase(gameMode === 'continuous' ? 'home' : 'setup');
  };

  const handleResetSession = () => {
    setSessionStats({ roundsPlayed: 0, citizenWins: 0, imposterWins: 0 });
    setRecentWordIds([]);
    setLastWordId(null);
    setLastCategoryName(null);
    setLastWinner(null);
  };

  const handleResetAllData = () => {
    clearAllSavedData();
    setSettings(DEFAULT_SETTINGS);
    soundEngine.setMuted(!DEFAULT_SETTINGS.soundEnabled);
    setCustomCategories([]);
    setConfig(DEFAULT_CONFIG);
    setActiveRound(null);
    setResumePhase(null);
    setTournament(createInitialTournament('group'));
    setGameMode('quick');
    handleResetSession();
    setSettingsOpen(false);
    setPhase('home');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col bg-apple-ambient text-[#F5F5F7] lg:pl-64 min-w-0">
        <AppNavigation
          phase={phase}
          gameMode={gameMode}
          soundEnabled={settings.soundEnabled}
          roundNumber={activeRound?.roundNumber}
          roundsCompleted={tournament.roundsCompleted}
          hasActiveRound={Boolean(activeRound)}
          onSelectTab={handleSelectNavTab}
          onOpenRules={() => setPhase('rules')}
          onOpenCustomWords={() => setPhase('custom-words')}
          onToggleSound={handleToggleSound}
          onOpenSettingsModal={() => setSettingsOpen(true)}
          onBackHome={() => {
            setPhase('home');
          }}
          onAbortRound={handleAbortRoundRequest}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <AnimatePresence mode="wait">
            {phase === 'home' && (
              <motion.div
                key="phase-home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <HomeScreen
                  onPlayNow={() => {
                    setGameMode('quick');
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('setup');
                  }}
                  onContinuousPlay={handleStartContinuousTournamentSetup}
                  onHowToPlay={() => setPhase('rules')}
                  onCustomWords={() => setPhase('custom-words')}
                  onOpenLeaderboard={() => setPhase('leaderboard')}
                  onOpenSettings={() => setPhase('settings')}
                  totalCategories={allCategories.length}
                  totalWords={totalWords}
                  sessionStats={sessionStats}
                  onResetSession={handleResetSession}
                  leaderboardEntries={leaderboardEntries}
                  roundsCompleted={tournament.roundsCompleted}
                  lastCategoryName={lastCategoryName}
                  lastWinner={lastWinner}
                />
              </motion.div>
            )}

            {phase === 'leaderboard' && (
              <motion.div
                key="phase-leaderboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <LeaderboardView
                  entries={leaderboardEntries}
                  roundsCompleted={tournament.roundsCompleted}
                  sessionStats={sessionStats}
                  hasActiveRound={Boolean(activeRound && resumePhase)}
                  onStartContinuous={handleStartContinuousTournamentSetup}
                  onResumeRound={() => {
                    if (resumePhase) setPhase(resumePhase);
                  }}
                />
              </motion.div>
            )}

            {phase === 'settings' && (
              <motion.div
                key="phase-settings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <SettingsView
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onResetAllData={handleResetAllData}
                />
              </motion.div>
            )}

            {phase === 'rules' && (
              <motion.div
                key="phase-rules"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <RulesScreen
                  onStartSetup={() => {
                    setGameMode('quick');
                    setPhase('setup');
                  }}
                  onBack={() => setPhase('home')}
                />
              </motion.div>
            )}

            {phase === 'custom-words' && (
              <motion.div
                key="phase-custom-words"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <CustomWordsScreen
                  customCategories={customCategories}
                  onSaveCustomCategories={handleSaveCustomCategories}
                  onGoToSetup={() => setPhase('setup')}
                />
              </motion.div>
            )}

            {phase === 'setup' && (
              <motion.div
                key={`phase-setup-${gameMode}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <SetupScreen
                  config={config}
                  allCategories={allCategories}
                  gameMode={gameMode}
                  onChangeConfig={handleChangeConfig}
                  onStartGame={() => {
                    if (gameMode === 'continuous') {
                      const initScores: Record<string, number> = {};
                      for (const p of config.players) {
                        initScores[p.id] = 0;
                      }
                      setTournament((prev) => ({
                        ...createInitialTournament(prev.votingMode),
                        scores: initScores,
                      }));
                      setPhase('voting-mode');
                    } else {
                      startNewRound(config, 'quick');
                    }
                  }}
                  onOpenCustomWords={() => setPhase('custom-words')}
                />
              </motion.div>
            )}

            {phase === 'voting-mode' && (
              <motion.div
                key="phase-voting-mode"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <VotingModeScreen
                  selectedMode={tournament.votingMode}
                  onSelectMode={(mode) =>
                    setTournament((prev) => ({ ...prev, votingMode: mode }))
                  }
                  onContinue={() => setPhase('category-select')}
                  onBack={() => setPhase('setup')}
                />
              </motion.div>
            )}

            {phase === 'category-select' && (
              <motion.div
                key="phase-category-select"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <CategorySelectionScreen
                  allCategories={allCategories}
                  selectedCategoryIds={config.selectedCategoryIds}
                  randomCategoryMode={config.randomCategoryMode}
                  difficulty={config.difficulty}
                  roundNumber={tournament.roundsCompleted + 1}
                  onUpdateSelection={(selectedCategoryIds, randomCategoryMode) =>
                    handleChangeConfig({
                      ...config,
                      selectedCategoryIds,
                      randomCategoryMode,
                    })
                  }
                  onStartRound={() => startNewRound(config, 'continuous')}
                  onOpenCustomWords={() => setPhase('custom-words')}
                  onBack={() =>
                    setPhase(tournament.roundsCompleted > 0 ? 'results' : 'voting-mode')
                  }
                />
              </motion.div>
            )}

            {phase === 'round-intro' && activeRound && (
              <motion.div
                key={`phase-round-intro-${activeRound.roundNumber}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <RoundIntroScreen
                  roundNumber={activeRound.roundNumber}
                  category={activeRound.category}
                  playerCount={activeRound.assignments.length}
                  imposterCount={activeRound.assignments.filter((a) => a.isImposter).length}
                  votingMode={tournament.votingMode}
                  difficulty={config.difficulty}
                  onBeginReveal={() => navigatePhase('reveal')}
                />
              </motion.div>
            )}

            {phase === 'reveal' && activeRound && (
              <motion.div
                key={`phase-reveal-${activeRound.roundNumber}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1 flex flex-col"
              >
                <RevealScreen
                  assignments={activeRound.assignments}
                  categoryName={activeRound.category.name}
                  secretWord={activeRound.secretWord.word}
                  revealMode={settings.revealMode}
                  impostersKnowEachOther={activeRound.impostersKnowEachOther}
                  onComplete={() => navigatePhase('discussion')}
                />
              </motion.div>
            )}

            {phase === 'discussion' && activeRound && (
              <motion.div
                key={`phase-discussion-${activeRound.roundNumber}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <DiscussionScreen
                  categoryName={activeRound.category.name}
                  categoryIcon={activeRound.category.icon}
                  playerCount={activeRound.assignments.length}
                  imposterCount={activeRound.assignments.filter((a) => a.isImposter).length}
                  difficulty={config.difficulty}
                  initialTimer={config.timerDuration}
                  startingPlayerName={activeRound.startingPlayerName}
                  playerNames={activeRound.assignments.map((a) => a.playerName)}
                  onStartVoting={() => {
                    if (gameMode === 'continuous' && tournament.votingMode === 'individual') {
                      navigatePhase('individual-voting');
                    } else {
                      navigatePhase('voting');
                    }
                  }}
                />
              </motion.div>
            )}

            {phase === 'voting' && activeRound && (
              <motion.div
                key={`phase-voting-${activeRound.roundNumber}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <VotingScreen
                  assignments={activeRound.assignments}
                  imposterCount={activeRound.assignments.filter((a) => a.isImposter).length}
                  categoryName={activeRound.category.name}
                  singleSuspectOnly={gameMode === 'continuous'}
                  onSubmitVotes={handleSubmitGroupVotes}
                  onBackToDiscussion={() => navigatePhase('discussion')}
                />
              </motion.div>
            )}

            {phase === 'individual-voting' && activeRound && (
              <motion.div
                key={`phase-ind-voting-${activeRound.roundNumber}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1 flex flex-col"
              >
                <IndividualVotingScreen
                  assignments={activeRound.assignments}
                  categoryName={activeRound.category.name}
                  onCompleteVoting={handleCompleteIndividualVoting}
                  onBackToDiscussion={() => navigatePhase('discussion')}
                />
              </motion.div>
            )}

            {phase === 'voting-results' && activeRound && (
              <motion.div
                key={`phase-voting-results-${activeRound.roundNumber}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <VotingResultsScreen
                  round={activeRound}
                  onConfirmAccused={handleConfirmIndividualAccused}
                />
              </motion.div>
            )}

            {phase === 'results' && activeRound && (
              <motion.div
                key={`phase-results-${activeRound.roundNumber}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col"
              >
                <ResultsScreen
                  round={activeRound}
                  allowImposterGuess={settings.allowImposterGuess}
                  gameMode={gameMode}
                  leaderboardEntries={leaderboardEntries}
                  onResolveRound={handleResolveRound}
                  onPlayAgain={() =>
                    gameMode === 'continuous'
                      ? handleNextContinuousRound()
                      : startNewRound(config, 'quick')
                  }
                  onChangeSetup={() => {
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('setup');
                  }}
                  onChangeCategories={
                    gameMode === 'continuous' ? handleOpenCategoriesBetweenRounds : undefined
                  }
                  onEndTournament={() => {
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('tournament-end');
                  }}
                  onGoHome={() => {
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('home');
                  }}
                />
              </motion.div>
            )}

            {phase === 'tournament-end' && (
              <motion.div
                key="phase-tournament-end"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col"
              >
                <TournamentEndScreen
                  entries={leaderboardEntries}
                  roundsCompleted={tournament.roundsCompleted}
                  onStartNewTournament={handleStartNewTournamentKeepingPlayers}
                  onGoHome={() => {
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('home');
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Settings Sheet Modal (for quick in-round adjustments) */}
        <SettingsModal
          open={settingsOpen}
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={handleUpdateSettings}
          onResetAllData={handleResetAllData}
        />

        {/* Active Round Exit Confirmation Modal */}
        <AnimatePresence>
          {abortConfirmOpen && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAbortConfirmOpen(false)}
            >
              <motion.div
                className="w-full max-w-sm rounded-[28px] apple-glass-nav p-6 text-center space-y-4 max-h-[88dvh] overflow-y-auto overscroll-contain"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FF453A]/15 text-[#FF6961] flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 stroke-[1.75]" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#F5F5F7]">
                    {gameMode === 'continuous' ? 'Exit Continuous Play?' : 'End Current Round?'}
                  </h2>
                  <p className="text-xs text-[#989AA3] leading-relaxed">
                    {gameMode === 'continuous' && tournament.roundsCompleted > 0
                      ? 'You can end the tournament to crown a winner from completed rounds, or exit to Home.'
                      : 'Leaving now will discard the current secret word and roles without revealing them.'}
                  </p>
                </div>
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tap');
                        setAbortConfirmOpen(false);
                      }}
                      className="min-h-[44px] py-2.5 rounded-xl btn-apple-secondary text-xs font-semibold cursor-pointer"
                    >
                      Stay in Round
                    </button>
                    <button
                      id="confirm-abort-round-btn"
                      type="button"
                      onClick={confirmAbortRound}
                      className="min-h-[44px] py-2.5 rounded-xl bg-[#FF453A] hover:bg-[#FF5B52] text-xs font-semibold text-white cursor-pointer"
                    >
                      {gameMode === 'continuous' ? 'Exit to Home' : 'End & Setup'}
                    </button>
                  </div>

                  {gameMode === 'continuous' && tournament.roundsCompleted > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('victory');
                        setAbortConfirmOpen(false);
                        setActiveRound(null);
                        setResumePhase(null);
                        setPhase('tournament-end');
                      }}
                      className="w-full min-h-[44px] py-2.5 rounded-xl btn-gold-primary text-xs font-semibold cursor-pointer"
                    >
                      End Tournament &amp; Crown Winner
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
