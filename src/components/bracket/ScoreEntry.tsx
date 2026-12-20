'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GroupMatch, KnockoutMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';

interface ScoreEntryProps {
  match: GroupMatch | KnockoutMatch;
  isKnockout?: boolean;
  onSubmit: (
    scoreA: number,
    scoreB: number,
    penalties?: { went: boolean; scoreA: number; scoreB: number }
  ) => void;
}

export default function ScoreEntry({ match, isKnockout = false, onSubmit }: ScoreEntryProps) {
  const [scoreA, setScoreA] = useState<string>(
    match.scoreA !== null ? String(match.scoreA) : ''
  );
  const [scoreB, setScoreB] = useState<string>(
    match.scoreB !== null ? String(match.scoreB) : ''
  );
  const [penaltyA, setPenaltyA] = useState<string>('');
  const [penaltyB, setPenaltyB] = useState<string>('');
  const [showPenalties, setShowPenalties] = useState(false);

  const numA = parseInt(scoreA);
  const numB = parseInt(scoreB);
  const isDraw = !isNaN(numA) && !isNaN(numB) && numA === numB;

  const playerAId = 'playerAId' in match ? match.playerAId : match.slotA.playerId;
  const playerBId = 'playerBId' in match ? match.playerBId : match.slotB.playerId;
  const playerA = playerAId ? getPlayer(playerAId) : null;
  const playerB = playerBId ? getPlayer(playerBId) : null;

  const canSubmit = !isNaN(numA) && !isNaN(numB) && numA >= 0 && numB >= 0;
  const needPenalties = isKnockout && isDraw;

  function handleSubmit() {
    if (!canSubmit) return;

    if (needPenalties && !showPenalties) {
      setShowPenalties(true);
      return;
    }

    if (needPenalties && showPenalties) {
      const pA = parseInt(penaltyA);
      const pB = parseInt(penaltyB);
      if (isNaN(pA) || isNaN(pB) || pA === pB) return;
      onSubmit(numA, numB, { went: true, scoreA: pA, scoreB: pB });
    } else {
      onSubmit(numA, numB);
    }
  }

  return (
    <div className="rounded-xl border border-[#2475AC]/65 bg-[#153C6A]/75 p-3.5 sm:p-4">
      {match.bestOf && match.bestOf > 1 && (
        <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#E977F5]">
          Best of {match.bestOf} Series
        </p>
      )}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Player A */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <PlayerBadge playerId={playerAId ?? null} size={30} />
          <span className="truncate text-xs font-semibold text-[#f2f8ff] sm:text-sm">
            {playerA?.name ?? 'TBD'}
          </span>
        </div>

        {/* Score inputs */}
        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
          <input
            type="number"
            min={0}
            max={99}
            aria-label={`${playerA?.name ?? 'Player A'} score`}
            value={scoreA}
            onChange={(e) => setScoreA(e.target.value)}
            className="h-10 w-11 rounded-lg border border-[#2475AC] bg-[#031B36]/85 text-center font-orbitron text-base font-bold text-[#3DE0FC] outline-none transition-colors focus:border-[#3DE0FC] focus:ring-2 focus:ring-[#3DE0FC]/35 sm:w-12"
          />
          <span className="text-sm font-bold text-[#9fc6da]">–</span>
          <input
            type="number"
            min={0}
            max={99}
            aria-label={`${playerB?.name ?? 'Player B'} score`}
            value={scoreB}
            onChange={(e) => setScoreB(e.target.value)}
            className="h-10 w-11 rounded-lg border border-[#2475AC] bg-[#031B36]/85 text-center font-orbitron text-base font-bold text-[#3DE0FC] outline-none transition-colors focus:border-[#3DE0FC] focus:ring-2 focus:ring-[#3DE0FC]/35 sm:w-12"
          />
        </div>

        {/* Player B */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <span className="truncate text-right text-xs font-semibold text-[#f2f8ff] sm:text-sm">
            {playerB?.name ?? 'TBD'}
          </span>
          <PlayerBadge playerId={playerBId ?? null} size={30} />
        </div>
      </div>

      {/* Penalty row */}
      <AnimatePresence>
        {showPenalties && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 border-t border-[#2475AC]/55 pt-3">
              <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#E977F5]">
                Penalty Shootout
              </p>
              <div className="flex items-center justify-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={10}
                  aria-label={`${playerA?.name ?? 'Player A'} penalties`}
                  value={penaltyA}
                  onChange={(e) => setPenaltyA(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-[#E977F5]/65 bg-[#031B36]/85 text-center font-orbitron text-base font-bold text-[#E977F5] outline-none focus:border-[#E977F5] focus:ring-2 focus:ring-[#E977F5]/35"
                />
                <span className="text-sm font-bold text-[#9fc6da]">–</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  aria-label={`${playerB?.name ?? 'Player B'} penalties`}
                  value={penaltyB}
                  onChange={(e) => setPenaltyB(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-[#E977F5]/65 bg-[#031B36]/85 text-center font-orbitron text-base font-bold text-[#E977F5] outline-none focus:border-[#E977F5] focus:ring-2 focus:ring-[#E977F5]/35"
                />
              </div>
              {parseInt(penaltyA) === parseInt(penaltyB) && penaltyA !== '' && (
                <p className="mt-1.5 text-center text-xs font-medium text-[#E977F5]">
                  Penalty scores cannot be equal
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit button */}
      <motion.button
        type="button"
        whileHover={canSubmit ? { scale: 1.01 } : undefined}
        whileTap={canSubmit ? { scale: 0.99 } : undefined}
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`mt-3 w-full rounded-lg py-2.5 text-xs font-black uppercase tracking-[0.14em] transition-all outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#3DE0FC] ${
          canSubmit
            ? 'home-primary cursor-pointer hover:bg-white'
            : 'cursor-not-allowed border border-[#733E85]/45 bg-[#733E85]/25 text-[#b8d0e0]/55'
        }`}
      >
        {showPenalties ? 'Confirm result' : needPenalties && isDraw ? 'Enter penalties' : 'Confirm score'}
      </motion.button>
    </div>
  );
}
