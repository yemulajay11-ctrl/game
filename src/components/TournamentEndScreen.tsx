import { Crown, Home, RotateCcw, Trophy } from 'lucide-react';
import type { LeaderboardEntry, RoundHistoryItem } from '../types/game';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface TournamentEndScreenProps {
  entries: LeaderboardEntry[];
  roundsCompleted: number;
  roundHistory: RoundHistoryItem[];
  onStartNewTournament: () => void;
  onGoHome: () => void;
}

export function TournamentEndScreen({
  entries,
  roundsCompleted,
  roundHistory,
  onStartNewTournament,
  onGoHome,
}: TournamentEndScreenProps) {
  const topScore = entries[0]?.totalPoints ?? 0;
  const champions = entries.filter((e) => e.totalPoints === topScore);
  const isTieWinner = champions.length > 1;

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <GlassCard variant="champagne" padding="lg" className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#DEC492]/18 border border-[#DEC492]/35 text-[#DEC492] flex items-center justify-center">
          <Crown className="w-8 h-8 stroke-[1.75]" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#DEC492] tabular-nums">
            Tournament Complete · {roundsCompleted}{' '}
            {roundsCompleted === 1 ? 'Round' : 'Rounds'} Played
          </span>

          <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
            {!isTieWinner && champions[0] && (
              <PlayerAvatar name={champions[0].playerName} size="md" tone="champagne" />
            )}
            <h1 className="font-display-title text-2xl sm:text-4xl font-bold text-[#F5F5F7]">
              {isTieWinner
                ? `Co-Champions: ${champions.map((c) => c.playerName).join(' & ')}`
                : `${champions[0]?.playerName ?? 'Champion'} Wins!`}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-[#989AA3] flex items-center justify-center gap-1.5 tabular-nums">
            <Trophy className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
            <span>Winning Score: {topScore} points</span>
          </p>
        </div>
      </GlassCard>

      <LeaderboardPanel
        entries={entries}
        roundNumber={roundsCompleted}
        roundHistory={roundHistory}
        title="Final Tournament Rankings"
      />

      <div className="space-y-2.5 pt-1">
        <Button
          id="tournament-new-btn"
          type="button"
          variant="primary"
          fullWidth
          haptic="medium"
          onClick={() => {
            soundEngine.play('tap');
            onStartNewTournament();
          }}
        >
          <RotateCcw className="w-4 h-4 stroke-[1.75]" />
          <span>New Continuous Tournament</span>
        </Button>

        <Button
          id="tournament-home-btn"
          type="button"
          variant="secondary"
          fullWidth
          onClick={() => {
            soundEngine.play('tap');
            onGoHome();
          }}
        >
          <Home className="w-4 h-4 text-[#989AA3] stroke-[1.75]" />
          <span>Back to Home</span>
        </Button>
      </div>
    </div>
  );
}
