'use client';

import { useState } from 'react';
import { TournamentState } from '@/lib/types';
import { getPlayer } from '@/lib/players';

interface TournamentLifecycleModalProps {
  open: boolean;
  state: TournamentState;
  seasonNumber: number;
  championId: string | null;
  isLocked: boolean;
  onClose: () => void;
  onLockAndArchive: () => void;
  onDiscardAndReset: (saveBackup: boolean) => Promise<string | null>;
  onStartNextSeason: () => Promise<string | null>;
}

export default function TournamentLifecycleModal({
  open,
  state,
  seasonNumber,
  championId,
  isLocked,
  onClose,
  onLockAndArchive,
  onDiscardAndReset,
  onStartNextSeason,
}: TournamentLifecycleModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const matchesPlayed =
    state.groupMatches.filter((m) => m.scoreA !== null && m.scoreB !== null).length +
    state.knockoutMatches.filter((m) => m.winnerId !== null).length;

  const championName = championId ? getPlayer(championId)?.name ?? championId : null;

  function handleClose() {
    if (busy) return;
    setError(null);
    onClose();
  }

  async function triggerAction(action: () => Promise<string | null>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const err = await action();
      if (err) setError(err);
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadAndReset() {
    if (busy) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aegis-season-${seasonNumber}-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
    void triggerAction(() => onDiscardAndReset(true));
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#031B36]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Manage tournament lifecycle"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#557890] bg-[#0c2a49] p-6 shadow-[0_20px_50px_rgba(0,9,22,0.65)]">
        {isLocked ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#3DE0FC]">
              Season {seasonNumber} · Archived
            </p>
            <h2 className="mt-2 font-orbitron text-xl font-black uppercase text-white">
              Start Season {seasonNumber + 1}?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
              Season {seasonNumber} is safely locked in the Hall of Champions. Starting a new season opens squad selection for Season {seasonNumber + 1}.
            </p>
            {error && <p role="alert" className="mt-3 text-xs font-semibold text-[#E977F5]">{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={handleClose}
                className="rounded-md border border-[#557890] bg-[#0d2c4c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#c7dce9] hover:border-[#3DE0FC] hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void triggerAction(onStartNextSeason)}
                className="home-primary rounded-md px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] disabled:opacity-50"
              >
                {busy ? 'Opening…' : `Start Season ${seasonNumber + 1} ↗`}
              </button>
            </div>
          </>
        ) : championId ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E977F5]">
              Season {seasonNumber} Complete
            </p>
            <h2 className="mt-2 font-orbitron text-xl font-black uppercase text-white">
              Lock in {championName}&apos;s title?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
              Locking in Season {seasonNumber} saves the final result to the Hall of Champions and freezes scores against accidental edits. Or you can discard this run without archiving.
            </p>
            {error && <p role="alert" className="mt-3 text-xs font-semibold text-[#E977F5]">{error}</p>}
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={onLockAndArchive}
                className="home-primary w-full rounded-md px-5 py-3 text-xs font-black uppercase tracking-[0.14em] disabled:opacity-50"
              >
                Lock In & Archive to Hall of Champions
              </button>
              <div className="flex flex-wrap justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void triggerAction(() => onDiscardAndReset(true))}
                  className="rounded-md border border-[#E977F5]/60 bg-[#0d2c4c] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#E977F5] hover:bg-[#153C6A] disabled:opacity-50"
                >
                  {busy ? 'Resetting…' : 'Discard Without Archiving'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleClose}
                  className="rounded-md border border-[#557890] bg-[#0d2c4c] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c7dce9] hover:border-[#3DE0FC] hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </>
        ) : matchesPlayed > 0 ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E977F5]">
              Tournament In Progress
            </p>
            <h2 className="mt-2 font-orbitron text-xl font-black uppercase text-white">
              {matchesPlayed} {matchesPlayed === 1 ? 'match' : 'matches'} already scored
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
              Changing players mid-tournament clears the current bracket and group scores. Download a JSON backup first or keep playing.
            </p>
            {error && <p role="alert" className="mt-3 text-xs font-semibold text-[#E977F5]">{error}</p>}
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleClose}
                className="home-primary w-full rounded-md px-5 py-3 text-xs font-black uppercase tracking-[0.14em] disabled:opacity-50"
              >
                Cancel · Keep Tournament
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDownloadAndReset}
                className="w-full rounded-md bg-[#CA2A30] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#ad2028] disabled:opacity-50"
              >
                {busy ? 'Resetting…' : 'Download JSON Backup & Reset'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void triggerAction(() => onDiscardAndReset(true))}
                className="w-full rounded-md bg-[#CA2A30] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#ad2028] disabled:opacity-50"
              >
                {busy ? 'Resetting…' : 'Discard & Reselect Players'}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#9fc6da]">
              Season {seasonNumber} · No Matches Played
            </p>
            <h2 className="mt-2 font-orbitron text-xl font-black uppercase text-white">
              Reselect players?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
              No scores have been entered yet. You can return to squad selection and redraw groups safely.
            </p>
            {error && <p role="alert" className="mt-3 text-xs font-semibold text-[#E977F5]">{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={handleClose}
                className="rounded-md border border-[#557890] bg-[#0d2c4c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#c7dce9] hover:border-[#3DE0FC] hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void triggerAction(() => onDiscardAndReset(false))}
                className="home-primary rounded-md px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] disabled:opacity-50"
              >
                {busy ? 'Resetting…' : 'Reselect Players ↗'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

