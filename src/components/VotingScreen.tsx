import { useState } from 'react';
import { Check, Eye, ShieldAlert, UserCheck } from 'lucide-react';
import type { RoundAssignment } from '../types/game';
import { soundEngine } from '../utils/sound';

interface VotingScreenProps {
  assignments: RoundAssignment[];
  imposterCount: number;
  categoryName: string;
  singleSuspectOnly?: boolean;
  onSubmitVotes: (votedPlayerIds: string[]) => void;
  onBackToDiscussion: () => void;
}

export function VotingScreen({
  assignments,
  imposterCount,
  categoryName,
  singleSuspectOnly = false,
  onSubmitVotes,
  onBackToDiscussion,
}: VotingScreenProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const requiredSelections = singleSuspectOnly ? 1 : imposterCount;

  const handleTogglePlayer = (playerId: string) => {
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
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF453A]/15 text-[#FF6961] text-xs font-medium">
          <ShieldAlert className="w-3.5 h-3.5" />
          Group Accusation · {categoryName}
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
          Who is the Imposter?
        </h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          {requiredSelections === 1
            ? 'Agree as a group and select exactly one player you are accusing.'
            : `Select ${requiredSelections} suspects (${selectedIds.length} of ${requiredSelections} chosen).`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
        {assignments.map((player) => {
          const isSelected = selectedIds.includes(player.playerId);
          return (
            <button
              key={player.playerId}
              id={`vote-player-${player.playerId}`}
              type="button"
              onClick={() => handleTogglePlayer(player.playerId)}
              className={`min-h-[68px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                isSelected
                  ? 'surface-card-imposter border-[#FF6961]/70'
                  : 'surface-card hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-sm font-semibold ${
                    isSelected
                      ? 'bg-[#FF453A] text-white'
                      : 'bg-white/[0.06] text-[#D8C08E]'
                  }`}
                >
                  {player.playerName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-base font-semibold text-[#F5F5F7] truncate">
                    {player.playerName}
                  </div>
                  <div className="text-xs text-[#989AA3]">
                    {isSelected ? 'Selected as suspect' : 'Tap to accuse'}
                  </div>
                </div>
              </div>

              <div
                className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
                  isSelected ? 'bg-[#FF453A] border-[#FF6961] text-white' : 'border-white/20'
                }`}
              >
                {isSelected ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5 opacity-25" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-2">
        <button
          id="voting-reveal-verdict-btn"
          type="button"
          disabled={!canReveal}
          onClick={() => {
            soundEngine.play('tap');
            onSubmitVotes(selectedIds);
          }}
          className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>Reveal Imposter</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onBackToDiscussion();
          }}
          className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
        >
          Back to Discussion
        </button>
      </div>
    </div>
  );
}
