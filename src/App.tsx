import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { Button } from './components/ui/Button';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { HomeScreen } from './components/HomeScreen';

const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView }))
);
const RulesScreen = lazy(() =>
  import('./components/RulesScreen').then((m) => ({ default: m.RulesScreen }))
);
const CustomWordsScreen = lazy(() =>
  import('./components/CustomWordsScreen').then((m) => ({ default: m.CustomWordsScreen }))
);
const SetupScreen = lazy(() =>
  import('./components/SetupScreen').then((m) => ({ default: m.SetupScreen }))
);
const VotingModeScreen = lazy(() =>
  import('./components/VotingModeScreen').then((m) => ({ default: m.VotingModeScreen }))
);
const CategorySelectionScreen = lazy(() =>
  import('./components/CategorySelectionScreen').then((m) => ({
    default: m.CategorySelectionScreen,
  }))
);
const RoundIntroScreen = lazy(() =>
  import('./components/RoundIntroScreen').then((m) => ({ default: m.RoundIntroScreen }))
);
const RevealScreen = lazy(() =>
  import('./components/RevealScreen').then((m) => ({ default: m.RevealScreen }))
);
const DiscussionScreen = lazy(() =>
  import('./components/DiscussionScreen').then((m) => ({ default: m.DiscussionScreen }))
);
const VotingScreen = lazy(() =>
  import('./components/VotingScreen').then((m) => ({ default: m.VotingScreen }))
);
const IndividualVotingScreen = lazy(() =>
  import('./components/IndividualVotingScreen').then((m) => ({
    default: m.IndividualVotingScreen,
  }))
);
const VotingResultsScreen = lazy(() =>
  import('./components/VotingResultsScreen').then((m) => ({ default: m.VotingResultsScreen }))
);
const ResultsScreen = lazy(() =>
  import('./components/ResultsScreen').then((m) => ({ default: m.ResultsScreen }))
);
const TournamentEndScreen = lazy(() =>
  import('./components/TournamentEndScreen').then((m) => ({ default: m.TournamentEndScreen }))
);

