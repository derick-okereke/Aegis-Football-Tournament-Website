'use client';

import { useCallback, useEffect, useState } from 'react';
import { GroupMatch, KnockoutMatch, TournamentState } from '@/lib/types';
import { loadState, saveState, resetState } from '@/lib/storage';
import { deriveFullState } from '@/lib/tournament';

export function useTournament() {
  const [state, setState] = useState<TournamentState>(() => {
    // Will be overwritten on mount from localStorage
    return {
      players: [],
      groupMatches: [],
      knockoutMatches: [],
    };
  });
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

  const updateGroupMatch = useCallback(
    (matchId: string, scoreA: number, scoreB: number) => {
      setState((prev) => ({
        ...prev,
        groupMatches: prev.groupMatches.map((m) =>
          m.id === matchId ? { ...m, scoreA, scoreB } : m
        ),
      }));
    },
    []
  );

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

  const reset = useCallback(() => {
    setState(resetState());
  }, []);

  return {
    state,
    hydrated,
    derived,
    updateGroupMatch,
    updateKnockoutMatch,
    reset,
  };
}
