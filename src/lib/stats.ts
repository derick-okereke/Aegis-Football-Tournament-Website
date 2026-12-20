import { TournamentState } from './types';
import { deriveFullState } from './tournament';

export interface CompletedFixture {
  id: string;
  label: string;
  playerAId: string;
  playerBId: string;
  scoreA: number;
  scoreB: number;
  winnerId: string | null;
}

export interface PlayerSeasonStats {
  playerId: string;
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  form: ('W' | 'D' | 'L')[];
  longestUnbeaten: number;
  currentUnbeaten: number;
}

export interface DerivedSeasonStats {
  totalMatchesPlayed: number;
  playerStats: PlayerSeasonStats[];
  goldenBoot: PlayerSeasonStats[];
  bestDefense: PlayerSeasonStats[];
  biggestWin: {
    winnerId: string;
    loserId: string;
    scoreWinner: number;
    scoreLoser: number;
    margin: number;
    matchLabel: string;
  } | null;
  highestScoringMatch: {
    playerAId: string;
    playerBId: string;
    scoreA: number;
    scoreB: number;
    totalGoals: number;
    matchLabel: string;
  } | null;
  unbeatenLeaders: PlayerSeasonStats[];
}

const GROUP_LABELS: Record<string, string> = {
  sanctum: 'Group Sanctum',
  apex: 'Group Apex',
  zenith: 'Group Zenith',
};

export function getCompletedFixtures(state: TournamentState): CompletedFixture[] {
  const derived = deriveFullState(state);
  const fixtures: CompletedFixture[] = [];

  for (const m of state.groupMatches) {
    if (m.scoreA === null || m.scoreB === null) continue;
    fixtures.push({
      id: m.id,
      label: GROUP_LABELS[m.group] ?? m.group,
      playerAId: m.playerAId,
      playerBId: m.playerBId,
      scoreA: m.scoreA,
      scoreB: m.scoreB,
      winnerId: m.scoreA > m.scoreB ? m.playerAId : m.scoreB > m.scoreA ? m.playerBId : null,
    });
  }

  for (const m of derived.resolvedKnockout) {
    if (m.scoreA === null || m.scoreB === null || !m.slotA.playerId || !m.slotB.playerId) continue;
    fixtures.push({
      id: m.id,
      label: m.label,
      playerAId: m.slotA.playerId,
      playerBId: m.slotB.playerId,
      scoreA: m.scoreA,
      scoreB: m.scoreB,
      winnerId: m.winnerId,
    });
  }

  return fixtures;
}

export function computeSeasonStats(state: TournamentState): DerivedSeasonStats {
  const fixtures = getCompletedFixtures(state);
  const statsMap = new Map<string, PlayerSeasonStats>();

  for (const p of state.players) {
    statsMap.set(p.id, {
      playerId: p.id,
      mp: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      form: [],
      longestUnbeaten: 0,
      currentUnbeaten: 0,
    });
  }

  let biggestWin: DerivedSeasonStats['biggestWin'] = null;
  let highestScoringMatch: DerivedSeasonStats['highestScoringMatch'] = null;

  for (const f of fixtures) {
    const a = statsMap.get(f.playerAId);
    const b = statsMap.get(f.playerBId);

    if (a) {
      a.mp++;
      a.gf += f.scoreA;
      a.ga += f.scoreB;
      a.gd = a.gf - a.ga;
      const resA: 'W' | 'D' | 'L' =
        f.winnerId === f.playerAId ? 'W' : f.winnerId === f.playerBId ? 'L' : 'D';
      a.form.push(resA);
      if (resA === 'W') a.w++;
      else if (resA === 'D') a.d++;
      else a.l++;
      if (resA !== 'L') {
        a.currentUnbeaten++;
        a.longestUnbeaten = Math.max(a.longestUnbeaten, a.currentUnbeaten);
      } else {
        a.currentUnbeaten = 0;
      }
    }

    if (b) {
      b.mp++;
      b.gf += f.scoreB;
      b.ga += f.scoreA;
      b.gd = b.gf - b.ga;
      const resB: 'W' | 'D' | 'L' =
        f.winnerId === f.playerBId ? 'W' : f.winnerId === f.playerAId ? 'L' : 'D';
      b.form.push(resB);
      if (resB === 'W') b.w++;
      else if (resB === 'D') b.d++;
      else b.l++;
      if (resB !== 'L') {
        b.currentUnbeaten++;
        b.longestUnbeaten = Math.max(b.longestUnbeaten, b.currentUnbeaten);
      } else {
        b.currentUnbeaten = 0;
      }
    }

    const margin = Math.abs(f.scoreA - f.scoreB);
    if (margin > 0 && (!biggestWin || margin > biggestWin.margin)) {
      const aWon = f.scoreA > f.scoreB;
      biggestWin = {
        winnerId: aWon ? f.playerAId : f.playerBId,
        loserId: aWon ? f.playerBId : f.playerAId,
        scoreWinner: aWon ? f.scoreA : f.scoreB,
        scoreLoser: aWon ? f.scoreB : f.scoreA,
        margin,
        matchLabel: f.label,
      };
    }

    const totalGoals = f.scoreA + f.scoreB;
    if (!highestScoringMatch || totalGoals > highestScoringMatch.totalGoals) {
      highestScoringMatch = {
        playerAId: f.playerAId,
        playerBId: f.playerBId,
        scoreA: f.scoreA,
        scoreB: f.scoreB,
        totalGoals,
        matchLabel: f.label,
      };
    }
  }

  const allStats = Array.from(statsMap.values()).map((s) => ({
    ...s,
    form: s.form.slice(-5),
  }));

  const played = allStats.filter((s) => s.mp > 0);
  const goldenBoot = [...played].sort((a, b) => b.gf - a.gf || a.mp - b.mp || b.gd - a.gd);
  const bestDefense = [...played].sort(
    (a, b) => a.ga / a.mp - b.ga / b.mp || a.ga - b.ga || b.mp - a.mp
  );
  const unbeatenLeaders = [...played].sort(
    (a, b) => b.longestUnbeaten - a.longestUnbeaten || b.currentUnbeaten - a.currentUnbeaten
  );

  return {
    totalMatchesPlayed: fixtures.length,
    playerStats: allStats,
    goldenBoot,
    bestDefense,
    biggestWin,
    highestScoringMatch,
    unbeatenLeaders,
  };
}

