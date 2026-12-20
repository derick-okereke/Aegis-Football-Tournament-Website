'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GroupId, GROUP_IDS, Player } from '@/lib/types';
import { useSound } from '@/components/SoundProvider';
import PlayerBadge from '@/components/PlayerBadge';

interface DrawCeremonyModalProps {
  open: boolean;
  players: Player[];
  onComplete: () => void;
}

const GROUP_META: Record<GroupId, { name: string; color: string }> = {
  sanctum: { name: 'Group Sanctum', color: '#3DE0FC' },
  apex: { name: 'Group Apex', color: '#E977F5' },
  zenith: { name: 'Group Zenith', color: '#a5ccdf' },
};

export default function DrawCeremonyModal({
  open,
  players,
  onComplete,
}: DrawCeremonyModalProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const { playSound } = useSound();

  const orderedPlayers = GROUP_IDS.flatMap((group) =>
    players.filter((p) => p.group === group)
  );
  const allRevealed = revealedCount >= orderedPlayers.length;

  useEffect(() => {
    if (!open || revealedCount >= orderedPlayers.length) return;

    const timer = setTimeout(() => {
      playSound('draw-reveal');
      setRevealedCount((c) => c + 1);
    }, 450);
    return () => clearTimeout(timer);
  }, [open, revealedCount, orderedPlayers.length, playSound]);

  function handleFinish() {
    setRevealedCount(0);
    onComplete();
  }

  if (!open) return null;

  const revealedIds = new Set(orderedPlayers.slice(0, revealedCount).map((p) => p.id));

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#031B36]/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Group draw ceremony"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-[#557890] bg-[#0c2a49] p-5 shadow-[0_24px_60px_rgba(0,9,22,0.65)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2475AC]/60 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#3DE0FC]">
              The Aegis · Official Draw
            </p>
            <h2 className="mt-1 font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
              Group Stage Reveal
            </h2>
          </div>
          <span className="rounded-full border border-[#2475AC] bg-[#031B36]/70 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#c7dce9]">
            {revealedCount}/{orderedPlayers.length} drawn
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {GROUP_IDS.map((groupId) => {
            const groupPlayers = players.filter((p) => p.group === groupId);
            if (groupPlayers.length === 0) return null;
            const meta = GROUP_META[groupId];

            return (
              <div
                key={groupId}
                className="rounded-xl border border-[#2475AC]/70 bg-[#0d2c4c] p-4"
              >
                <div className="mb-3 flex items-center gap-2.5 border-b border-[#2475AC]/45 pb-2.5">
                  <span className="h-5 w-1 rounded-full" style={{ background: meta.color }} />
                  <h3 className="font-orbitron text-sm font-black uppercase tracking-[0.12em] text-white">
                    {meta.name}
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {groupPlayers.map((p) => {
                    const isShown = revealedIds.has(p.id);
                    return (
                      <div
                        key={p.id}
                        className="flex min-h-10 items-center gap-3 rounded-lg border border-[#2475AC]/40 bg-[#031B36]/60 px-3 py-1.5"
                      >
                        {isShown ? (
                          <motion.div
                            initial={{ rotateY: 90, opacity: 0 }}
                            animate={{ rotateY: 0, opacity: 1 }}
                            transition={{ duration: 0.35 }}
                            className="flex items-center gap-2.5"
                          >
                            <PlayerBadge playerId={p.id} size={28} />
                            <span className="text-sm font-semibold text-white">{p.name}</span>
                          </motion.div>
                        ) : (
                          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#9fc6da]/50">
                            Drawing…
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {!allRevealed && (
            <button
              type="button"
              onClick={() => setRevealedCount(orderedPlayers.length)}
              className="rounded-md bg-[#CA2A30] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#ad2028]"
            >
              Reveal All
            </button>
          )}
          <button
            type="button"
            onClick={handleFinish}
            className="home-primary rounded-md px-6 py-2.5 text-xs font-black uppercase tracking-[0.14em]"
          >
            {allRevealed ? 'Enter Bracket ↗' : 'Skip Draw'}
          </button>
        </div>
      </div>
    </div>
  );
}

