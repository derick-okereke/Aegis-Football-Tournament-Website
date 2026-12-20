'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTournament } from '@/hooks/useTournament';
import { getPlayer } from '@/lib/players';
import { ArchivedSeason } from '@/lib/types';
import { loadAvailableArchivedSeasons } from '@/lib/archive';
import { computeSeasonStats } from '@/lib/stats';
import PlayerBadge from '@/components/PlayerBadge';
import SeasonSelector from '@/components/SeasonSelector';

export default function StatsPage() {
  const { state, hydrated, isConfigured, seasonNumber } = useTournament();
  const [archivedSeasons, setArchivedSeasons] = useState<ArchivedSeason[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number>(seasonNumber);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSelectedSeason(seasonNumber);
      void loadAvailableArchivedSeasons().then(setArchivedSeasons);
    });
    return () => cancelAnimationFrame(frame);
  }, [seasonNumber]);

  if (!hydrated) {
    return (
      <div className="home-shell flex min-h-screen items-center justify-center pt-16">
        <div className="shimmer-2 h-8 w-32 rounded-lg border border-[#2475AC]/40" />
      </div>
    );
  }

  const archivedTarget =
    selectedSeason !== seasonNumber
      ? archivedSeasons.find((s) => s.season === selectedSeason)
      : undefined;
  const activeState = archivedTarget?.state ?? state;
  const isReadOnly = selectedSeason !== seasonNumber;

  const stats = computeSeasonStats(activeState);
  const topScorer = stats.goldenBoot[0];
  const topDefense = stats.bestDefense[0];
  const topUnbeaten = stats.unbeatenLeaders[0];
  const topScorerPlayer = topScorer ? getPlayer(topScorer.playerId) : null;
  const topDefensePlayer = topDefense ? getPlayer(topDefense.playerId) : null;
  const topUnbeatenPlayer = topUnbeaten ? getPlayer(topUnbeaten.playerId) : null;

  return (
    <div className="home-shell min-h-screen pb-24 pt-16">
      <header className="relative isolate overflow-hidden border-b border-[#496f86]">
        <div className="home-stadium !h-full" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto flex max-w-6xl flex-col gap-6 px-5 pb-10 pt-12 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-12 sm:pt-14"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#a5ccdf]">
              The Aegis / Analytics
            </p>
            <h1 className="mt-2 font-orbitron text-[clamp(2rem,5.5vw,3.75rem)] font-black uppercase leading-[1.06] text-white">
              Stats Hub
            </h1>
            <p className="mt-3 text-sm text-[#c7dce9]">
              {isReadOnly
                ? `Season ${selectedSeason} archive · ${stats.totalMatchesPlayed} matches recorded`
                : isConfigured
                ? `${activeState.players.length} challengers · ${stats.totalMatchesPlayed} matches played`
                : 'Live tournament analytics derived from match results.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SeasonSelector
              selectedSeason={selectedSeason}
              archivedSeasons={archivedSeasons}
              currentSeasonNumber={seasonNumber}
              onSelectSeason={setSelectedSeason}
            />
            <Link
              href="/bracket"
              className="rounded-md border border-[#557890] bg-[#0d2c4c]/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#e1f0f8] transition-colors hover:border-[#3DE0FC] hover:text-white"
            >
              Bracket ↗
            </Link>
          </div>
        </motion.div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-8">
        {stats.totalMatchesPlayed === 0 ? (
          <div className="rounded-xl border border-[#557890] bg-[#0c2a49] px-6 py-14 text-center shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
            <div className="relative mx-auto mb-5 h-24 w-24 opacity-85">
              <Image
                src="/home/golden-boot-award.png"
                alt="Golden Boot"
                fill
                className="object-contain"
                sizes="96px"
              />
            </div>
            <p className="font-orbitron text-lg font-bold uppercase text-white">
              No matches played yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#c7dce9]">
              {isConfigured
                ? 'Enter results on the bracket page to unlock Golden Boot, Best Defense, biggest wins, and form guides.'
                : 'Select the squad and start the tournament on the bracket page to begin tracking stats.'}
            </p>
            <Link
              href="/bracket"
              className="home-primary mt-6 inline-flex min-h-11 items-center justify-center rounded-md px-6 py-2.5 text-xs font-black uppercase tracking-[0.15em]"
            >
              Go to bracket ↗
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Highlight Cards */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Golden Boot */}
              {topScorer && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative overflow-hidden rounded-xl border border-[#3DE0FC]/55 bg-[#0c2a49] p-5 shadow-[0_14px_28px_rgba(0,9,22,0.36)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#3DE0FC]">
                        Golden Boot
                      </p>
                      <Link
                        href={`/players/${topScorer.playerId}`}
                        className="mt-2 block font-orbitron text-xl font-black uppercase text-white transition-colors hover:text-[#3DE0FC]"
                      >
                        {topScorerPlayer?.name ?? topScorer.playerId}
                      </Link>
                      <p className="mt-1 text-sm text-[#c7dce9]">
                        <span className="font-orbitron text-2xl font-black text-white">
                          {topScorer.gf}
                        </span>{' '}
                        goals in {topScorer.mp} {topScorer.mp === 1 ? 'match' : 'matches'}
                      </p>
                    </div>
                    <div className="relative h-20 w-20 shrink-0">
                      <Image
                        src="/home/golden-boot-award.png"
                        alt="Golden Boot trophy"
                        fill
                        className="object-contain drop-shadow-[0_8px_16px_rgba(0,10,23,0.45)]"
                        sizes="80px"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-[#2475AC]/45 pt-3">
                    <Link href={`/players/${topScorer.playerId}`} className="flex items-center gap-2 text-xs font-semibold text-[#9fc6da] hover:text-white">
                      <PlayerBadge playerId={topScorer.playerId} size={24} />
                      <span>View player profile →</span>
                    </Link>
                  </div>
                </motion.div>
              )}

              {/* Best Defense */}
              {topDefense && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5 shadow-[0_14px_28px_rgba(0,9,22,0.36)]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
                    Best Defense
                  </p>
                  <div className="mt-3 flex items-center gap-3.5">
                    <Link href={`/players/${topDefense.playerId}`}>
                      <PlayerBadge playerId={topDefense.playerId} size={46} />
                    </Link>
                    <div>
                      <Link
                        href={`/players/${topDefense.playerId}`}
                        className="font-orbitron text-xl font-black uppercase text-white transition-colors hover:text-[#3DE0FC]"
                      >
                        {topDefensePlayer?.name ?? topDefense.playerId}
                      </Link>
                      <p className="mt-1 text-sm text-[#c7dce9]">
                        <span className="font-orbitron text-xl font-black text-[#3DE0FC]">
                          {topDefense.ga}
                        </span>{' '}
                        conceded ({(topDefense.ga / topDefense.mp).toFixed(2)}/match)
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Unbeaten Run */}
              {topUnbeaten && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5 shadow-[0_14px_28px_rgba(0,9,22,0.36)]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E977F5]">
                    Unbeaten Run
                  </p>
                  <div className="mt-3 flex items-center gap-3.5">
                    <Link href={`/players/${topUnbeaten.playerId}`}>
                      <PlayerBadge playerId={topUnbeaten.playerId} size={46} />
                    </Link>
                    <div>
                      <Link
                        href={`/players/${topUnbeaten.playerId}`}
                        className="font-orbitron text-xl font-black uppercase text-white transition-colors hover:text-[#3DE0FC]"
                      >
                        {topUnbeatenPlayer?.name ?? topUnbeaten.playerId}
                      </Link>
                      <p className="mt-1 text-sm text-[#c7dce9]">
                        <span className="font-orbitron text-xl font-black text-[#E977F5]">
                          {topUnbeaten.longestUnbeaten}
                        </span>{' '}
                        match streak
                        {topUnbeaten.currentUnbeaten > 0
                          ? ` (${topUnbeaten.currentUnbeaten} active)`
                          : ''}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Match Records */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {stats.biggestWin && (
                <div className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
                    Biggest Win · {stats.biggestWin.matchLabel}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <Link
                      href={`/players/${stats.biggestWin.winnerId}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-[#3DE0FC]"
                    >
                      <PlayerBadge playerId={stats.biggestWin.winnerId} size={32} />
                      <span className="truncate font-bold text-white">
                        {getPlayer(stats.biggestWin.winnerId)?.name ?? stats.biggestWin.winnerId}
                      </span>
                    </Link>
                    <span className="flex-shrink-0 font-orbitron text-xl font-black text-[#3DE0FC]">
                      {stats.biggestWin.scoreWinner} – {stats.biggestWin.scoreLoser}
                    </span>
                    <Link
                      href={`/players/${stats.biggestWin.loserId}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-[#3DE0FC]"
                    >
                      <span className="truncate text-sm text-[#c7dce9]">
                        {getPlayer(stats.biggestWin.loserId)?.name ?? stats.biggestWin.loserId}
                      </span>
                      <PlayerBadge playerId={stats.biggestWin.loserId} size={32} dimmed />
                    </Link>
                  </div>
                </div>
              )}

              {stats.highestScoringMatch && (
                <div className="rounded-xl border border-[#557890] bg-[#0c2a49] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
                    Highest-Scoring Match · {stats.highestScoringMatch.totalGoals} Goals
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <Link
                      href={`/players/${stats.highestScoringMatch.playerAId}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-[#3DE0FC]"
                    >
                      <PlayerBadge playerId={stats.highestScoringMatch.playerAId} size={32} />
                      <span className="truncate font-bold text-white">
                        {getPlayer(stats.highestScoringMatch.playerAId)?.name ??
                          stats.highestScoringMatch.playerAId}
                      </span>
                    </Link>
                    <span className="flex-shrink-0 font-orbitron text-xl font-black text-[#E977F5]">
                      {stats.highestScoringMatch.scoreA} – {stats.highestScoringMatch.scoreB}
                    </span>
                    <Link
                      href={`/players/${stats.highestScoringMatch.playerBId}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-[#3DE0FC]"
                    >
                      <span className="truncate font-bold text-white">
                        {getPlayer(stats.highestScoringMatch.playerBId)?.name ??
                          stats.highestScoringMatch.playerBId}
                      </span>
                      <PlayerBadge playerId={stats.highestScoringMatch.playerBId} size={32} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Form Guide */}
            <div className="overflow-hidden rounded-xl border border-[#557890] bg-[#0c2a49]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2475AC]/60 bg-[#0d2c4c] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-7 w-1.5 rounded-full bg-[#3DE0FC]" />
                  <h2 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white">
                    Form Guide (Last 5)
                  </h2>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c7dce9]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3DE0FC]" /> Win
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#2475AC]" /> Draw
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E977F5]" /> Loss
                  </span>
                </div>
              </div>

              <div className="divide-y divide-[#2475AC]/30">
                {stats.goldenBoot.map((row) => {
                  const player = getPlayer(row.playerId);
                  return (
                    <div
                      key={row.playerId}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#153C6A]/50"
                    >
                      <Link
                        href={`/players/${row.playerId}`}
                        className="flex items-center gap-3 hover:text-[#3DE0FC]"
                      >
                        <PlayerBadge playerId={row.playerId} size={30} />
                        <span className="font-semibold text-white">
                          {player?.name ?? row.playerId}
                        </span>
                      </Link>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-[#c7dce9]">
                          {row.gf} GF · {row.ga} GA
                        </span>
                        <div className="flex items-center gap-1.5">
                          {row.form.map((res, idx) => (
                            <span
                              key={idx}
                              title={res === 'W' ? 'Win' : res === 'D' ? 'Draw' : 'Loss'}
                              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-black ${
                                res === 'W'
                                  ? 'bg-[#3DE0FC] text-[#031B36]'
                                  : res === 'D'
                                  ? 'bg-[#2475AC] text-white'
                                  : 'bg-[#E977F5] text-[#031B36]'
                              }`}
                            >
                              {res}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
