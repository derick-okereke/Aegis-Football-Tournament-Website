'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { KnockoutMatch, TournamentState } from '@/lib/types';
import {
  loadState,
  saveState,
  resetState,
  createStateFromSelection,
  loadDiscardedBackup,
  clearDiscardedBackup,
} from '@/lib/storage';
import { deriveFullState } from '@/lib/tournament';
import { buildArchivedSeasonFromState, loadAvailableArchivedSeasons, upsertArchivedSeason } from '@/lib/archive';
import { getSupabaseClient } from '@/lib/supabase';
import { getHostToken, HOST_EVENT, setHostToken } from '@/lib/host';

const pendingKey = (season: number) => `aegis-pending-live-season-${season}`;

export function useTournament() {
  const [state, setState] = useState<TournamentState>(() => ({
    config: { selectedPlayerIds: [] },
    players: [],
    groupMatches: [],
    knockoutMatches: [],
  }));
  const [hydrated, setHydrated] = useState(false);
  const [hostMode, setHostMode] = useState(false);
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'live' | 'reconnecting' | 'offline' | 'error'>('connecting');
  const [syncPulse, setSyncPulse] = useState(0);
  const hostRef = useRef(hostMode);
  const versionRef = useRef(0);
  const suppressWriteRef = useRef(false);
  const lastStateRef = useRef('');
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const remoteReadyRef = useRef(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    hostRef.current = hostMode;
  }, [hostMode]);

  // Load from localStorage on mount
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const loaded = loadState();
      setState(loaded);
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const refreshHost = () => setHostMode(!!getHostToken());
    refreshHost();
    window.addEventListener(HOST_EVENT, refreshHost);
    return () => window.removeEventListener(HOST_EVENT, refreshHost);
  }, []);

  useEffect(() => {
    const onOnline = () => setSyncPulse((pulse) => pulse + 1);
    const onOffline = () => setLiveStatus('reconnecting');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    const importBackup = (event: Event) => {
      const next = (event as CustomEvent<TournamentState>).detail;
      if (!next?.config || !Array.isArray(next.players)) return;
      lastStateRef.current = '';
      setState(next);
    };
    window.addEventListener('aegis-state-import', importBackup);
    return () => window.removeEventListener('aegis-state-import', importBackup);
  }, []);

  // Viewers subscribe to the current season row; Supabase reconnects its channel
  // automatically, and a reconnect triggers a fresh row read to close any gap.
  useEffect(() => {
    if (!hydrated) return;
    const supabase = getSupabaseClient();
    if (!supabase) { setLiveStatus('offline'); return; }
    const season = state.config.season ?? 2;
    const id = `season-${season}`;
    let alive = true;
    remoteReadyRef.current = false;
    versionRef.current = 0;
    lastStateRef.current = '';
    const fetchLatest = async () => {
      const { data, error } = await supabase.from('tournaments').select('state,version').eq('id', id).maybeSingle();
      if (!alive) return;
      if (error) { setLiveStatus('reconnecting'); remoteReadyRef.current = true; setSyncPulse((pulse) => pulse + 1); return; }
      if (data?.state) {
        // A host can confirm a new draw while this initial read is still in flight.
        // Never let the older remote snapshot replace that freshly configured state.
        const localState = stateRef.current;
        if (getHostToken() && (localState.config.season ?? 2) === season && localState.config.selectedPlayerIds.length >= 2 && !localState.config.locked) {
          versionRef.current = data.version;
          remoteReadyRef.current = true;
          lastStateRef.current = JSON.stringify(data.state);
          setSyncPulse((pulse) => pulse + 1);
          return;
        }
        versionRef.current = data.version;
        const pendingRaw = getHostToken() ? localStorage.getItem(pendingKey(season)) : null;
        if (pendingRaw) {
          try {
            const pending = JSON.parse(pendingRaw) as { state: TournamentState; version: number };
            if (pending.version === data.version) {
              suppressWriteRef.current = false;
              lastStateRef.current = JSON.stringify(data.state);
              saveState(pending.state);
              setState(pending.state);
              setLiveStatus('reconnecting');
            } else {
              suppressWriteRef.current = true;
              lastStateRef.current = JSON.stringify(data.state);
              saveState(pending.state);
              setState(pending.state);
              setLiveStatus('error');
            }
          } catch { localStorage.removeItem(pendingKey(season)); }
          remoteReadyRef.current = true;
          setSyncPulse((pulse) => pulse + 1);
          return;
        }
        suppressWriteRef.current = true;
        lastStateRef.current = JSON.stringify(data.state);
        saveState(data.state as TournamentState);
        setState(data.state as TournamentState);
      }
      remoteReadyRef.current = true;
      setSyncPulse((pulse) => pulse + 1);
    };
    setLiveStatus('connecting');
    void fetchLatest();
    const channel = supabase.channel(`tournament-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournaments', filter: `id=eq.${id}` }, (payload) => {
        const row = payload.new as { state?: TournamentState; version?: number };
        if (!row.state) return;
        const localState = stateRef.current;
        if (hostRef.current && (localState.config.season ?? 2) === season && localState.config.selectedPlayerIds.length >= 2 && !localState.config.locked && row.version !== versionRef.current + 1) return;
        if (hostRef.current && row.version === versionRef.current + 1) {
          versionRef.current = row.version;
          lastStateRef.current = JSON.stringify(row.state);
          return;
        }
        versionRef.current = row.version ?? versionRef.current;
        suppressWriteRef.current = true;
        lastStateRef.current = JSON.stringify(row.state);
        saveState(row.state);
        setState(row.state);
      })
      .subscribe((status) => {
        if (!alive) return;
        if (status === 'SUBSCRIBED') { setLiveStatus('live'); void fetchLatest(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setLiveStatus('reconnecting');
      });
    return () => { alive = false; void supabase.removeChannel(channel); };
  // Subscription changes only when the season changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, state.config.season]);

  // Persist on every change
  useEffect(() => {
    if (hydrated) {
      saveState(state);
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated || !hostMode || !remoteReadyRef.current) return;
    const serialized = JSON.stringify(state);
    if (suppressWriteRef.current) { suppressWriteRef.current = false; return; }
    if (serialized === lastStateRef.current) return;
    const token = getHostToken();
    if (!token) return;
    const season = state.config.season ?? 2;
    const snapshot = state;
    writeQueueRef.current = writeQueueRef.current.then(async () => {
      if (serialized === lastStateRef.current) return;
      try {
        const response = await fetch('/api/host/update', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'update', token, id: `season-${season}`, season, state: snapshot, version: versionRef.current }),
        });
        const result = await response.json();
        if (response.status === 401) { setHostToken(null); localStorage.setItem(pendingKey(season), JSON.stringify({ state: snapshot, version: versionRef.current })); setLiveStatus('error'); return; }
        if (!response.ok) { localStorage.setItem(pendingKey(season), JSON.stringify({ state: snapshot, version: versionRef.current })); setLiveStatus(response.status === 409 ? 'error' : 'reconnecting'); return; }
        versionRef.current = result.version;
        lastStateRef.current = serialized;
        localStorage.removeItem(pendingKey(season));
        setLiveStatus('live');
      } catch { localStorage.setItem(pendingKey(season), JSON.stringify({ state: snapshot, version: versionRef.current })); setLiveStatus('reconnecting'); }
    });
  }, [state, hydrated, hostMode, syncPulse]);

  const derived = deriveFullState(state);

  // True once the user has confirmed their player selection
  const isConfigured = state.config.selectedPlayerIds.length >= 2;
  const isLocked = !!state.config.locked;
  const seasonNumber = state.config.season ?? 2;

  /**
   * Rebuild the entire tournament from a new player selection.
   */
  const configureTournament = useCallback(async (selectedIds: string[]) => {
    const archived = await loadAvailableArchivedSeasons();
    const maxArchived = archived.reduce((max, s) => Math.max(max, s.season), 1);
    const nextSeason = Math.max(2, maxArchived + 1);
    const newState = createStateFromSelection(selectedIds, nextSeason);
    clearDiscardedBackup();
    // A new season needs a fresh remote subscription before the write effect runs.
    // Reset these refs so stale callbacks from the previous season cannot suppress
    // or overwrite the newly drawn state.
    remoteReadyRef.current = false;
    suppressWriteRef.current = false;
    lastStateRef.current = '';
    versionRef.current = 0;
    setState(newState);
  }, []);

  const updateGroupMatch = useCallback(
    (matchId: string, scoreA: number | null, scoreB: number | null) => {
      setState((prev) => {
        if (prev.config.locked) return prev;
        return {
          ...prev,
          groupMatches: prev.groupMatches.map((m) =>
            m.id === matchId ? { ...m, scoreA, scoreB } : m
          ),
        };
      });
    },
    []
  );

  const resetGroupMatch = useCallback(
    (matchId: string) => {
      updateGroupMatch(matchId, null, null);
    },
    [updateGroupMatch]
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
      setState((prev) => {
        if (prev.config.locked) return prev;
        return {
          ...prev,
          knockoutMatches: prev.knockoutMatches.map((m) =>
            m.id === matchId ? { ...m, ...update } : m
          ),
        };
      });
    },
    []
  );

  const resetKnockoutMatch = useCallback(
    (matchId: string) => {
      updateKnockoutMatch(matchId, {
        scoreA: null,
        scoreB: null,
        winnerId: null,
        wentToPenalties: false,
        penaltyScoreA: null,
        penaltyScoreB: null,
      });
    },
    [updateKnockoutMatch]
  );

  const reset = useCallback(async (saveBackup = false) => {
    if (!hostMode) return false;
    const season = state.config.season ?? 2;
    const token = getHostToken();
    if (!token) return false;
    try {
      const response = await fetch('/api/host/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reset', token, id: `season-${season}`, season, version: versionRef.current }) });
      if (!response.ok) { setLiveStatus(response.status === 409 ? 'error' : 'reconnecting'); return false; }
      localStorage.removeItem(pendingKey(season));
      versionRef.current = 0;
      remoteReadyRef.current = true;
      suppressWriteRef.current = true;
      lastStateRef.current = '';
      setState((prev) => resetState(saveBackup ? prev : undefined));
      setLiveStatus('live');
      return true;
    } catch {
      setLiveStatus('reconnecting');
      return false;
    }
  }, [hostMode, state.config.season]);

  const restoreDiscardedBackup = useCallback(() => {
    const backup = loadDiscardedBackup();
    if (!backup) return false;
    clearDiscardedBackup();
    setState(backup);
    return true;
  }, []);

  const lockAndArchiveSeason = useCallback(() => {
    let archivedOk = false;
    setState((prev) => {
      const seasonNum = prev.config.season ?? 2;
      const lockedState: TournamentState = {
        ...prev,
        config: { ...prev.config, season: seasonNum, locked: true },
      };
      const entry = buildArchivedSeasonFromState(lockedState, seasonNum);
      if (entry) {
        upsertArchivedSeason(entry);
        archivedOk = true;
      }
      return lockedState;
    });
    return archivedOk;
  }, []);

  const markDrawCeremonyCompleted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, drawCeremonyCompleted: true },
    }));
  }, []);

  const markAwardsCompleted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, awardsCompleted: true },
    }));
  }, []);

  return {
    state,
    hydrated,
    hostMode,
    liveStatus,
    derived,
    isConfigured,
    isLocked,
    seasonNumber,
    configureTournament,
    updateGroupMatch,
    resetGroupMatch,
    updateKnockoutMatch,
    resetKnockoutMatch,
    reset,
    restoreDiscardedBackup,
    lockAndArchiveSeason,
    markDrawCeremonyCompleted,
    markAwardsCompleted,
  };
}
