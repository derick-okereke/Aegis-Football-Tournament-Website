'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { PLAYERS } from '@/lib/players';
import PlayerLineupCard from '@/components/PlayerLineupCard';
import { useSound } from '@/components/SoundProvider';
import { generateKnockoutMatchesForPlayerCount } from '@/lib/tournament';
import { loadDiscardedBackup } from '@/lib/storage';
import { loadAvailableArchivedSeasons } from '@/lib/archive';

const MIN_PLAYERS = 6;

interface PlayerSelectScreenProps {
  onConfirm: (selectedIds: string[]) => void;
  onRestoreBackup?: () => boolean;
}

export default function PlayerSelectScreen({
  onConfirm,
  onRestoreBackup,
}: PlayerSelectScreenProps) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(PLAYERS.map((player) => player.id)));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [backupMatchesCount, setBackupMatchesCount] = useState<number | null>(null);
  const [nextSeason, setNextSeason] = useState(2);
  const { playSound } = useSound();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void (async () => {
      const archived = await loadAvailableArchivedSeasons();
      const maxArchived = archived.reduce((max, s) => Math.max(max, s.season), 1);
      setNextSeason(Math.max(2, maxArchived + 1));

      const backup = loadDiscardedBackup();
      if (backup) {
        const played =
          backup.groupMatches.filter((m) => m.scoreA !== null && m.scoreB !== null).length +
          backup.knockoutMatches.filter((m) => m.winnerId !== null).length;
        setBackupMatchesCount(played);
      }
      })();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const ready = selected.size >= MIN_PLAYERS;
  const baseGroupSize = Math.floor(selected.size / 3);
  const groupSizes = Array.from({ length: 3 }, (_, index) => baseGroupSize + (index < selected.size % 3 ? 1 : 0));
  const groupFixtures = groupSizes.reduce((total, size) => total + (size * (size - 1)) / 2, 0);
  const knockoutFixtures = ready ? generateKnockoutMatchesForPlayerCount(selected.size).length : 0;
  const absentPlayers = PLAYERS.filter((p) => !selected.has(p.id));

  function toggle(playerId: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(playerId)) next.delete(playerId);
      else next.add(playerId);
      return next;
    });
  }

  function handleConfirmDraw() {
    playSound('player-select-submit');
    setConfirmOpen(false);
    onConfirm(PLAYERS.filter((player) => selected.has(player.id)).map((player) => player.id));
  }

  return (
    <div className="home-shell min-h-screen pb-24 pt-16">
      <header className="relative isolate overflow-hidden border-b border-[#496f86]">
        <div className="home-stadium !h-full" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 pb-12 pt-16 sm:px-8 sm:pb-16">
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#a5ccdf]">
              The Aegis / Season {String(nextSeason).padStart(2, '0')}
            </p>
            <h1 className="mt-3 font-orbitron text-[clamp(2.3rem,7vw,5rem)] font-black uppercase leading-[1.06] text-white">
              Select the squad
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#d5e7f0] sm:text-base">
              Choose who is here today, then draw the selected challengers into three groups.
            </p>
          </div>
          <div className="relative hidden h-48 w-48 shrink-0 sm:block lg:h-56 lg:w-56" aria-hidden="true">
            <Image src="/home/soccer-cutout.png" alt="" fill className="object-contain drop-shadow-[0_18px_24px_rgba(0,11,26,0.38)]" sizes="224px" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pt-9 sm:px-8">
        {backupMatchesCount !== null && onRestoreBackup && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3DE0FC]/55 bg-[#0d2c4c] px-4 py-3 text-xs">
            <span className="text-[#e1f0f8]">
              A previous tournament snapshot ({backupMatchesCount} {backupMatchesCount === 1 ? 'match' : 'matches'} played) was saved before reset.
            </span>
            <button
              type="button"
              onClick={() => {
                if (onRestoreBackup()) setBackupMatchesCount(null);
              }}
              className="rounded-md border border-[#3DE0FC]/60 bg-[#153C6A] px-3.5 py-1.5 font-bold uppercase tracking-[0.12em] text-[#3DE0FC] hover:bg-[#153C6A]/80"
            >
              Restore Previous Tournament
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#557890] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#9fc6da]">Meet the challengers</p>
            <h2 className="mt-2 font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">The full lineup</h2>
          </div>
          <p className="rounded-full border border-[#7799ac] bg-[#0d2c4c] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#e1f0f8]" aria-live="polite">
            {selected.size} / {PLAYERS.length} ready
          </p>
        </div>

        <p className="mt-5 text-sm text-[#b8d0e0]">
          Tap a card to mark a player in or out. At least {MIN_PLAYERS} players are needed for three groups.
        </p>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 xl:grid-cols-7">
          {PLAYERS.map((player) => {
            const isSelected = selected.has(player.id);
            return (
              <button
                key={player.id}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${player.name}, ${isSelected ? 'selected' : 'not selected'}`}
                onClick={() => toggle(player.id)}
                className={`min-w-0 rounded-xl text-left outline-offset-4 transition-opacity focus-visible:outline-2 focus-visible:outline-[#3de0fc] ${
                  isSelected ? 'opacity-100' : 'opacity-55 hover:opacity-80'
                }`}
              >
                <PlayerLineupCard player={player} selected={isSelected} />
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="rounded-xl border border-[#557890] bg-[#0d2c4c] px-5 py-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9fc6da]">The draw ahead</p>
            <p className="mt-2 text-sm leading-relaxed text-white">
              {ready
                ? `Three groups of ${groupSizes.join(', ')}. ${groupFixtures} group fixtures. All ${selected.size} selected players reach The Tribunal for ${knockoutFixtures} knockout matches.`
                : `Select at least ${MIN_PLAYERS} players to see the draw format.`}
            </p>
            <p className="mt-2 text-xs text-[#aac7d8]">Groups are drawn when you lock in the squad.</p>
          </div>
          <button
            type="button"
            disabled={!ready}
            onClick={() => setConfirmOpen(true)}
            className="home-primary min-h-14 rounded-md px-8 py-4 text-xs font-black uppercase tracking-[0.15em] transition-transform enabled:hover:translate-y-[-2px] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {ready ? `Start tournament · ${selected.size} players` : `Select at least ${MIN_PLAYERS} players`}
          </button>
        </div>
      </div>

      {/* Squad Lock-In Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#031B36]/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm tournament squad"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#557890] bg-[#0c2a49] p-6 shadow-[0_20px_50px_rgba(0,9,22,0.65)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#3DE0FC]">
              Season {nextSeason} · Lock In Squad
            </p>
            <h2 className="mt-2 font-orbitron text-xl font-black uppercase text-white">
              Ready to draw {selected.size} players?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
              This will randomly draw 3 groups ({groupSizes.join(', ')}) and generate {groupFixtures} group matches + {knockoutFixtures} knockout matches.
            </p>
            {absentPlayers.length > 0 && (
              <p className="mt-3 rounded-lg border border-[#2475AC]/60 bg-[#031B36]/60 px-3 py-2 text-xs text-[#9fc6da]">
                Absent ({absentPlayers.length}):{' '}
                <span className="text-white">{absentPlayers.map((p) => p.name).join(', ')}</span>
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-md border border-[#557890] bg-[#0d2c4c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#c7dce9] hover:border-[#3DE0FC] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDraw}
                className="home-primary rounded-md px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em]"
              >
                Lock In & Draw ↗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
