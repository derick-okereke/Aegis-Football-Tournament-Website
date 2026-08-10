'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GroupMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';

interface ScoreEntryProps {
  match: GroupMatch | import('@/lib/types').KnockoutMatch;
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
    <div className="p-4 rounded-xl" style={{ background: 'rgba(14,14,26,0.8)', border: '1px solid rgba(201,162,39,0.15)' }}>
      <div className="flex items-center gap-3">
        {/* Player A */}
        <div className="flex items-center gap-2 flex-1">
          <PlayerBadge playerId={playerAId ?? null} size={32} />
          <span className="text-sm font-semibold truncate" style={{ color: '#C8C8E0' }}>
            {playerA?.name ?? 'TBD'}
          </span>
        </div>

        {/* Score inputs */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <input
            type="number"
            min={0}
            max={99}
            value={scoreA}
            onChange={(e) => setScoreA(e.target.value)}
            className="w-12 h-10 text-center text-lg font-bold rounded-lg outline-none transition-all"
            style={{
              background: 'rgba(201,162,39,0.08)',
              border: '1px solid rgba(201,162,39,0.3)',
              color: 'var(--color-aegis-gold)',
            }}
          />
          <span className="text-sm font-bold" style={{ color: '#4A4A6A' }}>–</span>
          <input
            type="number"
            min={0}
            max={99}
            value={scoreB}
            onChange={(e) => setScoreB(e.target.value)}
            className="w-12 h-10 text-center text-lg font-bold rounded-lg outline-none transition-all"
            style={{
              background: 'rgba(201,162,39,0.08)',
              border: '1px solid rgba(201,162,39,0.3)',
              color: 'var(--color-aegis-gold)',
            }}
          />
        </div>

        {/* Player B */}
        <div className="flex items-center gap-2 flex-1 justify-end">
          <span className="text-sm font-semibold truncate text-right" style={{ color: '#C8C8E0' }}>
            {playerB?.name ?? 'TBD'}
          </span>
          <PlayerBadge playerId={playerBId ?? null} size={32} />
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
            <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(201,162,39,0.15)' }}>
              <p className="text-xs text-center mb-2" style={{ color: '#C9A227' }}>
                🎯 Penalty Shootout
              </p>
              <div className="flex items-center gap-2 justify-center">
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={penaltyA}
                  onChange={(e) => setPenaltyA(e.target.value)}
                  className="w-12 h-10 text-center text-lg font-bold rounded-lg outline-none"
                  style={{ background: 'rgba(108,79,240,0.15)', border: '1px solid rgba(108,79,240,0.4)', color: '#A58CF0' }}
                />
                <span className="text-sm font-bold" style={{ color: '#4A4A6A' }}>–</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={penaltyB}
                  onChange={(e) => setPenaltyB(e.target.value)}
                  className="w-12 h-10 text-center text-lg font-bold rounded-lg outline-none"
                  style={{ background: 'rgba(108,79,240,0.15)', border: '1px solid rgba(108,79,240,0.4)', color: '#A58CF0' }}
                />
              </div>
              {parseInt(penaltyA) === parseInt(penaltyB) && penaltyA !== '' && (
                <p className="text-xs text-center mt-1" style={{ color: '#E05C3A' }}>
                  Penalty scores cannot be equal
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="mt-3 w-full py-2 rounded-lg text-sm font-bold tracking-wider transition-all"
        style={{
          background: canSubmit ? 'linear-gradient(135deg, #C9A227, #B8860B)' : 'rgba(74,74,106,0.3)',
          color: canSubmit ? '#000' : '#4A4A6A',
          cursor: canSubmit ? 'pointer' : 'not-allowed',
          fontFamily: 'var(--font-rajdhani), sans-serif',
          letterSpacing: '0.1em',
        }}
      >
        {showPenalties ? 'CONFIRM RESULT' : needPenalties && isDraw ? 'PENALTIES' : 'CONFIRM SCORE'}
      </motion.button>
    </div>
  );
}
