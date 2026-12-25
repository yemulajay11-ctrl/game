import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, ShieldCheck, Smartphone, Vote } from 'lucide-react';
import type { ImposterClueType, RoundAssignment } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';
import { PlayerCard } from './ui/PlayerCard';

interface IndividualVotingScreenProps {
  assignments: RoundAssignment[];
  categoryName: string;
  imposterClueType?: ImposterClueType;
  onCompleteVoting: (votes: Record<string, string>) => void;
  onBackToDiscussion: () => void;
  onNotify?: (msg: string) => void;
}

type VoteStage = 'handoff' | 'ballot' | 'clearing';

export function IndividualVotingScreen({
  assignments,
  categoryName,
  imposterClueType = 'category',
  onCompleteVoting,
  onBackToDiscussion,
  onNotify,
}: IndividualVotingScreenProps) {
  const [voterIndex, setVoterIndex] = useState(0);
  const [stage, setStage] = useState<VoteStage>('handoff');
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const currentVoter = assignments[voterIndex];

  if (!currentVoter) return null;

  const handleReady = () => {
    soundEngine.play('tap');
    setSelectedSuspectId(null);
    setStage('ballot');
  };

  const handleLockVote = () => {
    if (!selectedSuspectId || selectedSuspectId === currentVoter.playerId || stage === 'clearing') {
      return;
    }

    triggerHaptic('medium');
    soundEngine.play('hide');
    const updatedVotes = {
      ...votes,
      [currentVoter.playerId]: selectedSuspectId,
    };
    setVotes(updatedVotes);
    setSelectedSuspectId(null);
    setStage('clearing');
    onNotify?.(`${currentVoter.playerName}'s vote sealed`);

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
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
          <span className="font-medium text-[#B8AFDF]">Private Individual Voting</span>
          <span className="font-medium tabular-nums">
            Voter {voterIndex + 1} of {assignments.length}
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#B8AFDF] transition-all duration-300"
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
            >
              <GlassCard variant="elevated" padding="lg" className="text-center space-y-6">
                <div className="w-16 h-16 mx-auto rounded-[18px] bg-[#B8AFDF]/14 border border-[#B8AFDF]/30 text-[#B8AFDF] flex items-center justify-center">
                  <Smartphone className="w-8 h-8 stroke-[1.6]" />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#989AA3]">Pass the phone to vote</p>
                  <div className="flex items-center justify-center gap-3">
                    <PlayerAvatar name={currentVoter.playerName} size="md" tone="lavender" />
                    <h1 className="font-display-title text-3xl sm:text-4xl font-bold text-[#F5F5F7] break-words">
                      {currentVoter.playerName}
                    </h1>
                  </div>
                </div>

                <div className="px-4 py-3 rounded-[14px] bg-white/[0.04] border border-white/[0.07] text-xs text-[#989AA3] flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#B8AFDF] shrink-0 stroke-[1.75]" />
                  <span>Your vote stays hidden until everyone has voted.</span>
                </div>

                <Button
                  id="individual-vote-ready-btn"
                  type="button"
                  variant="lavender"
                  fullWidth
                  onClick={handleReady}
                >
                  I&apos;m Ready to Vote
                </Button>

                {voterIndex === 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      soundEngine.play('tap');
                      onBackToDiscussion();
                    }}
                  >
                    Back to Discussion
                  </Button>
                )}
              </GlassCard>
            </motion.div>
          )}

          {stage === 'ballot' && (
            <motion.div
              key={`vote-ballot-${currentVoter.playerId}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
            >
              <GlassCard variant="lavender" padding="md" className="space-y-5">
                <div className="text-center space-y-1">
                  <span className="text-xs font-medium text-[#B8AFDF]">
                    {imposterClueType === 'category'
                      ? `${currentVoter.playerName}'s Ballot · ${categoryName}`
                      : `${currentVoter.playerName}'s Ballot`}
                  </span>
                  <h2 className="text-xl font-bold text-[#F5F5F7]">Who do you suspect?</h2>
                  <p className="text-xs text-[#989AA3]">
                    Choose 1 player. You cannot vote for yourself.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {assignments.map((candidate) => {
                    const isSelf = candidate.playerId === currentVoter.playerId;
                    const isSelected = selectedSuspectId === candidate.playerId;
                    return (
                      <PlayerCard
                        key={candidate.playerId}
                        id={`individual-vote-candidate-${candidate.playerId}`}
                        name={candidate.playerName}
                        subtitle={isSelf ? 'You (cannot vote for yourself)' : 'Tap to vote'}
                        selected={isSelected}
                        disabled={isSelf}
                        tone="danger"
                        onClick={() => {
                          triggerHaptic('light');
                          soundEngine.play('tap');
                          setSelectedSuspectId(candidate.playerId);
                        }}
                      />
                    );
                  })}
                </div>

                <Button
                  id="individual-vote-confirm-btn"
                  type="button"
                  variant="primary"
                  fullWidth
                  haptic="medium"
                  disabled={!selectedSuspectId}
                  onClick={handleLockVote}
                >
                  <Vote className="w-4 h-4 stroke-[1.75]" />
                  <span>
                    {voterIndex + 1 < assignments.length
                      ? 'Lock Vote & Pass Phone'
                      : 'Lock Final Vote & Reveal Tally'}
                  </span>
                </Button>
              </GlassCard>
            </motion.div>
          )}

          {stage === 'clearing' && (
            <motion.div
              key="vote-clearing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard padding="lg" className="text-center space-y-3 py-12">
                <Lock className="w-8 h-8 text-[#B8AFDF] mx-auto stroke-[1.75]" />
                <p className="text-xs font-semibold tracking-wider text-[#989AA3]">Vote Sealed</p>
              </GlassCard>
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
