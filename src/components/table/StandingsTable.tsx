'use client';

import Link from 'next/link';
import { StandingsRow, KnockoutMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';

interface StandingsTableProps {
  groupName: string;
  groupColor: string;
  standings: StandingsRow[];
  seedMap: Record<number, string> | null;
}

export function StandingsTable({ groupName, groupColor, standings, seedMap }: StandingsTableProps) {
  const reverseSeedMap = seedMap
    ? Object.fromEntries(Object.entries(seedMap).map(([k, v]) => [v, parseInt(k)]))
    : {};

  return (
    <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49] shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
      <div className="flex items-center gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
        <div className="h-7 w-1.5 rounded-full" style={{ background: groupColor }} />
        <h3 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white">
          {groupName}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2475AC]/50 bg-[#031B36]/40 text-[11px] uppercase tracking-[0.12em] text-[#9fc6da]">
              <th className="px-4 py-3 text-left font-bold">#</th>
              <th className="px-4 py-3 text-left font-bold">Player</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">MP</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">W</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">D</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">L</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">GF</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">GA</th>
              <th className="w-10 px-2.5 py-3 text-center font-bold">GD</th>
              <th className="w-14 px-3 py-3 text-center font-bold">PPG</th>
              <th className="w-10 px-3 py-3 text-center font-bold">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => {
              const player = getPlayer(row.playerId);
              const seed = reverseSeedMap[row.playerId];
              return (
                <tr
                  key={row.playerId}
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
                        <PlayerBadge playerId={row.playerId} size={30} />
                        <span className="whitespace-nowrap font-semibold text-[#f2f8ff] transition-colors hover:text-[#3DE0FC]">
                          {player?.name}
                        </span>
                      </Link>
                      {seed && (
                        <span className="whitespace-nowrap rounded-full border border-[#3DE0FC]/50 bg-[#153C6A] px-2 py-0.5 font-orbitron text-[10px] font-bold text-[#3DE0FC]">
                          Seed {seed}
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
                  <td className="px-3 py-3 text-center font-bold text-white">{row.pts}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface KnockoutListProps {
  matches: KnockoutMatch[];
}

export function KnockoutList({ matches }: KnockoutListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49] shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
      <div className="flex items-center gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
        <div className="h-7 w-1.5 rounded-full bg-[#3DE0FC]" />
        <h3 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white">
          The Tribunal
        </h3>
      </div>
      <div className="divide-y divide-[#2475AC]/35">
        {matches.map((match) => {
          const pA = match.slotA.playerId ? getPlayer(match.slotA.playerId) : null;
          const pB = match.slotB.playerId ? getPlayer(match.slotB.playerId) : null;
          const hasResult = match.winnerId !== null;
          const aWon = hasResult && match.winnerId === match.slotA.playerId;
          const bWon = hasResult && match.winnerId === match.slotB.playerId;
          const isFinal = match.round === 'final';

          return (
            <div
              key={match.id}
              className="flex flex-col gap-2.5 px-4 py-4 transition-colors hover:bg-[#153C6A]/45 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
            >
              <span
                className={`font-orbitron text-[11px] font-bold uppercase tracking-[0.14em] sm:w-44 sm:flex-shrink-0 ${
                  isFinal ? 'text-[#E977F5]' : 'text-[#9fc6da]'
                }`}
              >
                {match.label}
              </span>

              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <PlayerBadge
                    playerId={match.slotA.playerId}
                    size={28}
                    dimmed={hasResult && !aWon}
                  />
                  <span
                    className={`truncate text-sm ${
                      aWon
                        ? 'font-bold text-white'
                        : hasResult
                        ? 'text-[#9fc6da]/60'
                        : 'font-medium text-[#e1f0f8]'
                    }`}
                  >
                    {pA?.name ?? (match.slotA.seed ? `Seed ${match.slotA.seed}` : 'TBD')}
                  </span>
                </div>

                <div className="flex-shrink-0 px-2 text-center sm:px-4">
                  {hasResult ? (
                    <span
                      className={`font-orbitron text-base font-bold ${
                        isFinal ? 'text-[#E977F5]' : 'text-[#3DE0FC]'
                      }`}
                    >
                      {match.scoreA} – {match.scoreB}
                      {match.wentToPenalties && (
                        <span className="block text-[11px] font-semibold text-[#E977F5]">
                          ({match.penaltyScoreA}–{match.penaltyScoreB} pens)
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="font-orbitron text-xs font-bold uppercase tracking-[0.14em] text-[#9fc6da]">
                      vs
                    </span>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
                  <span
                    className={`truncate text-right text-sm ${
                      bWon
                        ? 'font-bold text-white'
                        : hasResult
                        ? 'text-[#9fc6da]/60'
                        : 'font-medium text-[#e1f0f8]'
                    }`}
                  >
                    {pB?.name ?? (match.slotB.seed ? `Seed ${match.slotB.seed}` : 'TBD')}
                  </span>
                  <PlayerBadge
                    playerId={match.slotB.playerId}
                    size={28}
                    dimmed={hasResult && !bWon}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