export interface HeadToHeadRecord {
  opponentId: string;
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
}

export interface PlayerCareerData {
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  titlesWon: number;
  headToHead: HeadToHeadRecord[];
  bestWin: {
    opponentId: string;
    scoreFor: number;
    scoreAgainst: number;
    margin: number;
    season: number;
    label: string;
  } | null;
  heaviestDefeat: {
    opponentId: string;
    scoreFor: number;
    scoreAgainst: number;
    margin: number;
    season: number;
    label: string;
  } | null;
  seasons: {
    season: number;
    group: string;
    mp: number;
    w: number;
    d: number;
    l: number;
    gf: number;
    ga: number;
    gd: number;
    isChampion: boolean;
  }[];
}

export function computePlayerCareer(
  playerId: string,
  seasonEntries: { season: number; state: TournamentState }[]
): PlayerCareerData {
  const career: PlayerCareerData = {
    mp: 0,
    w: 0,
    d: 0,
    l: 0,
    gf: 0,
    ga: 0,
    gd: 0,
    titlesWon: 0,
    headToHead: [],
    bestWin: null,
    heaviestDefeat: null,
    seasons: [],
  };

  const h2hMap = new Map<string, HeadToHeadRecord>();

  for (const { season, state } of seasonEntries) {
    const playerInSeason = state.players.find((p) => p.id === playerId);
    if (!playerInSeason) continue;

    const derived = deriveFullState(state);
    const isChampion = derived.champion === playerId;
    if (isChampion) career.titlesWon++;

    const fixtures = getCompletedFixtures(state).filter(
      (f) => f.playerAId === playerId || f.playerBId === playerId
    );

    const seasonRow = {
      season,
      group: GROUP_LABELS[playerInSeason.group] ?? playerInSeason.group,
      mp: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      isChampion,
    };

    for (const f of fixtures) {
      const isA = f.playerAId === playerId;
      const opponentId = isA ? f.playerBId : f.playerAId;
      const scoreFor = isA ? f.scoreA : f.scoreB;
      const scoreAgainst = isA ? f.scoreB : f.scoreA;
      const won = f.winnerId === playerId;
      const lost = f.winnerId === opponentId;

      seasonRow.mp++;
      seasonRow.gf += scoreFor;
      seasonRow.ga += scoreAgainst;
      seasonRow.gd = seasonRow.gf - seasonRow.ga;

      career.mp++;
      career.gf += scoreFor;
      career.ga += scoreAgainst;
      career.gd = career.gf - career.ga;

      const h2h = h2hMap.get(opponentId) ?? {
        opponentId,
        mp: 0,
        w: 0,
        d: 0,
        l: 0,
        gf: 0,
        ga: 0,
      };
      h2h.mp++;
      h2h.gf += scoreFor;
      h2h.ga += scoreAgainst;

      if (won) {
        seasonRow.w++;
        career.w++;
        h2h.w++;
      } else if (lost) {
        seasonRow.l++;
        career.l++;
        h2h.l++;
      } else {
        seasonRow.d++;
        career.d++;
        h2h.d++;
      }
      h2hMap.set(opponentId, h2h);

      const margin = scoreFor - scoreAgainst;
      if (margin > 0 && (!career.bestWin || margin > career.bestWin.margin)) {
        career.bestWin = {
          opponentId,
          scoreFor,
          scoreAgainst,
          margin,
          season,
          label: f.label,
        };
      }
      if (margin < 0 && (!career.heaviestDefeat || -margin > career.heaviestDefeat.margin)) {
        career.heaviestDefeat = {
          opponentId,
          scoreFor,
          scoreAgainst,
          margin: -margin,
          season,
          label: f.label,
        };
      }
    }

    career.seasons.push(seasonRow);
  }

  career.headToHead = Array.from(h2hMap.values()).sort(
    (a, b) => b.mp - a.mp || b.w - a.w
  );

  return career;
}
