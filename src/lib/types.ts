export type GroupId = 'sanctum' | 'apex' | 'zenith';
export const GROUP_IDS: GroupId[] = ['sanctum', 'apex', 'zenith'];

export interface PlayerRatings {
  overall: number;
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
  provisional?: boolean;
}

export interface Player {
  id: string;
  name: string;
  club: string;
  badgeAsset: string;
  cardAsset: string;
  avatarAsset?: string;
  ratings?: PlayerRatings;
  group: GroupId;
}

export interface SeriesGameScore {
  scoreA: number;
  scoreB: number;
}

export interface GroupMatch {
  id: string;
  group: GroupId;
  playerAId: string;
  playerBId: string;
  scoreA: number | null;
  scoreB: number | null;
  ruleLabel?: string;
  ruleDescription?: string;
  bestOf?: number;
  seriesGames?: SeriesGameScore[];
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
  round: 'round-of-16' | 'quarterfinal' | 'semifinal' | 'final';
  label: string;
  slotA: KnockoutSlot;
  slotB: KnockoutSlot;
  scoreA: number | null;
  scoreB: number | null;
  wentToPenalties: boolean;
  penaltyScoreA: number | null;
  penaltyScoreB: number | null;
  winnerId: string | null;
  ruleLabel?: string;
  ruleDescription?: string;
  bestOf?: number;
  seriesGames?: SeriesGameScore[];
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

export interface ExtraAward {
  title: string;
  recipientName: string;
  recipientId?: string;
  note?: string;
}

export interface TournamentConfig {
  selectedPlayerIds: string[];
  season?: number;
  name?: string;
  locked?: boolean;
  drawCeremonyCompleted?: boolean;
  awardsCompleted?: boolean;
  extraAwards?: ExtraAward[];
}

export interface TournamentState {
  config: TournamentConfig;
  players: Player[];
  groupMatches: GroupMatch[];
  knockoutMatches: KnockoutMatch[];
}

export type SeedMap = Record<number, string>; // seed number → playerId

export interface ArchivedSeason {
  season: number;
  name?: string;
  champion: {
    id?: string;
    name: string;
    badgeAsset: string;
  };
  runnerUp: string;
  finalScore: string;
  archivedAt?: string;
  state?: TournamentState;
}
