'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, LayoutGroup } from 'framer-motion';
import { useTournament } from '@/hooks/useTournament';
import { useSound } from '@/components/SoundProvider';
import GroupTable from '@/components/bracket/GroupTable';
import KnockoutTree from '@/components/bracket/KnockoutTree';
import NextUpBanner from '@/components/bracket/NextUpBanner';
import PlayerSelectScreen from '@/components/bracket/PlayerSelectScreen';
import VsSplashModal, { VsSplashTarget } from '@/components/match/VsSplashModal';
import ShareResultModal, { ShareMatchData } from '@/components/match/ShareResultModal';
import DrawCeremonyModal from '@/components/ceremonies/DrawCeremonyModal';
import TournamentLifecycleModal from '@/components/bracket/TournamentLifecycleModal';

export default function BracketPage() {
  const router = useRouter();
  const {
    state,
    hostMode,
    liveStatus,
    derived,
    hydrated,
    isConfigured,
    isLocked,
    seasonNumber,
    configureTournament,
    updateGroupMatch,
    resetGroupMatch,
    updateKnockoutMatch,
    resetKnockoutMatch,
    reset,
    startNextSeason,
    restoreDiscardedBackup,
    lockAndArchiveSeason,
    markDrawCeremonyCompleted,
  } = useTournament();
  const { playSound } = useSound();
  const [vsTarget, setVsTarget] = useState<VsSplashTarget | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareMatchData | null>(null);
  const [replayDraw, setReplayDraw] = useState(false);
  const [lifecycleOpen, setLifecycleOpen] = useState(false);

  const handleGroupScore = useCallback(
    (matchId: string, scoreA: number, scoreB: number) => {
      playSound('major-button');
      updateGroupMatch(matchId, scoreA, scoreB);
    },
    [updateGroupMatch, playSound]
  );

  const handleKnockoutScore = useCallback(
    (
      matchId: string,
      scoreA: number,
      scoreB: number,
      penalties?: { went: boolean; scoreA: number; scoreB: number }
    ) => {
      const match = derived.resolvedKnockout.find((m) => m.id === matchId);
      if (!match) return;

      let winnerId: string | null = null;
      if (penalties?.went) {
        winnerId =
          penalties.scoreA > penalties.scoreB
            ? match.slotA.playerId
            : match.slotB.playerId;
      } else {
        if (scoreA > scoreB) winnerId = match.slotA.playerId;
        else if (scoreB > scoreA) winnerId = match.slotB.playerId;
      }

      playSound('major-button');
      updateKnockoutMatch(matchId, {
        scoreA,
        scoreB,
        wentToPenalties: penalties?.went ?? false,
        penaltyScoreA: penalties?.scoreA ?? null,
        penaltyScoreB: penalties?.scoreB ?? null,
        winnerId,
      });

      if (matchId === 'final' && winnerId) {
        setTimeout(() => router.push('/champion'), 600);
      }
    },
    [derived.resolvedKnockout, updateKnockoutMatch, router, playSound]
  );

  if (!hydrated) {
    return (
      <div className="home-shell flex min-h-screen items-center justify-center pt-16">
        <div className="shimmer-2 h-8 w-32 rounded-lg border border-[#2475AC]/40" />
      </div>
    );
  }

  // Show player selection screen when tournament hasn't been configured
  if (!isConfigured) {
    if (!hostMode) return <div className="home-shell flex min-h-screen items-center justify-center px-6 pt-16 text-center"><p className="max-w-md text-[#c7dce9]">The host is setting up this tournament. This page will update when the live draw is ready.</p></div>;
    return (
      <PlayerSelectScreen
        onConfirm={configureTournament}
        onRestoreBackup={restoreDiscardedBackup}
      />
    );
  }

  const sanctumMatches = state.groupMatches.filter((m) => m.group === 'sanctum');
  const apexMatches = state.groupMatches.filter((m) => m.group === 'apex');
  const zenithMatches = state.groupMatches.filter((m) => m.group === 'zenith');
  const sanctumPlayers = state.players.filter((p) => p.group === 'sanctum');
  const apexPlayers = state.players.filter((p) => p.group === 'apex');
  const zenithPlayers = state.players.filter((p) => p.group === 'zenith');

  const showDrawCeremony = hostMode && (replayDraw || !state.config.drawCeremonyCompleted);

  return (
    <div className="home-shell min-h-screen pb-24 pt-16">
      <header className="relative isolate overflow-hidden border-b border-[#496f86]">
        <div className="home-stadium !h-full" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-10 pt-12 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-12 sm:pt-14"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#a5ccdf]">
              The Aegis / Season {String(seasonNumber).padStart(2, '0')} Bracket
            </p>
            <h1 className="mt-2 font-orbitron text-[clamp(2rem,5.5vw,3.75rem)] font-black uppercase leading-[1.06] text-white">
              Tournament Draw
            </h1>
            <p className="mt-3 text-sm text-[#c7dce9]">
              {state.players.length} Players · {sanctumPlayers.length} in Sanctum ·{' '}
              {apexPlayers.length} in Apex
              {zenithPlayers.length > 0 ? ` · ${zenithPlayers.length} in Zenith` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/broadcast"
              className="rounded-md bg-[#CA2A30] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#ad2028]"
            >
              Broadcast ↗
            </Link>
            <button
              type="button"
              onClick={() => setReplayDraw(true)}
              disabled={!hostMode}
              className="home-primary rounded-md px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors disabled:hidden"
            >
              Draw Reveal
            </button>
            <Link
              href="/table"
              className="home-primary rounded-md px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors"
            >
              Standings ↗
            </Link>
            <button
              type="button"
              onClick={() => setLifecycleOpen(true)}
              disabled={!hostMode}
              className={`rounded-md px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                isLocked
                  ? 'home-primary'
                  : 'home-primary'
              }`}
            >
              {isLocked ? `Start Season ${seasonNumber + 1} ↗` : '↺ Change Players'}
            </button>
          </div>
        </motion.div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        {liveStatus !== 'live' && <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${liveStatus === 'error' ? 'border-[#E977F5]/70 bg-[#733E85]/20 text-white' : 'border-[#2475AC]/60 bg-[#153C6A]/70 text-[#c7dce9]'}`}>
          <span>{liveStatus === 'error' ? 'Live sync needs attention. A version conflict may mean another device has newer results.' : liveStatus === 'reconnecting' || liveStatus === 'connecting' ? 'Reconnecting… Latest results will load when the connection returns.' : 'Live sync is offline. Changes are saved on this device.'}</span>
          {liveStatus === 'error' && <button type="button" onClick={() => { localStorage.removeItem(`aegis-pending-live-season-${seasonNumber}`); window.location.reload(); }} className="font-bold text-[#3DE0FC] underline">Load latest version</button>}
        </div>}
        {isLocked ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3DE0FC]/60 bg-[#0d2c4c] px-5 py-3.5 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3DE0FC]" aria-hidden="true" />
              <span className="font-bold uppercase tracking-[0.16em] text-white">
                Season {seasonNumber} Locked · Archived to Hall of Champions
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLifecycleOpen(true)}
              disabled={!hostMode}
              className="home-primary rounded-md px-4 py-2 font-black uppercase tracking-[0.14em]"
            >
              Start Season {seasonNumber + 1} ↗
            </button>
          </div>
        ) : derived.champion ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E977F5]/65 bg-[#0d2c4c] px-5 py-3.5 text-xs">
            <span className="font-semibold text-[#e1f0f8]">
              Season {seasonNumber} has a champion! Lock it in to archive it to the Hall of Champions and prevent accidental edits.
            </span>
            <button
              type="button"
              onClick={() => setLifecycleOpen(true)}
              disabled={!hostMode}
              className="home-primary rounded-md px-4 py-2 font-black uppercase tracking-[0.14em]"
            >
              Lock In Season {seasonNumber}
            </button>
          </div>
        ) : null}

        <NextUpBanner
          groupMatches={state.groupMatches}
          resolvedKnockout={derived.resolvedKnockout}
          championId={derived.champion}
          onStartMatch={!isLocked && hostMode ? (target) => setVsTarget(target) : undefined}
        />

        <LayoutGroup>
          {/* Group Stage — only show if there are group matches */}
          {state.groupMatches.length > 0 && (
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-4">
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
                  Phase 1 — Group Stage
                </p>
                <div className="h-px flex-1 bg-[#2475AC]/55" />
              </div>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {sanctumMatches.length > 0 && (
                  <GroupTable
                    groupName="Group Sanctum"
                    groupColor="#3DE0FC"
                    standings={derived.sanctumStandings}
                    matches={sanctumMatches}
                    seedMap={derived.seedMap}
                    onScoreSubmit={handleGroupScore}
                    onResetScore={resetGroupMatch}
                    onShareMatch={(data) => setShareTarget(data)}
                  readOnly={isLocked || !hostMode}
                  />
                )}
                {apexMatches.length > 0 && (
                  <GroupTable
                    groupName="Group Apex"
                    groupColor="#E977F5"
                    standings={derived.apexStandings}
                    matches={apexMatches}
                    seedMap={derived.seedMap}
                    onScoreSubmit={handleGroupScore}
                    onResetScore={resetGroupMatch}
                    onShareMatch={(data) => setShareTarget(data)}
                  readOnly={isLocked || !hostMode}
                  />
                )}
                {zenithMatches.length > 0 && (
                  <GroupTable
                    groupName="Group Zenith"
                    groupColor="#a5ccdf"
                    standings={derived.zenithStandings}
                    matches={zenithMatches}
                    seedMap={derived.seedMap}
                    onScoreSubmit={handleGroupScore}
                    onResetScore={resetGroupMatch}
                    onShareMatch={(data) => setShareTarget(data)}
                  readOnly={isLocked || !hostMode}
                  />
                )}
              </div>
            </section>
          )}

          {/* Seeding notice */}
          {state.groupMatches.length > 0 && !derived.seedMap && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-8 rounded-xl border border-[#2475AC]/70 bg-[#0d2c4c] px-6 py-4 text-center text-sm text-[#c7dce9]"
            >
              Complete all group stage matches to unlock The Tribunal bracket.
            </motion.div>
          )}

          {/* Knockout Stage */}
          <section>
            <div className="mb-6 flex items-center gap-4">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
                Phase 2 — The Tribunal
              </p>
              <div className="h-px flex-1 bg-[#2475AC]/55" />
            </div>
            <KnockoutTree
              matches={derived.resolvedKnockout}
              onScoreSubmit={handleKnockoutScore}
              onResetScore={resetKnockoutMatch}
              onShareMatch={(data) => setShareTarget(data)}
              readOnly={isLocked || !hostMode}
            />
          </section>
        </LayoutGroup>
      </div>

      <DrawCeremonyModal
        open={showDrawCeremony}
        players={state.players}
        onComplete={() => {
          setReplayDraw(false);
          markDrawCeremonyCompleted();
        }}
      />
      <VsSplashModal
        target={vsTarget}
        state={state}
        onClose={() => setVsTarget(null)}
      />
      <ShareResultModal
        match={shareTarget}
        onClose={() => setShareTarget(null)}
      />
      <TournamentLifecycleModal
        open={lifecycleOpen}
        state={state}
        seasonNumber={seasonNumber}
        championId={derived.champion}
        isLocked={isLocked}
        onClose={() => setLifecycleOpen(false)}
        onLockAndArchive={() => {
          lockAndArchiveSeason();
          setLifecycleOpen(false);
        }}
        onDiscardAndReset={async (saveBackup) => {
          const result = await reset(saveBackup);
          if (result.ok) {
            setLifecycleOpen(false);
            return null;
          }
          return result.error ?? 'Could not reset tournament.';
        }}
        onStartNextSeason={async () => {
          const result = await startNextSeason();
          if (result.ok) {
            setLifecycleOpen(false);
            return null;
          }
          return result.error ?? 'Could not start the next season.';
        }}
      />
    </div>
  );
}


