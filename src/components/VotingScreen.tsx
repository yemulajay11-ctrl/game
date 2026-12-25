import { useState } from 'react';
import { Eye, ShieldAlert } from 'lucide-react';
import type { ImposterClueType, RoundAssignment } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { PlayerCard } from './ui/PlayerCard';

interface VotingScreenProps {
  assignments: RoundAssignment[];
  imposterCount: number;
  categoryName: string;
  singleSuspectOnly?: boolean;
  imposterClueType?: ImposterClueType;
  onSubmitVotes: (votedPlayerIds: string[]) => void;
  onBackToDiscussion: () => void;
}

export function VotingScreen({
  assignments,
  imposterCount,
  categoryName,
  singleSuspectOnly = false,
  imposterClueType = 'category',
  onSubmitVotes,
  onBackToDiscussion,
}: VotingScreenProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const requiredSelections = singleSuspectOnly ? 1 : imposterCount;

  const handleTogglePlayer = (playerId: string) => {
    triggerHaptic('light');
    soundEngine.play('tap');
    if (requiredSelections === 1) {
      setSelectedIds((prev) => (prev[0] === playerId ? [] : [playerId]));
      return;
    }

    setSelectedIds((prev) => {
      if (prev.includes(playerId)) {
        return prev.filter((id) => id !== playerId);
      }
      if (prev.length >= requiredSelections) {
        return [...prev.slice(1), playerId];
      }
      return [...prev, playerId];
    });
  };

  const canReveal = selectedIds.length === requiredSelections;

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <div className="space-y-1.5 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-[#FF453A]/15 text-[#FF6961] text-xs font-medium">
          <ShieldAlert className="w-3.5 h-3.5 stroke-[1.75]" />
          {imposterClueType === 'category'
            ? `Group Accusation · ${categoryName}`
            : 'Group Accusation'}
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
          Who is the Imposter?
        </h1>
        <p className="text-xs sm:text-sm text-[#989AA3] tabular-nums">
          {requiredSelections === 1
            ? 'Agree as a group and select exactly one player you are accusing.'
            : `Select ${requiredSelections} suspects (${selectedIds.length} of ${requiredSelections} chosen).`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
        {assignments.map((player) => {
          const isSelected = selectedIds.includes(player.playerId);
          return (
            <PlayerCard
              key={player.playerId}
              id={`vote-player-${player.playerId}`}
              name={player.playerName}
              subtitle={isSelected ? 'Selected as suspect' : 'Tap to accuse'}
              selected={isSelected}
              tone="danger"
              onClick={() => handleTogglePlayer(player.playerId)}
            />
          );
        })}
      </div>

      <div className="space-y-2">
        <Button
          id="voting-reveal-verdict-btn"
          type="button"
          variant="primary"
          fullWidth
          haptic="medium"
          disabled={!canReveal}
          onClick={() => {
            soundEngine.play('tap');
            onSubmitVotes(selectedIds);
          }}
        >
          <Eye className="w-4 h-4 stroke-[1.75]" />
          <span>Reveal Imposter</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="md"
          fullWidth
          onClick={() => {
            soundEngine.play('tap');
            onBackToDiscussion();
          }}
        >
          Back to Discussion
        </Button>
      </div>
    </div>
  );
}
