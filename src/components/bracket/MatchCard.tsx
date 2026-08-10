'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { KnockoutMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';
import ScoreEntry from './ScoreEntry';

interface MatchCardProps {
  match: KnockoutMatch;
  onScoreSubmit: (
    matchId: string,
    scoreA: number,
    scoreB: number,
    penalties?: { went: boolean; scoreA: number; scoreB: number }
  ) => void;
  onReset?: (matchId: string) => void;
}

export default function MatchCard({ match, onScoreSubmit, onReset }: MatchCardProps) {
  const pA = match.slotA.playerId ? getPlayer(match.slotA.playerId) : null;
  const pB = match.slotB.playerId ? getPlayer(match.slotB.playerId) : null;
  const isPlayable = !!pA && !!pB && match.winnerId === null;
  const hasResult = match.winnerId !== null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl overflow-hidden"
      style={{
        background: 'var(--color-aegis-card)',
        border: hasResult
          ? '1px solid rgba(201,162,39,0.4)'
          : '1px solid rgba(30,30,53,0.8)',
        minWidth: 240,
      }}
    >
      {/* Match label */}
      <div className="px-3 py-2 text-xs font-bold tracking-widest flex items-center justify-between" style={{ color: '#4A4A6A', fontFamily: 'var(--font-rajdhani), sans-serif', letterSpacing: '0.12em', borderBottom: '1px solid rgba(30,30,53,0.6)' }}>
        <span>{match.label.toUpperCase()}</span>
        {hasResult && onReset && (
          <button
            onClick={() => onReset(match.id)}
            className="text-xs px-2 py-0.5 rounded font-semibold transition-colors"
            style={{ color: 'var(--color-aegis-gold)', background: 'rgba(201,162,39,0.12)', border: '1px solid rgba(201,162,39,0.25)' }}
            title="Edit knockout match score"
          >
            Edit
          </button>
        )}
      </div>

      {/* Result display */}
      {hasResult ? (
        <div className="p-3 space-y-2">
          {/* Slot A */}
          <div className="flex items-center gap-2">
            <PlayerBadge
              playerId={match.slotA.playerId}
              layoutId={`badge-${match.slotA.playerId}-ko`}
              size={32}
              dimmed={match.winnerId !== match.slotA.playerId}
            />
            <span className="flex-1 text-sm font-semibold" style={{ color: match.winnerId === match.slotA.playerId ? '#E8E8F0' : '#4A4A6A' }}>
              {pA?.name ?? 'TBD'}
            </span>
            <span className="font-bold text-base" style={{ color: 'var(--color-aegis-gold)' }}>
              {match.scoreA}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <PlayerBadge
              playerId={match.slotB.playerId}
              layoutId={`badge-${match.slotB.playerId}-ko`}
              size={32}
              dimmed={match.winnerId !== match.slotB.playerId}
            />
            <span className="flex-1 text-sm font-semibold" style={{ color: match.winnerId === match.slotB.playerId ? '#E8E8F0' : '#4A4A6A' }}>
              {pB?.name ?? 'TBD'}
            </span>
            <span className="font-bold text-base" style={{ color: 'var(--color-aegis-gold)' }}>
              {match.scoreB}
            </span>
          </div>
          {match.wentToPenalties && (
            <p className="text-xs text-center" style={{ color: '#6C4FF0' }}>
              Penalties: {match.penaltyScoreA} – {match.penaltyScoreB}
            </p>
          )}
        </div>
      ) : isPlayable ? (
        <ScoreEntry
          match={match}
          isKnockout
          onSubmit={(sA, sB, pen) => onScoreSubmit(match.id, sA, sB, pen)}
        />
      ) : (
        <div className="p-3 space-y-2">
          {/* Placeholder slots */}
          {[
            { slot: match.slotA, player: pA },
            { slot: match.slotB, player: pB },
          ].map(({ slot, player }, i) => (
            <div key={i} className="flex items-center gap-2 py-1">
              {player ? (
                <>
                  <PlayerBadge playerId={slot.playerId} size={28} />
                  <span className="text-sm font-medium" style={{ color: '#9090B8' }}>
                    {player.name}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-7 h-7 rounded-full shimmer" />
                  <span className="text-sm" style={{ color: '#4A4A6A' }}>
                    {slot.seed ? `Seed ${slot.seed}` : slot.sourceMatchId ? 'Winner TBD' : 'TBD'}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
