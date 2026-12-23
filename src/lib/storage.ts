import { GROUP_IDS, Player, TournamentState } from './types';
import {
  generateGroupMatchesForPlayers,
  generateKnockoutMatchesForPlayerCount,
} from './tournament';
import { PLAYERS } from './players';

// Keep the original save intact for the Season 1 archive import.
const STORAGE_KEY = 'aegis-season-2-state';
export const SEASON_ONE_STORAGE_KEY = 'aegis-tournament-state';
const LAST_BACKUP_KEY = 'aegis-last-discarded-backup';

/**
 * Splits the selected Season 2 roster into three balanced groups.
 */
function assignGroups(selectedPlayers: Player[]): Player[] {
  const base = Math.floor(selectedPlayers.length / GROUP_IDS.length);
  const sizes = GROUP_IDS.map((_, index) => base + (index < selectedPlayers.length % GROUP_IDS.length ? 1 : 0));
  return selectedPlayers.map((p, i) => ({
    ...p,
    group: i < sizes[0] ? 'sanctum' : i < sizes[0] + sizes[1] ? 'apex' : 'zenith',
  }));
}

/**
 * Creates a fresh tournament state from a selection of player IDs.
 * Groups are redrawn once and then saved with the tournament state.
 */
export function createStateFromSelection(
  selectedIds: string[],
  seasonNumber = 2
): TournamentState {
  const selectedPlayers = PLAYERS.filter((p) => selectedIds.includes(p.id));
  // Shuffle players randomly before assigning groups — fresh draw every tournament
  const shuffled = [...selectedPlayers];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const playersWithGroups = assignGroups(shuffled);

  return {
    config: { selectedPlayerIds: selectedIds, season: seasonNumber },
    players: playersWithGroups,
    groupMatches: generateGroupMatchesForPlayers(playersWithGroups),
    knockoutMatches: generateKnockoutMatchesForPlayerCount(playersWithGroups.length),
  };
}

/**
 * Returns an unconfigured (empty) initial state — shown before player selection.
 */
export function createInitialState(seasonNumber?: number): TournamentState {
  return {
    config: {
      selectedPlayerIds: [],
      ...(typeof seasonNumber === 'number' ? { season: seasonNumber } : {}),
    },
    players: [],
    groupMatches: [],
    knockoutMatches: [],
  };
}

export function loadState(): TournamentState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as TournamentState;

    // Migrate old saves that don't have a config field
    if (!parsed.config) {
      parsed.config = { selectedPlayerIds: parsed.players?.map((p) => p.id) ?? [] };
    }

    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveState(state: TournamentState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function saveDiscardedBackup(state: TournamentState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAST_BACKUP_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadDiscardedBackup(): TournamentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TournamentState;
    if (!parsed?.players?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDiscardedBackup(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LAST_BACKUP_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function resetState(backupState?: TournamentState, seasonNumber?: number): TournamentState {
  if (typeof window !== 'undefined') {
    if (backupState && backupState.players.length > 0) {
      saveDiscardedBackup(backupState);
    }
    localStorage.removeItem(STORAGE_KEY);
  }
  return createInitialState(seasonNumber);
}
