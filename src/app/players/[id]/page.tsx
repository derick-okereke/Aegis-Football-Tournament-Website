'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { getPlayer } from '@/lib/players';
import { useTournament } from '@/hooks/useTournament';
import { loadAvailableArchivedSeasons } from '@/lib/archive';
import { computePlayerCareer } from '@/lib/stats';
import { ArchivedSeason, TournamentState } from '@/lib/types';
import PlayerLineupCard from '@/components/PlayerLineupCard';
import PlayerBadge from '@/components/PlayerBadge';

export default function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, hydrated, isConfigured, seasonNumber } = useTournament();
  const [archivedSeasons, setArchivedSeasons] = useState<ArchivedSeason[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadAvailableArchivedSeasons().then(setArchivedSeasons);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const player = getPlayer(id);

  if (!hydrated) {
    return (
      <div className="home-shell flex min-h-screen items-center justify-center pt-16">
        <div className="shimmer-2 h-8 w-32 rounded-lg border border-[#2475AC]/40" />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="home-shell flex min-h-screen flex-col items-center justify-center px-5 pt-16 text-center">
        <div className="max-w-md rounded-xl border border-[#557890] bg-[#0c2a49] px-6 py-10">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
            Player Not Found
          </p>
          <h1 className="mt-3 font-orbitron text-2xl font-black uppercase text-white">
            Unknown Challenger
          </h1>
          <Link
            href="/bracket"
            className="home-primary mt-6 inline-flex min-h-11 items-center justify-center rounded-md px-6 py-2.5 text-xs font-black uppercase tracking-[0.15em]"
          >
            Back to bracket ↗
          </Link>
        </div>
      </div>
    );
  }

  const seasonEntries: { season: number; state: TournamentState }[] = [];
  for (const archived of archivedSeasons) {
    if (archived.state && archived.season !== seasonNumber) {
      seasonEntries.push({ season: archived.season, state: archived.state });
    }
  }
  if (isConfigured) {
    seasonEntries.push({ season: seasonNumber, state });
  }
  seasonEntries.sort((a, b) => b.season - a.season);

  const career = computePlayerCareer(id, seasonEntries);

  return (
    <div className="home-shell min-h-screen pb-24 pt-16">
      <header className="relative isolate overflow-hidden border-b border-[#496f86]">
        <div className="home-stadium !h-full" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-12 pt-12 sm:flex-row sm:items-center sm:px-8"
        >
          <div className="w-[165px] shrink-0 self-center sm:self-auto">
            <PlayerLineupCard player={player} selected={career.titlesWon > 0} />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              <PlayerBadge playerId={player.id} size={36} />
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#a5ccdf]">
                Club: {player.club}
              </p>
            </div>
            <h1 className="mt-3 font-orbitron text-[clamp(2.2rem,5vw,3.6rem)] font-black uppercase leading-none text-white">
              {player.name}
            </h1>
            <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
              <span className="rounded-full border border-[#3DE0FC]/50 bg-[#0d2c4c] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#3DE0FC]">
                {career.titlesWon} {career.titlesWon === 1 ? 'Title' : 'Titles'}
              </span>
              <span className="rounded-full border border-[#557890] bg-[#0d2c4c] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#e1f0f8]">
                {career.mp} Matches Played
              </span>
            </div>
          </div>
        </motion.div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-8">
        {/* Career Summary */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {[
            { label: 'Played', value: career.mp, color: 'text-white' },
            { label: 'Won', value: career.w, color: 'text-[#3DE0FC]' },
            { label: 'Drawn', value: career.d, color: 'text-[#c7dce9]' },
            { label: 'Lost', value: career.l, color: 'text-[#E977F5]' },
            { label: 'GF', value: career.gf, color: 'text-white' },
            { label: 'GA', value: career.ga, color: 'text-[#c7dce9]' },
            {
              label: 'GD',
              value: career.gd > 0 ? `+${career.gd}` : career.gd,
              color: career.gd > 0 ? 'text-[#3DE0FC]' : career.gd < 0 ? 'text-[#E977F5]' : 'text-white',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#557890] bg-[#0c2a49] px-4 py-4 text-center"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                {item.label}
              </p>
              <p className={`mt-1 font-orbitron text-2xl font-black ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Best Win & Heaviest Defeat */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#3DE0FC]">
              Best Win
            </p>
            {career.bestWin ? (
              <div className="mt-3 flex items-center justify-between gap-3">
                <Link
                  href={`/players/${career.bestWin.opponentId}`}
                  className="flex items-center gap-2.5 font-semibold text-white hover:text-[#3DE0FC]"
                >
                  <PlayerBadge playerId={career.bestWin.opponentId} size={30} />
                  <span>vs {getPlayer(career.bestWin.opponentId)?.name ?? career.bestWin.opponentId}</span>
                </Link>
                <div className="text-right">
                  <p className="font-orbitron text-xl font-black text-[#3DE0FC]">
                    {career.bestWin.scoreFor} – {career.bestWin.scoreAgainst}
                  </p>
                  <p className="text-[11px] text-[#9fc6da]">
                    S{career.bestWin.season} · {career.bestWin.label}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#c7dce9]">No wins recorded yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E977F5]">
              Heaviest Defeat
            </p>
            {career.heaviestDefeat ? (
              <div className="mt-3 flex items-center justify-between gap-3">
                <Link
                  href={`/players/${career.heaviestDefeat.opponentId}`}
                  className="flex items-center gap-2.5 font-semibold text-white hover:text-[#3DE0FC]"
                >
                  <PlayerBadge playerId={career.heaviestDefeat.opponentId} size={30} />
                  <span>vs {getPlayer(career.heaviestDefeat.opponentId)?.name ?? career.heaviestDefeat.opponentId}</span>
                </Link>
                <div className="text-right">
                  <p className="font-orbitron text-xl font-black text-[#E977F5]">
                    {career.heaviestDefeat.scoreFor} – {career.heaviestDefeat.scoreAgainst}
                  </p>
                  <p className="text-[11px] text-[#9fc6da]">
                    S{career.heaviestDefeat.season} · {career.heaviestDefeat.label}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#c7dce9]">No defeats recorded yet.</p>
            )}
          </div>
        </div>

        {/* Head-to-Head */}
        <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49]">
          <div className="flex items-center gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
            <div className="h-7 w-1.5 rounded-full bg-[#3DE0FC]" />
            <h2 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white">
              Head-to-Head Record
            </h2>
          </div>
          {career.headToHead.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-[#c7dce9]">
              No head-to-head matches played yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2475AC]/50 bg-[#031B36]/40 text-[11px] uppercase tracking-[0.12em] text-[#9fc6da]">
                    <th className="px-4 py-3 text-left font-bold">Opponent</th>
                    <th className="px-3 py-3 text-center font-bold">MP</th>
                    <th className="px-3 py-3 text-center font-bold">W</th>
                    <th className="px-3 py-3 text-center font-bold">D</th>
                    <th className="px-3 py-3 text-center font-bold">L</th>
                    <th className="px-3 py-3 text-center font-bold">GF–GA</th>
                  </tr>
                </thead>
                <tbody>
                  {career.headToHead.map((row) => {
                    const opp = getPlayer(row.opponentId);
                    return (
                      <tr
                        key={row.opponentId}
                        className="border-b border-[#2475AC]/30 transition-colors hover:bg-[#153C6A]/55"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/players/${row.opponentId}`}
                            className="flex items-center gap-2.5 font-semibold text-white hover:text-[#3DE0FC]"
                          >
                            <PlayerBadge playerId={row.opponentId} size={28} />
                            <span>{opp?.name ?? row.opponentId}</span>
                          </Link>
                        </td>
                        <td className="px-3 py-3 text-center text-[#c7dce9]">{row.mp}</td>
                        <td className="px-3 py-3 text-center font-bold text-[#3DE0FC]">{row.w}</td>
                        <td className="px-3 py-3 text-center text-[#c7dce9]">{row.d}</td>
                        <td className="px-3 py-3 text-center font-bold text-[#E977F5]">{row.l}</td>
                        <td className="px-3 py-3 text-center font-orbitron text-xs text-white">
                          {row.gf}–{row.ga}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Per-season mini table */}
        {career.seasons.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49]">
            <div className="flex items-center gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
              <div className="h-7 w-1.5 rounded-full bg-[#E977F5]" />
              <h2 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white">
                Season History
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2475AC]/50 bg-[#031B36]/40 text-[11px] uppercase tracking-[0.12em] text-[#9fc6da]">
                    <th className="px-4 py-3 text-left font-bold">Season</th>
                    <th className="px-4 py-3 text-left font-bold">Group</th>
                    <th className="px-3 py-3 text-center font-bold">MP</th>
                    <th className="px-3 py-3 text-center font-bold">W</th>
                    <th className="px-3 py-3 text-center font-bold">D</th>
                    <th className="px-3 py-3 text-center font-bold">L</th>
                    <th className="px-3 py-3 text-center font-bold">GD</th>
                  </tr>
                </thead>
                <tbody>
                  {career.seasons.map((s) => (
                    <tr
                      key={s.season}
                      className="border-b border-[#2475AC]/30 hover:bg-[#153C6A]/55"
                    >
                      <td className="px-4 py-3 font-orbitron text-xs font-bold text-white">
                        Season {s.season}
                        {s.isChampion && (
                          <span className="ml-2 rounded-full border border-[#E977F5]/60 bg-[#E977F5]/15 px-2 py-0.5 text-[10px] text-[#E977F5]">
                            Champion
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#c7dce9]">{s.group}</td>
                      <td className="px-3 py-3 text-center text-[#c7dce9]">{s.mp}</td>
                      <td className="px-3 py-3 text-center font-bold text-[#3DE0FC]">{s.w}</td>
                      <td className="px-3 py-3 text-center text-[#c7dce9]">{s.d}</td>
                      <td className="px-3 py-3 text-center font-bold text-[#E977F5]">{s.l}</td>
                      <td className="px-3 py-3 text-center font-semibold text-white">
                        {s.gd > 0 ? `+${s.gd}` : s.gd}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
