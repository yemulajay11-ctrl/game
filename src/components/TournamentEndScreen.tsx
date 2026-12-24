import { Crown, Home, RotateCcw, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types/game';
import { soundEngine } from '../utils/sound';
import { LeaderboardPanel } from './LeaderboardPanel';

interface TournamentEndScreenProps {
  entries: LeaderboardEntry[];
  roundsCompleted: number;
  onStartNewTournament: () => void;
  onGoHome: () => void;
}

export function TournamentEndScreen({
  entries,
  roundsCompleted,
  onStartNewTournament,
  onGoHome,
}: TournamentEndScreenProps) {
  const topScore = entries[0]?.totalPoints ?? 0;
  const champions = entries.filter((e) => e.totalPoints === topScore);
  const isTieWinner = champions.length > 1;

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <div className="surface-card-gold rounded-[28px] p-6 sm:p-8 text-center space-y-3">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D8C08E]/18 border border-[#D8C08E]/35 text-[#D8C08E] flex items-center justify-center">
          <Crown className="w-8 h-8 stroke-[1.75]" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-medium text-[#D8C08E]">
            Tournament Complete · {roundsCompleted}{' '}
            {roundsCompleted === 1 ? 'Round' : 'Rounds'} Played
          </span>

          <h1 className="font-display-title text-2xl sm:text-4xl font-bold text-[#F5F5F7]">
            {isTieWinner
              ? `Co-Champions: ${champions.map((c) => c.playerName).join(' & ')}`
              : `${champions[0]?.playerName ?? 'Champion'} Wins!`}
          </h1>

          <p className="text-xs sm:text-sm text-[#989AA3] flex items-center justify-center gap-1.5">
            <Trophy className="w-4 h-4 text-[#D8C08E]" />
            <span>Winning Score: {topScore} points</span>
          </p>
        </div>
      </div>

      <LeaderboardPanel
        entries={entries}
        roundNumber={roundsCompleted}
        title="Final Tournament Rankings"
      />

      <div className="space-y-2.5 pt-1">
        <button
          id="tournament-new-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onStartNewTournament();
          }}
          className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>New Continuous Tournament</span>
        </button>

        <button
          id="tournament-home-btn"
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onGoHome();
          }}
          className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl btn-apple-secondary text-sm font-semibold text-[#F5F5F7] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4 text-[#989AA3]" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
}
