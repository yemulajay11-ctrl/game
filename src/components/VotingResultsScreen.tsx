import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, EyeOff, Scale, ShieldAlert, Users } from 'lucide-react';
import type { ActiveRound } from '../types/game';
import { tallyIndividualVotes } from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';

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
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] text-[#D8C08E] text-xs font-medium">
          <Users className="w-3.5 h-3.5" />
          Round {round.roundNumber} · Vote Tally
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">All Votes Revealed</h1>
        <p className="text-xs sm:text-sm text-[#989AA3]">
          Secret word remains hidden until the verdict &amp; final guess are complete.
        </p>
      </div>

      {/* Vote Breakdown Bars */}
      <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3">
        {sortedCandidates.map((candidate) => {
          const voteCount = tally.counts[candidate.playerId] ?? 0;
          const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const voters = tally.votersByTarget[candidate.playerId] ?? [];
          const isTop = tally.topCandidateIds.includes(candidate.playerId) && voteCount > 0;
          const isFinalAccused = finalAccusedIds.includes(candidate.playerId);

          return (
            <div
              key={candidate.playerId}
              className={`p-3.5 rounded-2xl border space-y-2 ${
                isFinalAccused
                  ? 'surface-card-imposter border-[#FF6961]/60'
                  : isTop
                  ? 'surface-card-gold border-[#D8C08E]/45'
                  : 'bg-black/25 border-white/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                    {candidate.playerName}
                  </span>
                  {isTop && tally.isTie && needsTieResolution && (
                    <span className="px-2 py-0.5 rounded-full bg-[#D8C08E]/20 text-[#D8C08E] text-[10px] font-semibold uppercase">
                      Tied
                    </span>
                  )}
                  {!needsTieResolution && isFinalAccused && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        candidate.isImposter
                          ? 'bg-[#FF453A] text-white'
                          : 'bg-white/15 text-[#F5F5F7]'
                      }`}
                    >
                      {candidate.isImposter ? 'Imposter!' : 'Innocent'}
                    </span>
                  )}
                </div>

                <span className="text-sm font-semibold text-[#D8C08E] shrink-0 tabular-nums">
                  {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    isFinalAccused ? 'bg-[#FF453A]' : isTop ? 'bg-[#D8C08E]' : 'bg-[#5E9EFF]/70'
                  }`}
                />
              </div>

              <div className="text-xs text-[#989AA3]">
                {voters.length > 0 ? `Voted by: ${voters.join(', ')}` : 'No votes received'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tie Resolution OR Verdict Card */}
      {needsTieResolution ? (
        <div className="surface-card-gold rounded-[24px] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D8C08E]/15 text-[#D8C08E] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7]">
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
                  className={`min-h-[48px] p-3 rounded-xl border text-left text-sm font-semibold flex items-center justify-between cursor-pointer ${
                    selected
                      ? 'bg-[#FF453A]/20 border-[#FF6961] text-white'
                      : 'bg-black/25 border-white/10 text-[#F5F5F7] hover:border-white/25'
                  }`}
                >
                  <span>{tc.playerName}</span>
                  {selected && <CheckCircle2 className="w-4 h-4 text-[#FF6961]" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              id="tie-break-confirm-btn"
              type="button"
              disabled={!tiePickId}
              onClick={() => {
                if (!tiePickId) return;
                soundEngine.play('tap');
                setResolvedTieSelection([tiePickId]);
              }}
              className="flex-1 min-h-[48px] py-3 px-5 rounded-2xl btn-gold-primary text-xs sm:text-sm font-semibold disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Accuse Selected Suspect
            </button>

            <button
              id="tie-no-majority-btn"
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                setNoMajorityChosen(true);
              }}
              className="min-h-[48px] py-3 px-4 rounded-2xl btn-apple-secondary text-xs font-semibold cursor-pointer"
            >
              No Majority (Escape)
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            className={`rounded-[24px] p-5 text-center space-y-1.5 ${
              caughtAnyImposter ? 'surface-card-gold' : 'surface-card-imposter'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-sm font-semibold">
              {caughtAnyImposter ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-[#D8C08E]" />
                  <span className="text-[#D8C08E]">Imposter Accused</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4 text-[#FF6961]" />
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
          </div>

          <button
            id="voting-results-continue-btn"
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              onConfirmAccused(
                finalAccusedIds,
                tally.isTie ? tally.topCandidateIds : undefined,
                resolvedTieSelection !== null || noMajorityChosen
              );
            }}
            className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl btn-gold-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {caughtAnyImposter ? 'Continue to Final Verdict' : 'Reveal Secret Word & Scores'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
