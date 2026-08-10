export interface Player {
  id: string;
  name: string;
  club: string;
  badgeAsset: string;
  cardAsset: string;
  group: 'sanctum' | 'apex';
}

export interface GroupMatch {
  id: string;
  group: 'sanctum' | 'apex';
  playerAId: string;
  playerBId: string;
  scoreA: number | null;
  scoreB: number | null;
}

export interface KnockoutSlot {
  seed?: number;
  sourceMatchId?: string;
  playerId: string | null;
}

// Now a string so we can have variable IDs like 'sf1','sf2','final' (no QF for small groups)
export type KnockoutMatchId = string;

export interface KnockoutMatch {
  id: KnockoutMatchId;
  round: 'quarterfinal' | 'semifinal' | 'final';
  label: string;
  slotA: KnockoutSlot;
  slotB: KnockoutSlot;
  scoreA: number | null;
  scoreB: number | null;
  wentToPenalties: boolean;
  penaltyScoreA: number | null;
  penaltyScoreB: number | null;
  winnerId: string | null;
}

export interface StandingsRow {
  playerId: string;
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  ppg: number;
}

export interface TournamentConfig {
  selectedPlayerIds: string[];
}

export interface TournamentState {
  config: TournamentConfig;
  players: Player[];
  groupMatches: GroupMatch[];
  knockoutMatches: KnockoutMatch[];
}

export type SeedMap = Record<number, string>; // seed number → playerId
