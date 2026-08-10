import { Player, TournamentState } from './types';
import {
  generateGroupMatchesForPlayers,
  generateKnockoutMatchesForPlayerCount,
} from './tournament';
import { PLAYERS } from './players';

const STORAGE_KEY = 'aegis-tournament-state';

/**
 * Splits a flat list of selected players into two groups dynamically:
 * - First ceil(n/2) players → Group Sanctum
 * - Remaining players → Group Apex
 */
function assignGroups(selectedPlayers: Player[]): Player[] {
  const half = Math.ceil(selectedPlayers.length / 2);
  return selectedPlayers.map((p, i) => ({
    ...p,
    group: i < half ? 'sanctum' : 'apex',
  }));
}

/**
 * Creates a fresh tournament state from a selection of player IDs.
 * Groups are rebuilt dynamically (first half → Sanctum, second half → Apex).
 */
export function createStateFromSelection(selectedIds: string[]): TournamentState {
  const selectedPlayers = PLAYERS.filter((p) => selectedIds.includes(p.id));
  // Shuffle players randomly before assigning groups — fresh draw every tournament
  const shuffled = [...selectedPlayers].sort(() => Math.random() - 0.5);
  const playersWithGroups = assignGroups(shuffled);

  return {
    config: { selectedPlayerIds: selectedIds },
    players: playersWithGroups,
    groupMatches: generateGroupMatchesForPlayers(playersWithGroups),
    knockoutMatches: generateKnockoutMatchesForPlayerCount(playersWithGroups.length),
  };
}

/**
 * Returns an unconfigured (empty) initial state — shown before player selection.
 */
export function createInitialState(): TournamentState {
  return {
    config: { selectedPlayerIds: [] },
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

export function resetState(): TournamentState {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
  return createInitialState();
}
