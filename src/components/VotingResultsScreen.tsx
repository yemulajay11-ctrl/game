import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, EyeOff, Scale, ShieldAlert, Users } from 'lucide-react';
import type { ActiveRound } from '../types/game';
import { tallyIndividualVotes } from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';
import { Button } from './ui/Button';
import { GlassCard } from './ui/GlassCard';
import { PlayerAvatar } from './ui/PlayerAvatar';

interface VotingResultsScreenProps {
  round: ActiveRound;
  onConfirmAccused: (accusedPlayerIds: string[], tiedIds?: string[], tieBroken?: boolean) => void;
}

export function VotingResultsScreen({ round, onConfirmAccused }: VotingResultsScreenProps) {
  const tally = useMemo(
    () => tallyIndividualVotes(round.assignments, round.individualVotes ?? {}),
    [round.assignments, round.individualVotes]
  );

  const [tiePickId, setTiePickId] = useState<string | null>(null);
  const [resolvedTieSelection, setResolvedTieSelection] = useState<string[] | null>(null);
  const [noMajorityChosen, setNoMajorityChosen] = useState(false);

  const sortedCandidates = useMemo(() => {
    return [...round.assignments].sort(
      (a, b) => (tally.counts[b.playerId] ?? 0) - (tally.counts[a.playerId] ?? 0)
    );
  }, [round.assignments, tally.counts]);

  const totalVotes = Object.values(tally.counts).reduce((a, b) => a + b, 0);
  const tiedCandidates = round.assignments.filter((a) =>
    tally.topCandidateIds.includes(a.playerId)
  );

  const finalAccusedIds = noMajorityChosen
    ? []
    : resolvedTieSelection ?? (tally.isTie ? [] : tally.topCandidateIds);

  const needsTieResolution = tally.isTie && resolvedTieSelection === null && !noMajorityChosen;

  const imposterIds = new Set(
    round.assignments.filter((a) => a.isImposter).map((a) => a.playerId)
  );
  const accusedPlayers = round.assignments.filter((a) => finalAccusedIds.includes(a.playerId));
  const caughtAnyImposter = accusedPlayers.some((p) => imposterIds.has(p.playerId));

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-3xl mx-auto w-full space-y-5">
      <div className="text-center space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-white/[0.06] text-[#B8AFDF] text-xs font-medium">
          <Users className="w-3.5 h-3.5 stroke-[1.75]" />
          Round {round.roundNumber} · Vote Tally
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">All Votes Revealed</h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          Secret word remains hidden until the verdict &amp; final guess are complete.
        </p>
      </div>

      <GlassCard className="space-y-3">
        {sortedCandidates.map((candidate) => {
          const voteCount = tally.counts[candidate.playerId] ?? 0;
          const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const voters = tally.votersByTarget[candidate.playerId] ?? [];
          const isTop = tally.topCandidateIds.includes(candidate.playerId) && voteCount > 0;
          const isFinalAccused = finalAccusedIds.includes(candidate.playerId);

          return (
            <div
              key={candidate.playerId}
              className={`p-3.5 rounded-[18px] border space-y-2 ${
                isFinalAccused
                  ? 'gupt-glass-danger border-[#FF6961]/60'
                  : isTop
                  ? 'gupt-glass-champagne border-[#DEC492]/45'
                  : 'bg-[#101114]/55 border-white/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar
                    name={candidate.playerName}
                    size="sm"
                    tone={isFinalAccused ? 'danger' : isTop ? 'champagne' : 'default'}
                  />
                  <span className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                    {candidate.playerName}
                  </span>
                  {isTop && tally.isTie && needsTieResolution && (
                    <span className="px-2 py-0.5 rounded-[7px] bg-[#DEC492]/20 text-[#DEC492] text-[10px] font-semibold">
                      Tied
                    </span>
                  )}
                  {!needsTieResolution && isFinalAccused && (
                    <span
                      className={`px-2 py-0.5 rounded-[7px] text-[10px] font-semibold ${
                        candidate.isImposter
                          ? 'bg-[#FF453A] text-white'
                          : 'bg-white/15 text-[#F5F5F7]'
                      }`}
                    >
                      {candidate.isImposter ? 'Imposter!' : 'Innocent'}
                    </span>
                  )}
                </div>

                <span className="text-sm font-semibold text-[#DEC492] shrink-0 tabular-nums">
                  {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    isFinalAccused ? 'bg-[#FF453A]' : isTop ? 'bg-[#DEC492]' : 'bg-[#B8AFDF]/75'
                  }`}
                />
              </div>

              <div className="text-xs text-[#989AA3]">
                {voters.length > 0 ? `Voted by: ${voters.join(', ')}` : 'No votes received'}
              </div>
            </div>
          );
        })}
      </GlassCard>

      {needsTieResolution ? (
        <GlassCard variant="champagne" className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#DEC492]/15 text-[#DEC492] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7] tabular-nums">
                Tie Detected ({tally.maxVotes} votes each)
              </h2>
              <p className="text-xs text-[#989AA3] mt-0.5">
                Break the tie by selecting one suspect below, or choose No Majority (imposters
                escape).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {tiedCandidates.map((tc) => {
              const selected = tiePickId === tc.playerId;
              return (
                <button
                  key={tc.playerId}
                  id={`tie-pick-${tc.playerId}`}
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setTiePickId(tc.playerId);
                  }}
                  className={`min-h-[50px] p-3 rounded-[14px] border text-left text-sm font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#FF453A]/20 border-[#FF6961] text-white'
                      : 'bg-[#101114]/60 border-white/10 text-[#F5F5F7] hover:border-white/25'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <PlayerAvatar name={tc.playerName} size="sm" tone={selected ? 'danger' : 'default'} />
                    <span>{tc.playerName}</span>
                  </span>
                  {selected && <CheckCircle2 className="w-4 h-4 text-[#FF6961]" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              id="tie-break-confirm-btn"
              type="button"
              variant="primary"
              disabled={!tiePickId}
              className="flex-1"
              onClick={() => {
                if (!tiePickId) return;
                soundEngine.play('tap');
                setResolvedTieSelection([tiePickId]);
              }}
            >
              Accuse Selected Suspect
            </Button>

            <Button
              id="tie-no-majority-btn"
              type="button"
              variant="secondary"
              onClick={() => {
                soundEngine.play('tap');
                setNoMajorityChosen(true);
              }}
            >
              No Majority (Escape)
            </Button>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          <GlassCard
            variant={caughtAnyImposter ? 'champagne' : 'danger'}
            className="text-center space-y-1.5"
          >
            <div className="flex items-center justify-center gap-2 text-sm font-semibold">
              {caughtAnyImposter ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-[#DEC492] stroke-[1.75]" />
                  <span className="text-[#DEC492]">Imposter Accused</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4 text-[#FF6961] stroke-[1.75]" />
                  <span className="text-[#FF6961]">
                    {noMajorityChosen ? 'No Majority Reached' : 'Wrong Accusation'}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#F5F5F7]/85">
              {caughtAnyImposter
                ? `${accusedPlayers
                    .filter((p) => imposterIds.has(p.playerId))
                    .map((p) => p.playerName)
                    .join(', ')} was exposed as an Imposter.`
                : noMajorityChosen
                ? 'The tie left the group divided — the Imposter slipped away.'
                : `${accusedPlayers.map((p) => p.playerName).join(', ')} was innocent.`}
            </p>
          </GlassCard>

          <Button
            id="voting-results-continue-btn"
            type="button"
            variant="primary"
            fullWidth
            haptic="medium"
            onClick={() => {
              soundEngine.play('tap');
              onConfirmAccused(
                finalAccusedIds,
                tally.isTie ? tally.topCandidateIds : undefined,
                resolvedTieSelection !== null || noMajorityChosen
              );
            }}
          >
            <span>
              {caughtAnyImposter ? 'Continue to Final Verdict' : 'Reveal Secret Word & Scores'}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Button>
        </div>
      )}
    </div>
  );
}