function createInitialTournament(votingMode: VotingMode = 'group'): ContinuousTournamentState {
  return {
    votingMode,
    scores: {},
    previousRanks: {},
    scoredRounds: [],
    latestRoundScores: [],
    roundHistory: [],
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
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sensitive round roles & secret words stay strictly in React memory (never persisted)
  const [activeRound, setActiveRound] = useState<ActiveRound | null>(null);
  const activeRoundRef = useRef<ActiveRound | null>(activeRound);
  const [recentWordIds, setRecentWordIds] = useState<string[]>([]);
  const [recentClues, setRecentClues] = useState<string[]>([]);
  const [lastImposterIds, setLastImposterIds] = useState<string[]>([]);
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
    activeRoundRef.current = activeRound;
  }, [activeRound]);

  useEffect(() => {
    soundEngine.setMuted(!settings.soundEnabled);
    soundEngine.preloadAll();
  }, [settings.soundEnabled]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string, tone: 'neutral' | 'success' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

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
      showToast('Sound effects enabled', 'neutral');
    } else {
      showToast('Sound effects muted', 'neutral');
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
        lastWordId,
        recentClues,
        lastImposterIds
      );
      if (!result) return;

      if (modeOverride === 'continuous' && tournament.roundsCompleted > 0) {
        const rankSnapshot = extractRankMap(leaderboardEntries);
        setTournament((prev) => ({
          ...prev,
          previousRanks: rankSnapshot,
          latestRoundScores: [],
        }));
      }

      activeRoundRef.current = result.round;
      setActiveRound(result.round);
      setRecentWordIds(result.updatedRecentWordIds);
      setRecentClues(result.updatedRecentClues);
      setLastImposterIds(result.selectedImposterIds);
      setLastWordId(result.round.secretWord.id);
      const nextPhase: GamePhase = modeOverride === 'continuous' ? 'round-intro' : 'reveal';
      setResumePhase(nextPhase);
      setPhase(nextPhase);
    },
    [
      allCategories,
      config,
      gameMode,
      lastImposterIds,
      lastWordId,
      leaderboardEntries,
      recentClues,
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
    if (activeRound && resumePhase) {
      setPhase(resumePhase);
    } else {
      setPhase('setup');
    }
  };

  const handleSubmitGroupVotes = (votedPlayerIds: string[]) => {
    setActiveRound((prev) => {
      if (!prev) return null;
      const imposterIds = new Set(
        prev.assignments.filter((a) => a.isImposter).map((a) => a.playerId)
      );
      const caughtImposterIds = votedPlayerIds.filter((id) => imposterIds.has(id));
      const next = {
        ...prev,
        votedPlayerIds,
        caughtImposterIds,
      };
      activeRoundRef.current = next;
      return next;
    });
    navigatePhase('results');
  };

  const handleCompleteIndividualVoting = (votes: Record<string, string>) => {
    setActiveRound((prev) => {
      if (!prev) return null;
      const next = { ...prev, individualVotes: votes };
      activeRoundRef.current = next;
      return next;
    });
    navigatePhase('voting-results');
  };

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
      const next = {
        ...prev,
        votedPlayerIds: accusedPlayerIds,
        caughtImposterIds,
        tiedSuspectIds: tiedIds,
        tieBroken,
      };
      activeRoundRef.current = next;
      return next;
    });
    navigatePhase('results');
  };

  const handleResolveRound = useCallback(
    (
      winner: 'citizens' | 'imposters',
      guessAttempt: string | null,
      guessCorrect: boolean | null
    ) => {
      const current = activeRoundRef.current;
      if (!current) return;

      const previousWinner = current.winner;
      if (
        previousWinner === winner &&
        current.imposterGuessAttempt === guessAttempt &&
        current.imposterGuessCorrect === guessCorrect
      ) {
        return;
      }

      const updatedRound: ActiveRound = {
        ...current,
        winner,
        imposterGuessAttempt: guessAttempt,
        imposterGuessCorrect: guessCorrect,
      };

      activeRoundRef.current = updatedRound;
      setActiveRound(updatedRound);

      if (previousWinner === null) {
        setLastCategoryName(current.category.name);
        setLastWinner(winner);
        setSessionStats((stats) => ({
          roundsPlayed: stats.roundsPlayed + 1,
          citizenWins: stats.citizenWins + (winner === 'citizens' ? 1 : 0),
          imposterWins: stats.imposterWins + (winner === 'imposters' ? 1 : 0),
        }));

        if (gameMode === 'continuous') {
          setTournament((t) => {
            if (t.scoredRounds.includes(current.roundNumber)) {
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
              scoredRounds: [...t.scoredRounds, current.roundNumber],
              latestRoundScores: roundEvents,
              roundHistory: [
                ...t.roundHistory,
                {
                  roundNumber: current.roundNumber,
                  categoryName: current.category.name,
                  winner,
                  events: roundEvents,
                },
              ],
              roundsCompleted: Math.max(t.roundsCompleted, current.roundNumber),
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
    },
    [config.players, gameMode]
  );

  const handleNextContinuousRound = () => {
    startNewRound(config, 'continuous');
  };

  const handleOpenCategoriesBetweenRounds = () => {
    setPhase('category-select');
  };

  const handleStartContinuousTournamentSetup = () => {
    setGameMode('continuous');
    activeRoundRef.current = null;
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
    activeRoundRef.current = null;
    setActiveRound(null);
    setResumePhase(null);
    setTournament({
      votingMode: tournament.votingMode,
      scores: initialScores,
      previousRanks: {},
      scoredRounds: [],
      latestRoundScores: [],
      roundHistory: [],
      roundsCompleted: 0,
    });
    setPhase('voting-mode');
  };

  const handleAbortRoundRequest = () => {
    if (phase === 'results') {
      activeRoundRef.current = null;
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
    activeRoundRef.current = null;
    setActiveRound(null);
    setResumePhase(null);
    setPhase(gameMode === 'continuous' ? 'home' : 'setup');
  };

  const handleResetSession = () => {
    setSessionStats({ roundsPlayed: 0, citizenWins: 0, imposterWins: 0 });
    setRecentWordIds([]);
    setRecentClues([]);
    setLastImposterIds([]);
    setLastWordId(null);
    setLastCategoryName(null);
    setLastWinner(null);
    showToast('Session cleared', 'neutral');
  };

  const handleResetAllData = () => {
    clearAllSavedData();
    setSettings(DEFAULT_SETTINGS);
    soundEngine.setMuted(!DEFAULT_SETTINGS.soundEnabled);
    setCustomCategories([]);
    setConfig(DEFAULT_CONFIG);
    activeRoundRef.current = null;
    setActiveRound(null);
    setResumePhase(null);
    setTournament(createInitialTournament('group'));
    setGameMode('quick');
    setSessionStats({ roundsPlayed: 0, citizenWins: 0, imposterWins: 0 });
    setRecentWordIds([]);
    setRecentClues([]);
    setLastImposterIds([]);
    setLastWordId(null);
    setLastCategoryName(null);
    setLastWinner(null);
    setSettingsOpen(false);
    setPhase('home');
    showToast('All saved data reset', 'neutral');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col bg-gupt-canvas text-[#F5F5F7] lg:pl-64 min-w-0">
        <Toast toast={toast} />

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
            if (phase === 'category-select' && tournament.roundsCompleted > 0 && activeRound) {
              setPhase('results');
              return;
            }
            if (phase === 'voting-mode') {
              setPhase('setup');
              return;
            }
            if (phase === 'category-select') {
              setPhase('voting-mode');
              return;
            }
            setPhase('home');
          }}
          onAbortRound={handleAbortRoundRequest}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <Suspense fallback={<div className="flex-1 flex items-center justify-center p-8 text-xs text-[#989AA3]">Loading...</div>}>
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
                  playerCount={config.players.length}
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
                  roundHistory={tournament.roundHistory}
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
                  onNotify={(msg) => showToast(msg)}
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
                  onNotify={(msg) => showToast(msg)}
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
                    setPhase(tournament.roundsCompleted > 0 && activeRound ? 'results' : 'voting-mode')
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
                  imposterClueType={activeRound.imposterClueType}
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
                  imposterClueType={activeRound.imposterClueType}
                  imposterKnowsClue={activeRound.imposterKnowsClue}
                  imposterClueWord={activeRound.imposterClueWord}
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
                  imposterClueType={activeRound.imposterClueType}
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
                  imposterClueType={activeRound.imposterClueType}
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
                  imposterClueType={activeRound.imposterClueType}
                  onCompleteVoting={handleCompleteIndividualVoting}
                  onBackToDiscussion={() => navigatePhase('discussion')}
                  onNotify={(msg) => showToast(msg, 'neutral')}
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
                  roundHistory={tournament.roundHistory}
                  onResolveRound={handleResolveRound}
                  onPlayAgain={() =>
                    gameMode === 'continuous'
                      ? handleNextContinuousRound()
                      : startNewRound(config, 'quick')
                  }
                  onChangeSetup={() => {
                    activeRoundRef.current = null;
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('setup');
                  }}
                  onChangeCategories={
                    gameMode === 'continuous' ? handleOpenCategoriesBetweenRounds : undefined
                  }
                  onEndTournament={() => {
                    activeRoundRef.current = null;
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('tournament-end');
                  }}
                  onGoHome={() => {
                    activeRoundRef.current = null;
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
                  roundHistory={tournament.roundHistory}
                  onStartNewTournament={handleStartNewTournamentKeepingPlayers}
                  onGoHome={() => {
                    activeRoundRef.current = null;
                    setActiveRound(null);
                    setResumePhase(null);
                    setPhase('home');
                  }}
                />
              </motion.div>
            )}
            </AnimatePresence>
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <SettingsModal
            open={settingsOpen}
            settings={settings}
            onClose={() => setSettingsOpen(false)}
            onUpdateSettings={handleUpdateSettings}
            onResetAllData={handleResetAllData}
          />
        </Suspense>

        <ConfirmDialog
          open={abortConfirmOpen}
          onClose={() => setAbortConfirmOpen(false)}
          onConfirm={confirmAbortRound}
          icon={<AlertTriangle className="w-6 h-6 text-[#FF6961] stroke-[1.75]" />}
          title={gameMode === 'continuous' ? 'Exit Continuous Play?' : 'End Current Round?'}
          description={
            gameMode === 'continuous' && tournament.roundsCompleted > 0
              ? 'You can end the tournament to crown a winner from completed rounds, or exit to Home.'
              : 'Leaving now will discard the current secret word and roles without revealing them.'
          }
          cancelLabel="Stay in Round"
          confirmLabel={gameMode === 'continuous' ? 'Exit to Home' : 'End & Setup'}
          confirmVariant="danger"
          confirmButtonId="confirm-abort-round-btn"
          extraAction={
            gameMode === 'continuous' && tournament.roundsCompleted > 0 ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  soundEngine.play('victory');
                  setAbortConfirmOpen(false);
                  setActiveRound(null);
                  setResumePhase(null);
                  setPhase('tournament-end');
                }}
              >
                End Tournament &amp; Crown Winner
              </Button>
            ) : undefined
          }
        />
      </div>
    </MotionConfig>
  );
}

export default App;
