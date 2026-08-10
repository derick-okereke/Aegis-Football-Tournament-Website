'use client';

import { motion } from 'framer-motion';
import { GroupMatch, StandingsRow } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';
import ScoreEntry from './ScoreEntry';

interface GroupTableProps {
  groupName: string;
  groupColor: string;
  standings: StandingsRow[];
  matches: GroupMatch[];
  seedMap: Record<number, string> | null;
  onScoreSubmit: (matchId: string, scoreA: number, scoreB: number) => void;
  onResetScore?: (matchId: string) => void;
}

export default function GroupTable({
  groupName,
  groupColor,
  standings,
  matches,
  seedMap,
  onScoreSubmit,
  onResetScore,
}: GroupTableProps) {
  const reverseSeedMap = seedMap
    ? Object.fromEntries(Object.entries(seedMap).map(([k, v]) => [v, parseInt(k)]))
    : {};

  const pendingMatches = matches.filter(
    (m) => m.scoreA === null && m.scoreB === null
  );
  const completedMatches = matches.filter(
    (m) => m.scoreA !== null && m.scoreB !== null
  );

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(201,162,39,0.12)', background: 'var(--color-aegis-card)' }}>
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(201,162,39,0.12)' }}>
        <div className="w-1 h-8 rounded-full" style={{ background: groupColor }} />
        <h2 className="text-lg font-bold tracking-widest" style={{ fontFamily: 'var(--font-rajdhani), sans-serif', color: groupColor }}>
          {groupName}
        </h2>
      </div>

      {/* Standings table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: '#4A4A6A', borderBottom: '1px solid rgba(30,30,53,0.8)' }}>
              <th className="px-4 py-3 text-left font-medium">#</th>
              <th className="px-4 py-3 text-left font-medium">Player</th>
              <th className="px-3 py-3 text-center font-medium">MP</th>
              <th className="px-3 py-3 text-center font-medium">W</th>
              <th className="px-3 py-3 text-center font-medium">D</th>
              <th className="px-3 py-3 text-center font-medium">L</th>
              <th className="px-3 py-3 text-center font-medium">GF</th>
              <th className="px-3 py-3 text-center font-medium">GA</th>
              <th className="px-3 py-3 text-center font-medium">GD</th>
              <th className="px-3 py-3 text-center font-medium">PPG</th>
              <th className="px-3 py-3 text-center font-medium">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => {
              const player = getPlayer(row.playerId);
              const seed = reverseSeedMap[row.playerId];
              return (
                <motion.tr
                  key={row.playerId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="transition-colors"
                  style={{ borderBottom: '1px solid rgba(30,30,53,0.6)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(201,162,39,0.04)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-0.5 h-6 rounded-full" style={{ background: index === 0 ? groupColor : 'transparent' }} />
                      <span className="font-bold text-xs" style={{ color: '#6060A0' }}>{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <PlayerBadge
                        playerId={row.playerId}
                        size={32}
                        layoutId={`badge-${row.playerId}`}
                      />
                      <span className="font-semibold" style={{ color: '#E8E8F0' }}>
                        {player?.name ?? row.playerId}
                      </span>
                      {seed && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: 'rgba(201,162,39,0.15)', color: 'var(--color-aegis-gold)' }}>
                          S{seed}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center" style={{ color: '#9090B8' }}>{row.mp}</td>
                  <td className="px-3 py-3 text-center" style={{ color: '#60D080' }}>{row.w}</td>
                  <td className="px-3 py-3 text-center" style={{ color: '#9090B8' }}>{row.d}</td>
                  <td className="px-3 py-3 text-center" style={{ color: '#E05C3A' }}>{row.l}</td>
                  <td className="px-3 py-3 text-center" style={{ color: '#9090B8' }}>{row.gf}</td>
                  <td className="px-3 py-3 text-center" style={{ color: '#9090B8' }}>{row.ga}</td>
                  <td className="px-3 py-3 text-center font-semibold" style={{ color: row.gd > 0 ? '#60D080' : row.gd < 0 ? '#E05C3A' : '#9090B8' }}>
                    {row.gd > 0 ? `+${row.gd}` : row.gd}
                  </td>
                  <td className="px-3 py-3 text-center font-semibold" style={{ color: 'var(--color-aegis-gold)' }}>
                    {row.ppg.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="font-bold" style={{ color: '#E8E8F0' }}>{row.pts}</span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Match entries */}
      {pendingMatches.length > 0 && (
        <div className="px-4 pb-4 pt-2">
          <p className="text-xs font-semibold tracking-widest mb-3" style={{ color: '#4A4A6A' }}>
            PENDING MATCHES
          </p>
          <div className="space-y-2">
            {pendingMatches.map((match) => (
              <ScoreEntry
                key={match.id}
                match={match}
                onSubmit={(sA, sB) => onScoreSubmit(match.id, sA, sB)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed matches */}
      {completedMatches.length > 0 && (
        <div className="px-4 pb-4">
          <p className="text-xs font-semibold tracking-widest mb-3" style={{ color: '#4A4A6A' }}>
            RESULTS
          </p>
          <div className="space-y-2">
            {completedMatches.map((match) => {
              const pA = getPlayer(match.playerAId);
              const pB = getPlayer(match.playerBId);
              const aWon = match.scoreA! > match.scoreB!;
              const bWon = match.scoreB! > match.scoreA!;
              return (
                <div
                  key={match.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                  style={{ background: 'rgba(14,14,26,0.6)', border: '1px solid rgba(30,30,53,0.6)' }}
                >
                  <PlayerBadge playerId={match.playerAId} size={24} />
                  <span className="flex-1 text-right text-xs" style={{ color: aWon ? '#E8E8F0' : '#4A4A6A' }}>
                    {pA?.name}
                  </span>
                  <span className="font-bold text-sm px-2" style={{ color: 'var(--color-aegis-gold)' }}>
                    {match.scoreA} – {match.scoreB}
                  </span>
                  <span className="flex-1 text-left text-xs" style={{ color: bWon ? '#E8E8F0' : '#4A4A6A' }}>
                    {pB?.name}
                  </span>
                  <PlayerBadge playerId={match.playerBId} size={24} />
                  <button
                    onClick={() => onResetScore?.(match.id)}
                    className="ml-2 text-xs px-2 py-1 rounded font-semibold transition-colors"
                    style={{ color: 'var(--color-aegis-gold)', background: 'rgba(201,162,39,0.12)', border: '1px solid rgba(201,162,39,0.25)' }}
                    title="Edit score"
                  >
                    Edit
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
