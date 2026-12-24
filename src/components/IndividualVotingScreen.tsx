import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Lock, ShieldCheck, Smartphone, UserX, Vote } from 'lucide-react';
import type { RoundAssignment } from '../types/game';
import { soundEngine } from '../utils/sound';

interface IndividualVotingScreenProps {
  assignments: RoundAssignment[];
  categoryName: string;
  onCompleteVoting: (votes: Record<string, string>) => void;
  onBackToDiscussion: () => void;
}

type VoteStage = 'handoff' | 'ballot' | 'clearing';

export function IndividualVotingScreen({
  assignments,
  categoryName,
  onCompleteVoting,
  onBackToDiscussion,
}: IndividualVotingScreenProps) {
  const [voterIndex, setVoterIndex] = useState(0);
  const [stage, setStage] = useState<VoteStage>('handoff');
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [votes, setVotes] = useState<Record<string, string>>({});

  const currentVoter = assignments[voterIndex];

  if (!currentVoter) return null;

  const handleReady = () => {
    soundEngine.play('tap');
    setSelectedSuspectId(null);
    setStage('ballot');
  };

  const handleLockVote = () => {
    if (!selectedSuspectId || selectedSuspectId === currentVoter.playerId) return;

    soundEngine.play('hide');
    const updatedVotes = {
      ...votes,
      [currentVoter.playerId]: selectedSuspectId,
    };
    setVotes(updatedVotes);
    setSelectedSuspectId(null);
    setStage('clearing');

    window.setTimeout(() => {
      if (voterIndex + 1 < assignments.length) {
        setVoterIndex((prev) => prev + 1);
        setStage('handoff');
      } else {
        onCompleteVoting(updatedVotes);
      }
    }, 220);
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-lg mx-auto w-full space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#989AA3]">
          <span className="font-medium text-[#D8C08E]">Private Individual Voting</span>
          <span className="font-medium tabular-nums">
            Voter {voterIndex + 1} of {assignments.length}
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#D8C08E] transition-all duration-300"
            style={{
              width: `${((voterIndex + (stage === 'ballot' ? 0.5 : 0.15)) / assignments.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="my-auto py-2">
        <AnimatePresence mode="wait">
          {stage === 'handoff' && (
            <motion.div
              key={`vote-handoff-${currentVoter.playerId}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="surface-card rounded-[30px] p-7 sm:p-8 text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D8C08E]/12 border border-[#D8C08E]/25 text-[#D8C08E] flex items-center justify-center">
                <Smartphone className="w-8 h-8 stroke-[1.65]" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#989AA3]">
                  Pass the phone to vote
                </p>
                <h1 className="font-display-title text-3xl sm:text-4xl font-bold text-[#F5F5F7] break-words">
                  {currentVoter.playerName}
                </h1>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.07] text-xs text-[#989AA3] flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D8C08E] shrink-0" />
                <span>Your vote stays hidden until everyone has voted.</span>
              </div>

              <button
                id="individual-vote-ready-btn"
                type="button"
                onClick={handleReady}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-base font-semibold cursor-pointer"
              >
                I&apos;m Ready to Vote
              </button>

              {voterIndex === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    onBackToDiscussion();
                  }}
                  className="min-h-[44px] px-4 text-xs text-[#989AA3] hover:text-[#F5F5F7] cursor-pointer"
                >
                  Back to Discussion
                </button>
              )}
            </motion.div>
          )}

          {stage === 'ballot' && (
            <motion.div
              key={`vote-ballot-${currentVoter.playerId}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="surface-card-gold rounded-[28px] p-5 sm:p-6 space-y-5"
            >
              <div className="text-center space-y-1">
                <span className="text-xs font-medium text-[#D8C08E]">
                  {currentVoter.playerName}&apos;s Ballot · {categoryName}
                </span>
                <h2 className="text-xl font-bold text-[#F5F5F7]">Who do you suspect?</h2>
                <p className="text-xs text-[#989AA3]">
                  Choose 1 player. You cannot vote for yourself.
                </p>
              </div>

              <div className="space-y-2.5 max-h-[48dvh] overflow-y-auto pr-1">
                {assignments.map((candidate) => {
                  const isSelf = candidate.playerId === currentVoter.playerId;
                  const isSelected = selectedSuspectId === candidate.playerId;
                  return (
                    <button
                      key={candidate.playerId}
                      id={`individual-vote-candidate-${candidate.playerId}`}
                      type="button"
                      disabled={isSelf}
                      onClick={() => {
                        soundEngine.play('tap');
                        setSelectedSuspectId(candidate.playerId);
                      }}
                      className={`w-full min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                        isSelf
                          ? 'opacity-40 cursor-not-allowed bg-white/[0.02] border-white/[0.05]'
                          : isSelected
                          ? 'surface-card-imposter border-[#FF6961]/70 cursor-pointer'
                          : 'bg-black/25 border-white/[0.08] hover:border-white/20 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-xs font-semibold ${
                            isSelected
                              ? 'bg-[#FF453A] text-white'
                              : 'bg-white/[0.06] text-[#D8C08E]'
                          }`}
                        >
                          {candidate.playerName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#F5F5F7] truncate">
                            {candidate.playerName}
                          </div>
                          <div className="text-[11px] text-[#989AA3]">
                            {isSelf ? 'You (cannot vote for yourself)' : 'Tap to vote'}
                          </div>
                        </div>
                      </div>

                      {isSelf ? (
                        <UserX className="w-4 h-4 text-[#989AA3] shrink-0" />
                      ) : (
                        <div
                          className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border ${
                            isSelected
                              ? 'bg-[#FF453A] border-[#FF6961] text-white'
                              : 'border-white/20'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[2.75]" />}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                id="individual-vote-confirm-btn"
                type="button"
                disabled={!selectedSuspectId}
                onClick={handleLockVote}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <Vote className="w-4 h-4" />
                <span>
                  {voterIndex + 1 < assignments.length
                    ? 'Lock Vote & Pass Phone'
                    : 'Lock Final Vote & Reveal Tally'}
                </span>
              </button>
            </motion.div>
          )}

          {stage === 'clearing' && (
            <motion.div
              key="vote-clearing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="surface-card rounded-[30px] p-10 text-center space-y-3"
            >
              <Lock className="w-8 h-8 text-[#D8C08E] mx-auto stroke-[1.75]" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#989AA3]">
                Vote Sealed
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-center text-xs text-[#989AA3]">
        Votes are tallied privately and revealed together at the end.
      </p>
    </div>
  );
}
