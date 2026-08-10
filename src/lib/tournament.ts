import {
  GroupMatch,
  KnockoutMatch,
  Player,
  SeedMap,
  StandingsRow,
  TournamentState,
} from './types';

// ─── Group Match Generation ─────────────────────────────────────────────────

function generateRoundRobin(
  players: Player[],
  group: 'sanctum' | 'apex'
): GroupMatch[] {
  const matches: GroupMatch[] = [];
  let idx = 1;
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      matches.push({
        id: `${group}-${idx++}`,
        group,
        playerAId: players[i].id,
        playerBId: players[j].id,
        scoreA: null,
        scoreB: null,
      });
    }
  }
  return matches;
}

export function generateGroupMatchesForPlayers(players: Player[]): GroupMatch[] {
  const sanctumPlayers = players.filter((p) => p.group === 'sanctum');
  const apexPlayers = players.filter((p) => p.group === 'apex');
  return [
    ...generateRoundRobin(sanctumPlayers, 'sanctum'),
    ...generateRoundRobin(apexPlayers, 'apex'),
  ];
}

// ─── Knockout Match Generation (flexible bracket based on player count) ──────
//
// 8 players  → 4 QF → 2 SF → Final
// 5-7 players → 4 QF → 2 SF → Final  (some seeds are byes if odd totals)
// 4 players  → 2 SF → Final (group stage 2+2, winners go straight to SF)
// 3 players  → 2 SF → Final (1 group has a bye)
// 2 players  → Final only
//
// Seeding: group positions are interleaved across groups by PPG ranking.

