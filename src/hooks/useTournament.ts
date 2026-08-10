'use client';

import { useCallback, useEffect, useState } from 'react';
import { GroupMatch, KnockoutMatch, TournamentState } from '@/lib/types';
import { loadState, saveState, resetState, createStateFromSelection } from '@/lib/storage';
import { deriveFullState } from '@/lib/tournament';

export function useTournament() {
  const [state, setState] = useState<TournamentState>(() => ({
    config: { selectedPlayerIds: [] },
    players: [],
    groupMatches: [],
    knockoutMatches: [],
  }));
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setHydrated(true);
  }, []);

  // Persist on every change
  useEffect(() => {
    if (hydrated) {
      saveState(state);
    }
  }, [state, hydrated]);

  const derived = deriveFullState(state);

  // True once the user has confirmed their player selection
  const isConfigured = state.config.selectedPlayerIds.length >= 2;

  /**
   * Rebuild the entire tournament from a new player selection.
   * Called from the PlayerSelectScreen when the user clicks "Deploy Tournament".
   */
  const configureTournament = useCallback((selectedIds: string[]) => {
    const newState = createStateFromSelection(selectedIds);
    setState(newState);
  }, []);

  const updateGroupMatch = useCallback(
    (matchId: string, scoreA: number | null, scoreB: number | null) => {
      setState((prev) => ({
        ...prev,
        groupMatches: prev.groupMatches.map((m) =>
          m.id === matchId ? { ...m, scoreA, scoreB } : m
        ),
      }));
    },
    []
  );

  const resetGroupMatch = useCallback((matchId: string) => {
    updateGroupMatch(matchId, null, null);
  }, [updateGroupMatch]);

  const updateKnockoutMatch = useCallback(
    (
      matchId: string,
      update: Partial<
        Pick<
          KnockoutMatch,
          | 'scoreA'
          | 'scoreB'
          | 'wentToPenalties'
          | 'penaltyScoreA'
          | 'penaltyScoreB'
          | 'winnerId'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        knockoutMatches: prev.knockoutMatches.map((m) =>
          m.id === matchId ? { ...m, ...update } : m
        ),
      }));
    },
    []
  );

  const resetKnockoutMatch = useCallback((matchId: string) => {
    updateKnockoutMatch(matchId, {
      scoreA: null,
      scoreB: null,
      winnerId: null,
      wentToPenalties: false,
      penaltyScoreA: null,
      penaltyScoreB: null,
    });
  }, [updateKnockoutMatch]);

  const reset = useCallback(() => {
    setState(resetState());
  }, []);

  return {
    state,
    hydrated,
    derived,
    isConfigured,
    configureTournament,
    updateGroupMatch,
    resetGroupMatch,
    updateKnockoutMatch,
    resetKnockoutMatch,
    reset,
  };
}
