'use client';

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
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--color-aegis-card)', border: '1px solid rgba(201,162,39,0.12)' }}>
      <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(201,162,39,0.12)' }}>
        <div className="w-1 h-8 rounded-full" style={{ background: groupColor }} />
        <h3 className="text-base font-bold tracking-widest" style={{ fontFamily: 'var(--font-rajdhani), sans-serif', color: groupColor }}>
          {groupName}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: '#4A4A6A', borderBottom: '1px solid rgba(30,30,53,0.8)' }}>
              <th className="px-4 py-3 text-left font-medium">#</th>
              <th className="px-4 py-3 text-left font-medium">Player</th>
              <th className="px-3 py-3 text-center font-medium w-10">MP</th>
              <th className="px-3 py-3 text-center font-medium w-10">W</th>
              <th className="px-3 py-3 text-center font-medium w-10">D</th>
              <th className="px-3 py-3 text-center font-medium w-10">L</th>
              <th className="px-3 py-3 text-center font-medium w-10">GF</th>
              <th className="px-3 py-3 text-center font-medium w-10">GA</th>
              <th className="px-3 py-3 text-center font-medium w-10">GD</th>
              <th className="px-3 py-3 text-center font-medium w-14">PPG</th>
              <th className="px-3 py-3 text-center font-medium w-10">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => {
              const player = getPlayer(row.playerId);
              const seed = reverseSeedMap[row.playerId];
              return (
                <tr
                  key={row.playerId}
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
                      <PlayerBadge playerId={row.playerId} size={32} />
                      <span className="font-semibold" style={{ color: '#E8E8F0' }}>{player?.name}</span>
                      {seed && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: 'rgba(201,162,39,0.15)', color: 'var(--color-aegis-gold)' }}>
                          Seed {seed}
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
                  <td className="px-3 py-3 text-center font-bold" style={{ color: '#E8E8F0' }}>{row.pts}</td>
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
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--color-aegis-card)', border: '1px solid rgba(201,162,39,0.12)' }}>
      <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(201,162,39,0.12)' }}>
        <div className="w-1 h-8 rounded-full" style={{ background: 'var(--color-aegis-gold)' }} />
        <h3 className="text-base font-bold tracking-widest" style={{ fontFamily: 'var(--font-rajdhani), sans-serif', color: 'var(--color-aegis-gold)' }}>
          THE TRIBUNAL
        </h3>
      </div>
      <div className="divide-y" style={{ borderColor: 'rgba(30,30,53,0.6)' }}>
        {matches.map((match) => {
          const pA = match.slotA.playerId ? getPlayer(match.slotA.playerId) : null;
          const pB = match.slotB.playerId ? getPlayer(match.slotB.playerId) : null;
          const hasResult = match.winnerId !== null;
          const aWon = hasResult && match.winnerId === match.slotA.playerId;
          const bWon = hasResult && match.winnerId === match.slotB.playerId;

          return (
            <div key={match.id} className="px-6 py-4 flex items-center gap-4" style={{ borderColor: 'rgba(30,30,53,0.6)' }}>
              <span className="text-xs font-bold tracking-wider w-28" style={{ color: '#4A4A6A', fontFamily: 'var(--font-rajdhani), sans-serif' }}>
                {match.label.toUpperCase()}
              </span>

              <div className="flex items-center gap-2 flex-1">
                <PlayerBadge playerId={match.slotA.playerId} size={28} />
                <span className="text-sm font-semibold" style={{ color: aWon ? '#E8E8F0' : hasResult ? '#4A4A6A' : '#9090B8' }}>
                  {pA?.name ?? (match.slotA.seed ? `Seed ${match.slotA.seed}` : 'TBD')}
                </span>
              </div>

              <div className="text-center px-4">
                {hasResult ? (
                  <span className="font-bold text-base" style={{ color: 'var(--color-aegis-gold)' }}>
                    {match.scoreA} – {match.scoreB}
                    {match.wentToPenalties && (
                      <span className="block text-xs" style={{ color: '#6C4FF0' }}>
                        ({match.penaltyScoreA}–{match.penaltyScoreB} pens)
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-sm font-medium" style={{ color: '#4A4A6A' }}>vs</span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-1 justify-end">
                <span className="text-sm font-semibold text-right" style={{ color: bWon ? '#E8E8F0' : hasResult ? '#4A4A6A' : '#9090B8' }}>
                  {pB?.name ?? (match.slotB.seed ? `Seed ${match.slotB.seed}` : 'TBD')}
                </span>
                <PlayerBadge playerId={match.slotB.playerId} size={28} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
