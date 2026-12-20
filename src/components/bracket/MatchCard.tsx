'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { KnockoutMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';
import ScoreEntry from './ScoreEntry';
import type { ShareMatchData } from '@/components/match/ShareResultModal';

interface MatchCardProps {
  match: KnockoutMatch;
  onScoreSubmit: (
    matchId: string,
    scoreA: number,
    scoreB: number,
    penalties?: { went: boolean; scoreA: number; scoreB: number }
  ) => void;
  onReset?: (matchId: string) => void;
  onShareMatch?: (data: ShareMatchData) => void;
  readOnly?: boolean;
}

export default function MatchCard({
  match,
  onScoreSubmit,
  onReset,
  onShareMatch,
  readOnly = false,
}: MatchCardProps) {
  const pA = match.slotA.playerId ? getPlayer(match.slotA.playerId) : null;
  const pB = match.slotB.playerId ? getPlayer(match.slotB.playerId) : null;
  const isPlayable = !!pA && !!pB && match.winnerId === null;
  const hasResult = match.winnerId !== null;
  const isFinal = match.round === 'final';

  const borderClass = isFinal
    ? 'border-0'
    : hasResult
    ? 'border-[#3DE0FC]/60'
    : 'border-[#2475AC]/80';

  const bgClass = isFinal ? 'bg-white' : isPlayable || hasResult ? 'bg-[#153C6A]' : 'bg-[#0d2c4c]';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`min-w-[248px] overflow-hidden rounded-xl border shadow-[0_10px_24px_rgba(0,9,22,0.3)] ${bgClass} ${borderClass}`}
    >
      {/* Match label */}
      <div className={`flex items-center justify-between gap-2 border-b border-[#2475AC]/50 px-3 py-2 ${isFinal ? 'bg-[#031B36]' : 'bg-[#031B36]/40'}`}>
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`truncate font-orbitron text-[11px] font-bold uppercase tracking-[0.14em] ${
              'text-[#a5ccdf]'
            }`}
          >
            {match.label}
          </span>
          {match.ruleLabel && (
            <span
              title={match.ruleDescription ?? match.ruleLabel}
              className="rounded-full border border-[#E977F5]/60 bg-[#E977F5]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#E977F5]"
            >
              {match.ruleLabel}
            </span>
          )}
        </div>
        {hasResult && (
          <div className="flex flex-shrink-0 items-center gap-1.5">
            {onShareMatch && match.slotA.playerId && match.slotB.playerId && (
              <button
                type="button"
                onClick={() =>
                  onShareMatch({
                    roundLabel: match.label,
                    playerAId: match.slotA.playerId!,
                    playerBId: match.slotB.playerId!,
                    scoreA: match.scoreA ?? 0,
                    scoreB: match.scoreB ?? 0,
                    wentToPenalties: match.wentToPenalties,
                    penaltyScoreA: match.penaltyScoreA,
                    penaltyScoreB: match.penaltyScoreB,
                  })
                }
                className="rounded border border-[#3DE0FC]/50 bg-[#153C6A]/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#3DE0FC] transition-colors hover:bg-[#153C6A]"
                title="Share result"
              >
                Share
              </button>
            )}
            {!readOnly && onReset && (
              <button
                type="button"
                onClick={() => onReset(match.id)}
                className="rounded border border-[#2475AC] bg-[#153C6A]/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#e1f0f8] transition-colors hover:border-[#3DE0FC] hover:text-[#3DE0FC]"
                title="Edit knockout match score"
              >
                Edit
              </button>
            )}
          </div>
        )}
      </div>

      {/* Result display */}
      {hasResult ? (
        <div className="space-y-2 p-3">
          {/* Slot A */}
          <div className="flex items-center gap-2.5">
            <PlayerBadge
              playerId={match.slotA.playerId}
              layoutId={`badge-${match.slotA.playerId}-ko`}
              size={30}
              dimmed={match.winnerId !== match.slotA.playerId}
            />
            <Link
              href={match.slotA.playerId ? `/players/${match.slotA.playerId}` : '#'}
              className={`min-w-0 flex-1 truncate text-sm hover:text-[#3DE0FC] ${
                match.winnerId === match.slotA.playerId
                  ? `font-bold ${isFinal ? 'text-[#10243d]' : 'text-white'}`
                  : 'font-medium text-[#9fc6da]/60'
              }`}
            >
              {pA?.name ?? 'TBD'}
            </Link>
            <span
              className={`font-orbitron text-base font-bold ${
                isFinal && match.winnerId === match.slotA.playerId
                  ? 'text-[#E977F5]'
                  : match.winnerId === match.slotA.playerId
                  ? 'text-[#3DE0FC]'
                  : 'text-[#9fc6da]/60'
              }`}
            >
              {match.scoreA}
            </span>
          </div>
          {/* Slot B */}
          <div className="flex items-center gap-2.5">
            <PlayerBadge
              playerId={match.slotB.playerId}
              layoutId={`badge-${match.slotB.playerId}-ko`}
              size={30}
              dimmed={match.winnerId !== match.slotB.playerId}
            />
            <Link
              href={match.slotB.playerId ? `/players/${match.slotB.playerId}` : '#'}
              className={`min-w-0 flex-1 truncate text-sm hover:text-[#3DE0FC] ${
                match.winnerId === match.slotB.playerId
                  ? `font-bold ${isFinal ? 'text-[#10243d]' : 'text-white'}`
                  : 'font-medium text-[#9fc6da]/60'
              }`}
            >
              {pB?.name ?? 'TBD'}
            </Link>
            <span
              className={`font-orbitron text-base font-bold ${
                isFinal && match.winnerId === match.slotB.playerId
                  ? 'text-[#E977F5]'
                  : match.winnerId === match.slotB.playerId
                  ? 'text-[#3DE0FC]'
                  : 'text-[#9fc6da]/60'
              }`}
            >
              {match.scoreB}
            </span>
          </div>
          {match.wentToPenalties && (
            <p className="pt-0.5 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-[#E977F5]">
              Penalties: {match.penaltyScoreA} – {match.penaltyScoreB}
            </p>
          )}
        </div>
      ) : !readOnly && isPlayable ? (
        <div className="p-2">
          <ScoreEntry
            match={match}
            isKnockout
            onSubmit={(sA, sB, pen) => onScoreSubmit(match.id, sA, sB, pen)}
          />
        </div>
      ) : (
        <div className="space-y-2 p-3">
          {/* Placeholder slots */}
          {[
            { slot: match.slotA, player: pA },
            { slot: match.slotB, player: pB },
          ].map(({ slot, player }, i) => (
            <div key={i} className="flex items-center gap-2.5 py-1">
              {player ? (
                <>
                  <PlayerBadge playerId={slot.playerId} size={28} />
                  <span className="truncate text-sm font-medium text-[#e1f0f8]">
                    {player.name}
                  </span>
                </>
              ) : (
                <>
                  <div className={`${isFinal ? 'shimmer-2 border-[#2475AC]/50' : 'seed-orb border-white/80'} h-7 w-7 flex-shrink-0 rounded-full border`} />
                  <span className={`text-sm ${isFinal ? 'text-[#10243d]' : 'text-[#9fc6da]'}`}>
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
