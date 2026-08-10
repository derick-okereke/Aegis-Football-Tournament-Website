'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, LayoutGroup } from 'framer-motion';
import { useTournament } from '@/hooks/useTournament';
import { useSound } from '@/components/SoundProvider';
import GroupTable from '@/components/bracket/GroupTable';
import KnockoutTree from '@/components/bracket/KnockoutTree';
import PlayerSelectScreen from '@/components/bracket/PlayerSelectScreen';

export default function BracketPage() {
  const router = useRouter();
  const {
    state,
    derived,
    hydrated,
    isConfigured,
    configureTournament,
    updateGroupMatch,
    resetGroupMatch,
    updateKnockoutMatch,
    resetKnockoutMatch,
    reset,
  } = useTournament();
  const { playSound } = useSound();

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
      <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 80 }}>
        <div className="shimmer w-32 h-8 rounded-lg" />
      </div>
    );
  }

  // Show player selection screen when tournament hasn't been configured
  if (!isConfigured) {
    return <PlayerSelectScreen onConfirm={configureTournament} />;
  }

  const sanctumMatches = state.groupMatches.filter((m) => m.group === 'sanctum');
  const apexMatches = state.groupMatches.filter((m) => m.group === 'apex');
  const sanctumPlayers = state.players.filter((p) => p.group === 'sanctum');
  const apexPlayers = state.players.filter((p) => p.group === 'apex');

  return (
    <div className="min-h-screen px-4 pb-16" style={{ paddingTop: 96 }}>
      <div className="max-w-7xl mx-auto">

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-end justify-between"
        >
          <div>
            <p className="text-xs tracking-widest mb-1" style={{ color: '#4A4A6A', letterSpacing: '0.2em' }}>
              LIVE BRACKET
            </p>
            <h1
              className="text-4xl font-black tracking-widest gold-gradient"
              style={{ fontFamily: 'var(--font-rajdhani), sans-serif' }}
            >
              THE AEGIS
            </h1>
            <p className="text-xs mt-1" style={{ color: '#4A4A6A' }}>
              {state.players.length} Players · {sanctumPlayers.length} in Sanctum · {apexPlayers.length} in Apex
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={reset}
              className="text-xs px-4 py-2 rounded-lg transition-colors"
              style={{ color: '#4A4A6A', background: 'rgba(74,74,106,0.15)', border: '1px solid rgba(74,74,106,0.3)' }}
            >
              ↺ Change Players
            </button>
          </div>
        </motion.div>

        <LayoutGroup>
          {/* Group Stage — only show if there are group matches */}
          {state.groupMatches.length > 0 && (
            <section className="mb-12">
              <div className="flex items-center gap-4 mb-6">
                <p className="text-xs tracking-widest font-bold" style={{ color: '#4A4A6A', letterSpacing: '0.3em' }}>
                  PHASE 1 — GROUP STAGE
                </p>
                <div className="flex-1 h-px" style={{ background: 'rgba(30,30,53,0.8)' }} />
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {sanctumMatches.length > 0 && (
                  <GroupTable
                    groupName="Group Sanctum"
                    groupColor="var(--color-sanctum)"
                    standings={derived.sanctumStandings}
                    matches={sanctumMatches}
                    seedMap={derived.seedMap}
                    onScoreSubmit={handleGroupScore}
                    onResetScore={resetGroupMatch}
                  />
                )}
                {apexMatches.length > 0 && (
                  <GroupTable
                    groupName="Group Apex"
                    groupColor="var(--color-apex)"
                    standings={derived.apexStandings}
                    matches={apexMatches}
                    seedMap={derived.seedMap}
                    onScoreSubmit={handleGroupScore}
                    onResetScore={resetGroupMatch}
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
              className="mb-8 px-6 py-4 rounded-xl text-sm text-center"
              style={{ background: 'rgba(201,162,39,0.06)', border: '1px solid rgba(201,162,39,0.15)', color: '#9090B8' }}
            >
              Complete all group stage matches to unlock The Tribunal bracket
            </motion.div>
          )}

          {/* Knockout Stage */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <p className="text-xs tracking-widest font-bold" style={{ color: '#4A4A6A', letterSpacing: '0.3em' }}>
                PHASE 2 — THE TRIBUNAL
              </p>
              <div className="flex-1 h-px" style={{ background: 'rgba(30,30,53,0.8)' }} />
            </div>
            <KnockoutTree
              matches={derived.resolvedKnockout}
              onScoreSubmit={handleKnockoutScore}
              onResetScore={resetKnockoutMatch}
            />
          </section>
        </LayoutGroup>
      </div>
    </div>
  );
}
