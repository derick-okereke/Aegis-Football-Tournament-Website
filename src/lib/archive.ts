import { ArchivedSeason, TournamentState } from './types';
import { getPlayer } from './players';
import { deriveFullState } from './tournament';
import { SEASON_ONE_STORAGE_KEY } from './storage';

export const ARCHIVE_STORAGE_KEY = 'aegis-season-archive';

export function loadArchivedSeasons(): ArchivedSeason[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is ArchivedSeason =>
        typeof s?.season === 'number' &&
        typeof s?.champion?.name === 'string' &&
        typeof s?.champion?.badgeAsset === 'string' &&
        typeof s?.runnerUp === 'string' &&
        typeof s?.finalScore === 'string'
    );
  } catch {
    return [];
  }
}

/** Loads shared completed seasons from Supabase and merges older browser archives. */
export async function loadAvailableArchivedSeasons(): Promise<ArchivedSeason[]> {
  const local = loadArchivedSeasons();
  if (typeof navigator !== 'undefined' && !navigator.onLine) return local;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);
  try {
    const response = await fetch('/api/archive', { cache: 'no-store', signal: controller.signal });
    if (!response.ok) return local;
    const payload = await response.json() as { seasons?: Array<{ season: number; state: TournamentState }> };
    const shared = (payload.seasons ?? []).flatMap(({ season, state }) => {
      const archived = buildArchivedSeasonFromState(state, season);
      return archived ? [archived] : [];
    });
    const bySeason = new Map<number, ArchivedSeason>();
    for (const entry of local) bySeason.set(entry.season, entry);
    for (const entry of shared) bySeason.set(entry.season, entry);
    return [...bySeason.values()].sort((a, b) => a.season - b.season);
  } catch {
    return local;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function saveArchivedSeasons(seasons: ArchivedSeason[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(seasons));
  } catch {
    // Ignore storage errors
  }
}

export function buildArchivedSeasonFromState(
  state: TournamentState,
  seasonNumber: number
): ArchivedSeason | null {
  const derived = deriveFullState(state);
  const finalMatch = derived.resolvedKnockout.find((m) => m.id === 'final');
  if (!finalMatch || !finalMatch.winnerId) return null;

  const winnerId = finalMatch.winnerId;
  const loserId =
    finalMatch.slotA.playerId === winnerId
      ? finalMatch.slotB.playerId
      : finalMatch.slotA.playerId;

  const statePlayerMap = new Map(state.players.map((p) => [p.id, p]));
  const championPlayer = statePlayerMap.get(winnerId) ?? getPlayer(winnerId);
  const runnerUpPlayer = loserId
    ? statePlayerMap.get(loserId) ?? getPlayer(loserId)
    : undefined;

  const baseScore = `${finalMatch.scoreA ?? 0}–${finalMatch.scoreB ?? 0}`;
  const finalScore = finalMatch.wentToPenalties
    ? `${baseScore} (${finalMatch.penaltyScoreA ?? 0}–${finalMatch.penaltyScoreB ?? 0} pens)`
    : baseScore;

  return {
    season: seasonNumber,
    name: state.config?.name ?? `Season ${seasonNumber}`,
    champion: {
      id: winnerId,
      name: championPlayer?.name ?? winnerId,
      badgeAsset: championPlayer?.badgeAsset ?? '/aegis-logo.webp',
    },
    runnerUp: runnerUpPlayer?.name ?? loserId ?? 'TBD',
    finalScore,
    archivedAt: new Date().toISOString(),
    state,
  };
}

export function upsertArchivedSeason(entry: ArchivedSeason): ArchivedSeason[] {
  const existing = loadArchivedSeasons().filter((s) => s.season !== entry.season);
  const next = [...existing, entry].sort((a, b) => a.season - b.season);
  saveArchivedSeasons(next);
  return next;
}

export function hasSeasonOneLocalSave(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return !!localStorage.getItem(SEASON_ONE_STORAGE_KEY);
  } catch {
    return false;
  }
}

export function importSeasonOneFromLocalStorage(): ArchivedSeason | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SEASON_ONE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TournamentState;
    if (!parsed?.players?.length) return null;
    const archived = buildArchivedSeasonFromState(parsed, 1);
    if (!archived) return null;
    upsertArchivedSeason(archived);
    return archived;
  } catch {
    return null;
  }
}

export function importSeasonFromJson(
  jsonText: string,
  fallbackSeason = 1
): ArchivedSeason | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<ArchivedSeason & TournamentState>;
    if (
      typeof parsed.season === 'number' &&
      parsed.champion?.name &&
      parsed.runnerUp &&
      parsed.finalScore
    ) {
      const entry = parsed as ArchivedSeason;
      upsertArchivedSeason(entry);
      return entry;
    }
    if (Array.isArray(parsed.players) && Array.isArray(parsed.knockoutMatches)) {
      const state: TournamentState = {
        config: parsed.config ?? { selectedPlayerIds: parsed.players.map((p) => p.id) },
        players: parsed.players,
        groupMatches: parsed.groupMatches ?? [],
        knockoutMatches: parsed.knockoutMatches,
      };
      const seasonNum = state.config.season ?? fallbackSeason;
      const archived = buildArchivedSeasonFromState(state, seasonNum);
      if (!archived) return null;
      upsertArchivedSeason(archived);
      return archived;
    }
    return null;
  } catch {
    return null;
  }
}
