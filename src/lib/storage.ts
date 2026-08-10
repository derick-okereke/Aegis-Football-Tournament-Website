import { TournamentState } from './types';
import {
  generateInitialGroupMatches,
  generateInitialKnockoutMatches,
} from './tournament';
import { PLAYERS } from './players';

const STORAGE_KEY = 'aegis-tournament-state';

export function createInitialState(): TournamentState {
  return {
    players: PLAYERS,
    groupMatches: generateInitialGroupMatches(),
    knockoutMatches: generateInitialKnockoutMatches(),
  };
}

export function loadState(): TournamentState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as TournamentState;
    // Always keep players in sync with PLAYERS constant
    parsed.players = PLAYERS;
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
