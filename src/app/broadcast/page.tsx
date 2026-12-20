'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { loadState } from '@/lib/storage';
import { deriveFullState } from '@/lib/tournament';
import { getPlayer } from '@/lib/players';
import { getCompletedFixtures } from '@/lib/stats';
import { TournamentState } from '@/lib/types';
import PlayerBadge from '@/components/PlayerBadge';

const GROUP_LABELS: Record<string, string> = {
  sanctum: 'Group Sanctum',
  apex: 'Group Apex',
  zenith: 'Group Zenith',
};

export default function BroadcastPage() {
  const [state, setState] = useState<TournamentState | null>(null);

  useEffect(() => {
    const sync = () => setState(loadState());
    const frame = requestAnimationFrame(sync);
    const onStorage = () => sync();
    window.addEventListener('storage', onStorage);
    const interval = setInterval(sync, 2000);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, []);

  if (!state) {
    return (
      <div className="home-shell flex min-h-screen items-center justify-center">
        <div className="shimmer-2 h-10 w-40 rounded-lg" />
      </div>
    );
  }

  const derived = deriveFullState(state);
  const completed = getCompletedFixtures(state);
  const latest = completed[completed.length - 1] ?? null;

  const nextGroup = state.groupMatches.find((m) => m.scoreA === null || m.scoreB === null);
  const nextKo = !nextGroup
    ? derived.resolvedKnockout.find(
        (m) => m.winnerId === null && m.slotA.playerId && m.slotB.playerId
      )
    : undefined;

  const nextLabel = nextGroup
    ? GROUP_LABELS[nextGroup.group] ?? nextGroup.group
    : nextKo?.label ?? null;
  const nextA = nextGroup ? nextGroup.playerAId : nextKo?.slotA.playerId ?? null;
  const nextB = nextGroup ? nextGroup.playerBId : nextKo?.slotB.playerId ?? null;
  const nextRule = nextGroup?.ruleLabel ?? nextKo?.ruleLabel;

  return (
    <div className="home-shell relative flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12">
      <div className="home-stadium !h-48 opacity-65" aria-hidden="true" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#2475AC]/60 pb-5">
        <div className="flex items-center gap-4">
          <Image src="/aegis-logo.png" alt="The Aegis" width={48} height={48} className="h-12 w-12 object-contain" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#3DE0FC]">
              Broadcast Feed · Season 02
            </p>
            <h1 className="font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
              The Aegis
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#E977F5]/60 bg-[#0d2c4c] px-4 py-1.5">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#E977F5]" />
          <span className="font-orbitron text-xs font-black uppercase tracking-[0.18em] text-[#E977F5]">
            Live
          </span>
        </div>
      </div>

      {/* Main Grid: Featured Scoreboard + Standings */}
      <div className="relative z-10 my-8 grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
        {/* Left: Featured Scoreboard & Next Up */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#557890] bg-[#0c2a49]/95 p-6 shadow-[0_20px_50px_rgba(0,9,22,0.5)] sm:p-10">
            {latest ? (
              <>
                <p className="text-center text-xs font-bold uppercase tracking-[0.28em] text-[#3DE0FC]">
                  Latest Result · {latest.label}
                </p>
                <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <PlayerBadge playerId={latest.playerAId} size={84} />
                    <p className="font-orbitron text-xl font-black uppercase text-white sm:text-2xl">
                      {getPlayer(latest.playerAId)?.name ?? latest.playerAId}
                    </p>
                  </div>
                  <div className="font-orbitron text-5xl font-black text-[#3DE0FC] sm:text-7xl">
                    {latest.scoreA} – {latest.scoreB}
                  </div>
                  <div className="flex flex-col items-center gap-3 text-center">
                    <PlayerBadge playerId={latest.playerBId} size={84} />
                    <p className="font-orbitron text-xl font-black uppercase text-white sm:text-2xl">
                      {getPlayer(latest.playerBId)?.name ?? latest.playerBId}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-10 text-center">
                <p className="font-orbitron text-2xl font-black uppercase text-white">
                  Awaiting Kickoff
                </p>
                <p className="mt-2 text-sm text-[#c7dce9]">
                  Scores will appear automatically as matches finish.
                </p>
              </div>
            )}
          </div>

          {nextLabel && nextA && nextB && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#2475AC] bg-[#0d2c4c] px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
                  Up Next · <span className="text-[#3DE0FC]">{nextLabel}</span>
                </p>
                {nextRule && (
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-[#E977F5]">
                    Rule: {nextRule}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 font-orbitron text-lg font-black uppercase text-white">
                <span>{getPlayer(nextA)?.name ?? nextA}</span>
                <span className="text-[#E977F5]">VS</span>
                <span>{getPlayer(nextB)?.name ?? nextB}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Compact Live Standings */}
        <div className="space-y-4">
          {[
            { name: 'Group Sanctum', rows: derived.sanctumStandings, color: '#3DE0FC' },
            { name: 'Group Apex', rows: derived.apexStandings, color: '#E977F5' },
            { name: 'Group Zenith', rows: derived.zenithStandings, color: '#a5ccdf' },
          ]
            .filter((g) => g.rows.length > 0)
            .map((group) => (
              <div
                key={group.name}
                className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49]/95"
              >
                <div className="flex items-center gap-2.5 border-b border-[#2475AC]/50 bg-[#0d2c4c] px-4 py-2.5">
                  <span className="h-4 w-1 rounded-full" style={{ background: group.color }} />
                  <h2 className="font-orbitron text-xs font-black uppercase tracking-[0.16em] text-white">
                    {group.name}
                  </h2>
                </div>
                <div className="divide-y divide-[#2475AC]/30">
                  {group.rows.map((row, idx) => (
                    <div
                      key={row.playerId}
                      className="flex items-center justify-between px-4 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 text-xs font-bold text-[#9fc6da]">{idx + 1}</span>
                        <span className="font-semibold text-white">
                          {getPlayer(row.playerId)?.name ?? row.playerId}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 font-orbitron text-xs">
                        <span className="text-[#c7dce9]">{row.mp}MP</span>
                        <span className="font-bold text-[#3DE0FC]">{row.pts} PTS</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Bottom Ticker */}
      <div className="relative z-10 overflow-hidden rounded-lg border border-[#2475AC]/60 bg-[#0d2c4c] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-bold uppercase tracking-[0.14em] text-[#c7dce9]">
          <span className="text-[#3DE0FC]">Recent Results:</span>
          {completed.length > 0 ? (
            completed.slice(-6).reverse().map((f) => (
              <span key={f.id}>
                {getPlayer(f.playerAId)?.name ?? f.playerAId} {f.scoreA}–{f.scoreB}{' '}
                {getPlayer(f.playerBId)?.name ?? f.playerBId}
              </span>
            ))
          ) : (
            <span>No completed matches yet</span>
          )}
        </div>
      </div>
    </div>
  );
}
