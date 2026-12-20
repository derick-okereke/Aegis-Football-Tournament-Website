'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournament } from '@/hooks/useTournament';
import { deriveFullState } from '@/lib/tournament';
import { ArchivedSeason } from '@/lib/types';
import {
  hasSeasonOneLocalSave,
  importSeasonFromJson,
  importSeasonOneFromLocalStorage,
  loadAvailableArchivedSeasons,
} from '@/lib/archive';
import { StandingsTable, KnockoutList } from '@/components/table/StandingsTable';
import NextUpBanner from '@/components/bracket/NextUpBanner';
import SeasonSelector from '@/components/SeasonSelector';

type Tab = 'group' | 'knockout';

export default function TablePage() {
  const [activeTab, setActiveTab] = useState<Tab>('group');
  const { state, derived, hydrated, isConfigured, seasonNumber, lockAndArchiveSeason } = useTournament();
  const [selectedSeason, setSelectedSeason] = useState<number>(seasonNumber);

  const [archivedSeasons, setArchivedSeasons] = useState<ArchivedSeason[]>([]);
  const [hasS1Local, setHasS1Local] = useState(false);
  const [archiveNotice, setArchiveNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSelectedSeason(seasonNumber);
      void loadAvailableArchivedSeasons().then(setArchivedSeasons);
      setHasS1Local(hasSeasonOneLocalSave());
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
  const activeDerived = archivedTarget?.state
    ? deriveFullState(archivedTarget.state)
    : derived;
  const isReadOnly = selectedSeason !== seasonNumber;
  const hasSeason1Archived = archivedSeasons.some((s) => s.season === 1);

  function handleImportS1Local() {
    const imported = importSeasonOneFromLocalStorage();
    if (imported) {
      void loadAvailableArchivedSeasons().then(setArchivedSeasons);
      setSelectedSeason(1);
      setArchiveNotice('Season 1 imported into the archive.');
    } else {
      setArchiveNotice('Could not import Season 1 (ensure the Season 1 final is complete).');
    }
  }

  function handleJsonImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importSeasonFromJson(String(reader.result ?? ''), 1);
      if (result) {
        void loadAvailableArchivedSeasons().then(setArchivedSeasons);
        setSelectedSeason(result.season);
        setArchiveNotice(`Season ${result.season} imported from JSON.`);
      } else {
        setArchiveNotice('Invalid season JSON or incomplete final match.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleArchiveCurrent() {
    lockAndArchiveSeason();
    void loadAvailableArchivedSeasons().then(setArchivedSeasons);
    setArchiveNotice(`Season ${seasonNumber} locked & archived to Hall of Champions.`);
  }

  // If tournament hasn't been configured and viewing active season
  if (!isConfigured && !isReadOnly) {
    return (
      <div className="home-shell flex min-h-screen flex-col items-center justify-center px-5 pt-16 text-center">
        <div className="max-w-md rounded-xl border border-[#557890] bg-[#0c2a49] px-6 py-10 shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
            No tournament configured
          </p>
          <h2 className="mt-3 font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
            Select players first
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
            Head over to the Bracket page to choose who is present and start the group draw.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/bracket"
              className="home-primary inline-flex min-h-12 items-center justify-center rounded-md px-7 py-3 text-xs font-black uppercase tracking-[0.16em] transition-transform hover:translate-y-[-2px]"
            >
              Go to bracket <span className="ml-2 text-base" aria-hidden="true">↗</span>
            </Link>
            {archivedSeasons.length > 0 && (
              <div className="pt-2">
                <SeasonSelector
                  selectedSeason={selectedSeason}
                  archivedSeasons={archivedSeasons}
                  currentSeasonNumber={seasonNumber}
                  onSelectSeason={setSelectedSeason}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const sanctumCount = activeState.players.filter((p) => p.group === 'sanctum').length;
  const apexCount = activeState.players.filter((p) => p.group === 'apex').length;
  const zenithCount = activeState.players.filter((p) => p.group === 'zenith').length;

  return (
    <div className="home-shell min-h-screen pb-24 pt-16">
      <header className="relative isolate overflow-hidden border-b border-[#496f86]">
        <div className="home-stadium !h-full" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto flex max-w-5xl flex-col gap-6 px-5 pb-10 pt-12 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-12 sm:pt-14"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#a5ccdf]">
              The Aegis / {isReadOnly ? `Season ${selectedSeason} Archive` : 'Live Standings'}
            </p>
            <h1 className="mt-2 font-orbitron text-[clamp(2rem,5.5vw,3.75rem)] font-black uppercase leading-[1.06] text-white">
              Standings
            </h1>
            <p className="mt-3 text-sm text-[#c7dce9]">
              {activeState.players.length} Players · {sanctumCount} in Sanctum ·{' '}
              {apexCount} in Apex
              {zenithCount > 0 ? ` · ${zenithCount} in Zenith` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SeasonSelector
              selectedSeason={selectedSeason}
              archivedSeasons={archivedSeasons}
              currentSeasonNumber={seasonNumber}
              onSelectSeason={setSelectedSeason}
            />
            <Link
              href="/bracket"
              className="rounded-md bg-[#CA2A30] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#ad2028]"
            >
              Live Bracket ↗
            </Link>
          </div>
        </motion.div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
        {!isReadOnly && (
          <NextUpBanner
            groupMatches={activeState.groupMatches}
            resolvedKnockout={activeDerived.resolvedKnockout}
            championId={activeDerived.champion}
          />
        )}

        {/* Archive & Season 1 Import Controls */}
        {(!hasSeason1Archived || (derived.champion && !isReadOnly)) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2475AC]/60 bg-[#0d2c4c] px-4 py-3 text-xs">
            <span className="text-[#c7dce9]">
              {archiveNotice ?? 'Archive completed seasons or import Season 1 results into the Hall of Champions.'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {!hasSeason1Archived && hasS1Local && (
                <button
                  type="button"
                  onClick={handleImportS1Local}
                  className="rounded bg-[#CA2A30] px-3 py-1.5 font-bold uppercase tracking-[0.1em] text-white shadow-[0_4px_14px_rgba(202,42,48,0.24)] hover:bg-[#ad2028]"
                >
                  Import Season 1 Save
                </button>
              )}
              {!hasSeason1Archived && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleJsonImport}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded border border-[#557890] bg-[#031B36]/70 px-3 py-1.5 font-bold uppercase tracking-[0.1em] text-[#e1f0f8] hover:border-[#3DE0FC]"
                  >
                    Import Season JSON
                  </button>
                </>
              )}
              {derived.champion && !isReadOnly && !state.config.locked && (
                <button
                  type="button"
                  onClick={handleArchiveCurrent}
                  className="home-primary rounded px-3 py-1.5 font-black uppercase tracking-[0.1em]"
                >
                  Lock In & Archive Season {seasonNumber}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8 flex w-fit gap-1 rounded-xl border border-[#2475AC]/70 bg-[#0c2a49] p-1">
          {([
            { key: 'group', label: 'Group Stage' },
            { key: 'knockout', label: 'Knockout Stage' },
          ] as { key: Tab; label: string }[]).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative rounded-lg px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#3DE0FC] sm:px-6 ${
                activeTab === tab.key
                  ? 'text-[#031B36]'
                  : 'text-[#c7dce9] hover:text-white'
              }`}
            >
              {activeTab === tab.key && (
                <motion.div
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-lg bg-[#3DE0FC]"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'group' && (
            <motion.div
              key={`group-${selectedSeason}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {activeDerived.sanctumStandings.length > 0 && (
                <StandingsTable
                  groupName="Group Sanctum"
                  groupColor="#3DE0FC"
                  standings={activeDerived.sanctumStandings}
                  seedMap={activeDerived.seedMap}
                />
              )}
              {activeDerived.apexStandings.length > 0 && (
                <StandingsTable
                  groupName="Group Apex"
                  groupColor="#E977F5"
                  standings={activeDerived.apexStandings}
                  seedMap={activeDerived.seedMap}
                />
              )}
              {activeDerived.zenithStandings.length > 0 && (
                <StandingsTable
                  groupName="Group Zenith"
                  groupColor="#a5ccdf"
                  standings={activeDerived.zenithStandings}
                  seedMap={activeDerived.seedMap}
                />
              )}

              <p className="pt-2 text-center text-xs text-[#9fc6da]">
                PPG (Points Per Game) is the primary cross-group ranking metric. All{' '}
                {activeState.players.length} players advance to The Tribunal.
              </p>
            </motion.div>
          )}

          {activeTab === 'knockout' && (
            <motion.div
              key={`knockout-${selectedSeason}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <KnockoutList matches={activeDerived.resolvedKnockout} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}




