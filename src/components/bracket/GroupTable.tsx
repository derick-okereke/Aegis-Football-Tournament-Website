'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { GroupMatch, StandingsRow } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';
import ScoreEntry from './ScoreEntry';
import type { ShareMatchData } from '@/components/match/ShareResultModal';

interface GroupTableProps {
  groupName: string;
  groupColor: string;
  standings: StandingsRow[];
  matches: GroupMatch[];
  seedMap: Record<number, string> | null;
  onScoreSubmit: (matchId: string, scoreA: number, scoreB: number) => void;
  onResetScore?: (matchId: string) => void;
  onShareMatch?: (data: ShareMatchData) => void;
  readOnly?: boolean;
}

export default function GroupTable({
  groupName,
  groupColor,
  standings,
  matches,
  seedMap,
  onScoreSubmit,
  onResetScore,
  onShareMatch,
  readOnly = false,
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
    <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49] shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-7 w-1.5 rounded-full" style={{ background: groupColor }} />
          <h2 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white sm:text-lg">
            {groupName}
          </h2>
        </div>
        <span className="rounded-full border border-[#2475AC]/60 bg-[#031B36]/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fc6da]">
          {completedMatches.length}/{matches.length} played
        </span>
      </div>

      {/* Standings table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2475AC]/50 bg-[#031B36]/40 text-[11px] uppercase tracking-[0.12em] text-[#9fc6da]">
              <th className="px-4 py-3 text-left font-bold">#</th>
              <th className="px-4 py-3 text-left font-bold">Player</th>
              <th className="px-2.5 py-3 text-center font-bold">MP</th>
              <th className="px-2.5 py-3 text-center font-bold">W</th>
              <th className="px-2.5 py-3 text-center font-bold">D</th>
              <th className="px-2.5 py-3 text-center font-bold">L</th>
              <th className="px-2.5 py-3 text-center font-bold">GF</th>
              <th className="px-2.5 py-3 text-center font-bold">GA</th>
              <th className="px-2.5 py-3 text-center font-bold">GD</th>
              <th className="px-3 py-3 text-center font-bold">PPG</th>
              <th className="px-3 py-3 text-center font-bold">Pts</th>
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
                  transition={{ delay: index * 0.04 }}
                  className="border-b border-[#2475AC]/30 transition-colors hover:bg-[#153C6A]/55"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-5 w-0.5 rounded-full"
                        style={{ background: index === 0 ? groupColor : 'transparent' }}
                      />
                      <span className="text-xs font-bold text-[#c7dce9]">{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Link href={`/players/${row.playerId}`} className="flex items-center gap-2.5 hover:text-[#3DE0FC]">
                        <PlayerBadge
                          playerId={row.playerId}
                          size={30}
                          layoutId={`badge-${row.playerId}`}
                        />
                        <span className="whitespace-nowrap font-semibold text-[#f2f8ff] transition-colors hover:text-[#3DE0FC]">
                          {player?.name ?? row.playerId}
                        </span>
                      </Link>
                      {seed && (
                        <span className="rounded-full border border-[#3DE0FC]/50 bg-[#153C6A] px-2 py-0.5 font-orbitron text-[10px] font-bold text-[#3DE0FC]">
                          S{seed}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2.5 py-3 text-center text-[#c7dce9]">{row.mp}</td>
                  <td className="px-2.5 py-3 text-center font-semibold text-[#3DE0FC]">{row.w}</td>
                  <td className="px-2.5 py-3 text-center text-[#c7dce9]">{row.d}</td>
                  <td className="px-2.5 py-3 text-center text-[#E977F5]">{row.l}</td>
                  <td className="px-2.5 py-3 text-center text-[#c7dce9]">{row.gf}</td>
                  <td className="px-2.5 py-3 text-center text-[#c7dce9]">{row.ga}</td>
                  <td
                    className={`px-2.5 py-3 text-center font-semibold ${
                      row.gd > 0
                        ? 'text-[#3DE0FC]'
                        : row.gd < 0
                        ? 'text-[#E977F5]'
                        : 'text-[#c7dce9]'
                    }`}
                  >
                    {row.gd > 0 ? `+${row.gd}` : row.gd}
                  </td>
                  <td className="px-3 py-3 text-center font-orbitron text-xs font-bold text-[#3DE0FC]">
                    {row.ppg.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-center font-bold text-white">
                    {row.pts}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Match entries */}
      {!readOnly && pendingMatches.length > 0 && (
        <div className="px-4 pb-4 pt-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
            Pending Matches
          </p>
          <div className="space-y-2.5">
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
        <div className="px-4 pb-4 pt-2">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
            Results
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
                  className="flex items-center gap-2 rounded-lg border border-[#2475AC]/45 bg-[#031B36]/55 px-3 py-2 text-sm"
                >
                  <PlayerBadge playerId={match.playerAId} size={24} />
                  <span
                    className={`min-w-0 flex-1 truncate text-right text-xs ${
                      aWon ? 'font-semibold text-white' : 'text-[#9fc6da]/65'
                    }`}
                  >
                    {pA?.name}
                  </span>
                  <span className="flex-shrink-0 px-1.5 font-orbitron text-sm font-bold text-[#3DE0FC]">
                    {match.scoreA} – {match.scoreB}
                  </span>
                  <span
                    className={`min-w-0 flex-1 truncate text-left text-xs ${
                      bWon ? 'font-semibold text-white' : 'text-[#9fc6da]/65'
                    }`}
                  >
                    {pB?.name}
                  </span>
                  <PlayerBadge playerId={match.playerBId} size={24} />
                  {onShareMatch && (
                    <button
                      type="button"
                      onClick={() =>
                        onShareMatch({
                          roundLabel: groupName,
                          playerAId: match.playerAId,
                          playerBId: match.playerBId,
                          scoreA: match.scoreA ?? 0,
                          scoreB: match.scoreB ?? 0,
                        })
                      }
                      className="ml-1 flex-shrink-0 rounded border border-[#3DE0FC]/50 bg-[#153C6A]/70 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#3DE0FC] transition-colors hover:bg-[#153C6A]"
                      title="Share result"
                    >
                      Share
                    </button>
                  )}
                  {!readOnly && onResetScore && (
                    <button
                      type="button"
                      onClick={() => onResetScore(match.id)}
                      className="ml-1 flex-shrink-0 rounded border border-[#2475AC] bg-[#153C6A]/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#e1f0f8] transition-colors hover:border-[#3DE0FC] hover:text-[#3DE0FC]"
                      title="Edit score"
                    >
                      Edit
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