export function generateKnockoutMatchesForPlayerCount(totalPlayers: number): KnockoutMatch[] {
  switch (totalPlayers) {
    case 8:
      return [
        {
          id: 'qf1', round: 'quarterfinal', label: 'Quarter Final 1',
          slotA: { seed: 1, playerId: null }, slotB: { seed: 8, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf2', round: 'quarterfinal', label: 'Quarter Final 2',
          slotA: { seed: 4, playerId: null }, slotB: { seed: 5, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf3', round: 'quarterfinal', label: 'Quarter Final 3',
          slotA: { seed: 2, playerId: null }, slotB: { seed: 7, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf4', round: 'quarterfinal', label: 'Quarter Final 4',
          slotA: { seed: 3, playerId: null }, slotB: { seed: 6, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final 1',
          slotA: { sourceMatchId: 'qf1', playerId: null }, slotB: { sourceMatchId: 'qf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf2', round: 'semifinal', label: 'Semi Final 2',
          slotA: { sourceMatchId: 'qf3', playerId: null }, slotB: { sourceMatchId: 'qf4', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { sourceMatchId: 'sf1', playerId: null }, slotB: { sourceMatchId: 'sf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 7:
      // Seed 1 gets a BYE directly to Semi Final 1
      return [
        {
          id: 'qf1', round: 'quarterfinal', label: 'Quarter Final 1',
          slotA: { seed: 4, playerId: null }, slotB: { seed: 5, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf2', round: 'quarterfinal', label: 'Quarter Final 2',
          slotA: { seed: 2, playerId: null }, slotB: { seed: 7, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf3', round: 'quarterfinal', label: 'Quarter Final 3',
          slotA: { seed: 3, playerId: null }, slotB: { seed: 6, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final 1',
          slotA: { seed: 1, playerId: null }, slotB: { sourceMatchId: 'qf1', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf2', round: 'semifinal', label: 'Semi Final 2',
          slotA: { sourceMatchId: 'qf2', playerId: null }, slotB: { sourceMatchId: 'qf3', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { sourceMatchId: 'sf1', playerId: null }, slotB: { sourceMatchId: 'sf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 6:
      // Seeds 1 & 2 get BYES directly to Semi Finals
      return [
        {
          id: 'qf1', round: 'quarterfinal', label: 'Quarter Final 1',
          slotA: { seed: 4, playerId: null }, slotB: { seed: 5, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'qf2', round: 'quarterfinal', label: 'Quarter Final 2',
          slotA: { seed: 3, playerId: null }, slotB: { seed: 6, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final 1',
          slotA: { seed: 1, playerId: null }, slotB: { sourceMatchId: 'qf1', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf2', round: 'semifinal', label: 'Semi Final 2',
          slotA: { seed: 2, playerId: null }, slotB: { sourceMatchId: 'qf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { sourceMatchId: 'sf1', playerId: null }, slotB: { sourceMatchId: 'sf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 5:
      // Seeds 1, 2 & 3 get BYES directly to Semi Finals (Seed 4 vs Seed 5 play-in)
      return [
        {
          id: 'qf1', round: 'quarterfinal', label: 'Quarter Final (Play-in)',
          slotA: { seed: 4, playerId: null }, slotB: { seed: 5, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final 1',
          slotA: { seed: 1, playerId: null }, slotB: { sourceMatchId: 'qf1', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf2', round: 'semifinal', label: 'Semi Final 2',
          slotA: { seed: 2, playerId: null }, slotB: { seed: 3, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { sourceMatchId: 'sf1', playerId: null }, slotB: { sourceMatchId: 'sf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 4:
      // 4 players: 2 SF + Final
      return [
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final 1',
          slotA: { seed: 1, playerId: null }, slotB: { seed: 4, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'sf2', round: 'semifinal', label: 'Semi Final 2',
          slotA: { seed: 2, playerId: null }, slotB: { seed: 3, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { sourceMatchId: 'sf1', playerId: null }, slotB: { sourceMatchId: 'sf2', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 3:
      // 3 players: Seed 1 Bye to Final, Seed 2 vs Seed 3 Semi Final
      return [
        {
          id: 'sf1', round: 'semifinal', label: 'Semi Final',
          slotA: { seed: 2, playerId: null }, slotB: { seed: 3, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { seed: 1, playerId: null }, slotB: { sourceMatchId: 'sf1', playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];

    case 2:
    default:
      // 2 players: Direct Final
      return [
        {
          id: 'final', round: 'final', label: 'The Aegis Championship',
          slotA: { seed: 1, playerId: null }, slotB: { seed: 2, playerId: null },
          scoreA: null, scoreB: null, wentToPenalties: false, penaltyScoreA: null, penaltyScoreB: null, winnerId: null,
        },
      ];
  }
}

// Legacy wrapper kept for any existing calls (won't be invoked in new flow)
export function generateInitialGroupMatches(): GroupMatch[] {
  return [];
}
export function generateInitialKnockoutMatches(): KnockoutMatch[] {
  return generateKnockoutMatchesForPlayerCount(8);
}

// ─── Standings Calculation ───────────────────────────────────────────────────

export function computeStandings(
  playerIds: string[],
  matches: GroupMatch[]
): StandingsRow[] {
  const rows: Record<string, StandingsRow> = {};

  for (const id of playerIds) {
    rows[id] = { playerId: id, mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, ppg: 0 };
  }

  for (const m of matches) {
    if (m.scoreA === null || m.scoreB === null) continue;
    const a = rows[m.playerAId];
    const b = rows[m.playerBId];
    if (!a || !b) continue;

    a.mp++; b.mp++;
    a.gf += m.scoreA; a.ga += m.scoreB;
    b.gf += m.scoreB; b.ga += m.scoreA;
    a.gd = a.gf - a.ga;
    b.gd = b.gf - b.ga;

    if (m.scoreA > m.scoreB) {
      a.w++; a.pts += 3;
      b.l++;
    } else if (m.scoreB > m.scoreA) {
      b.w++; b.pts += 3;
      a.l++;
    } else {
      a.d++; a.pts++;
      b.d++; b.pts++;
    }
  }

  const sorted = Object.values(rows).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    // Head-to-head
    const h2h = matches.find(
      (m) =>
        m.scoreA !== null &&
        ((m.playerAId === a.playerId && m.playerBId === b.playerId) ||
          (m.playerAId === b.playerId && m.playerBId === a.playerId))
    );
    if (h2h) {
      const aIsA = h2h.playerAId === a.playerId;
      const aGoals = aIsA ? h2h.scoreA! : h2h.scoreB!;
      const bGoals = aIsA ? h2h.scoreB! : h2h.scoreA!;
      if (bGoals !== aGoals) return bGoals - aGoals;
    }
    return 0;
  });

  return sorted.map((r) => ({
    ...r,
    ppg: r.mp > 0 ? parseFloat((r.pts / r.mp).toFixed(3)) : 0,
  }));
}

// ─── Seeding ────────────────────────────────────────────────────────────────

function crossGroupCompare(
  a: StandingsRow,
  b: StandingsRow
): 'a' | 'b' | 'tie' {
  if (a.ppg > b.ppg) return 'a';
  if (b.ppg > a.ppg) return 'b';
  if (a.gd > b.gd) return 'a';
  if (b.gd > a.gd) return 'b';
  if (a.gf > b.gf) return 'a';
  if (b.gf > a.gf) return 'b';
  return 'tie';
}

function groupAllComplete(
  group: 'sanctum' | 'apex',
  matches: GroupMatch[]
): boolean {
  const groupMatches = matches.filter((m) => m.group === group);
  // A group with 0 matches is trivially complete (1-player group needs no matches)
  return groupMatches.every((m) => m.scoreA !== null && m.scoreB !== null);
}

export function computeSeeding(state: TournamentState): SeedMap | null {
  const { players, groupMatches } = state;

  if (!groupAllComplete('sanctum', groupMatches) || !groupAllComplete('apex', groupMatches)) {
    return null;
  }

  const sanctumPlayers = players.filter((p) => p.group === 'sanctum').map((p) => p.id);
  const apexPlayers = players.filter((p) => p.group === 'apex').map((p) => p.id);

  // For 1-player group: only that player to seed
  const sanctumStandings = computeStandings(sanctumPlayers, groupMatches.filter((m) => m.group === 'sanctum'));
  const apexStandings = computeStandings(apexPlayers, groupMatches.filter((m) => m.group === 'apex'));

  const seedMap: SeedMap = {};
  const maxPositions = Math.max(sanctumStandings.length, apexStandings.length);

  // Interleave: for each rank position, compare the player from each group
  for (let pos = 0; pos < maxPositions; pos++) {
    const s = sanctumStandings[pos];
    const a = apexStandings[pos];
    const higherSeed = pos * 2 + 1; // 1, 3, 5, 7
    const lowerSeed = pos * 2 + 2;  // 2, 4, 6, 8

    if (s && a) {
      const result = crossGroupCompare(s, a);
      if (result === 'b') {
        seedMap[higherSeed] = a.playerId;
        seedMap[lowerSeed] = s.playerId;
      } else {
        seedMap[higherSeed] = s.playerId;
        seedMap[lowerSeed] = a.playerId;
      }
    } else if (s) {
      seedMap[higherSeed] = s.playerId;
    } else if (a) {
      seedMap[higherSeed] = a.playerId;
    }
  }

  return seedMap;
}

// ─── Knockout Slot Resolution ────────────────────────────────────────────────

export function resolveKnockoutSlots(
  matches: KnockoutMatch[],
  seedMap: SeedMap | null
): KnockoutMatch[] {
  const matchById = Object.fromEntries(matches.map((m) => [m.id, m]));

  return matches.map((match) => {
    const slotA = resolveSlot(match.slotA, seedMap, matchById);
    const slotB = resolveSlot(match.slotB, seedMap, matchById);
    return { ...match, slotA, slotB };
  });
}

function resolveSlot(
  slot: import('./types').KnockoutSlot,
  seedMap: SeedMap | null,
  matchById: Record<string, KnockoutMatch>
): import('./types').KnockoutSlot {
  if (slot.playerId) return slot;

  if (slot.seed !== undefined && seedMap) {
    const pid = seedMap[slot.seed];
    return { ...slot, playerId: pid ?? null };
  }

  if (slot.sourceMatchId) {
    const src = matchById[slot.sourceMatchId];
    if (src?.winnerId) {
      return { ...slot, playerId: src.winnerId };
    }
  }

  return slot;
}

// ─── Full State Derivation ───────────────────────────────────────────────────

export function deriveFullState(state: TournamentState): {
  sanctumStandings: StandingsRow[];
  apexStandings: StandingsRow[];
  seedMap: SeedMap | null;
  resolvedKnockout: KnockoutMatch[];
  champion: string | null;
} {
  const sanctumPlayers = state.players.filter((p) => p.group === 'sanctum').map((p) => p.id);
  const apexPlayers = state.players.filter((p) => p.group === 'apex').map((p) => p.id);

  const sanctumMatches = state.groupMatches.filter((m) => m.group === 'sanctum');
  const apexMatches = state.groupMatches.filter((m) => m.group === 'apex');

  const sanctumStandings = computeStandings(sanctumPlayers, sanctumMatches);
  const apexStandings = computeStandings(apexPlayers, apexMatches);

  const seedMap = computeSeeding(state);
  const resolvedKnockout = resolveKnockoutSlots(state.knockoutMatches, seedMap);

  const finalMatch = resolvedKnockout.find((m) => m.id === 'final');
  const champion = finalMatch?.winnerId ?? null;

  return { sanctumStandings, apexStandings, seedMap, resolvedKnockout, champion };
}
