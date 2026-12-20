'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getPlayer } from '@/lib/players';
import { TournamentState } from '@/lib/types';
import { getCompletedFixtures } from '@/lib/stats';
import { useSound } from '@/components/SoundProvider';
import PlayerBadge from '@/components/PlayerBadge';

export interface VsSplashTarget {
  roundLabel: string;
  playerAId: string;
  playerBId: string;
  ruleLabel?: string;
  ruleDescription?: string;
}

interface VsSplashModalProps {
  target: VsSplashTarget | null;
  state: TournamentState;
  onClose: () => void;
}

export default function VsSplashModal({ target, state, onClose }: VsSplashModalProps) {
  const { playSound } = useSound();

  useEffect(() => {
    if (!target) return;
    playSound('vs-splash');
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [target, playSound, onClose]);

  if (!target) return null;

  const playerA = getPlayer(target.playerAId);
  const playerB = getPlayer(target.playerBId);

  // Derive H2H record between these two players from current tournament fixtures
  const fixtures = getCompletedFixtures(state).filter(
    (f) =>
      (f.playerAId === target.playerAId && f.playerBId === target.playerBId) ||
      (f.playerAId === target.playerBId && f.playerBId === target.playerAId)
  );
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  for (const f of fixtures) {
    if (f.winnerId === target.playerAId) winsA++;
    else if (f.winnerId === target.playerBId) winsB++;
    else draws++;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Matchup face-off"
        className="fixed inset-0 z-[80] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#031B36]/95 px-5 backdrop-blur-md"
      >
        <div className="home-stadium !h-64 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(61,224,252,0.18), transparent 70%)', filter: 'blur(50px)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-1/3 right-1/4 h-80 w-80 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(233,119,245,0.18), transparent 70%)', filter: 'blur(50px)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#3DE0FC]">
            {target.roundLabel}
          </p>

          {target.ruleLabel && (
            <div className="mx-auto mt-3 w-fit rounded-full border border-[#E977F5]/60 bg-[#E977F5]/15 px-4 py-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E977F5]">
                {target.ruleLabel}
              </p>
              {target.ruleDescription && (
                <p className="mt-0.5 text-[11px] text-[#e1f0f8]">{target.ruleDescription}</p>
              )}
            </div>
          )}

          <div className="mt-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-8">
            <motion.div
              initial={{ x: -120, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="flex flex-col items-center gap-3"
            >
              <PlayerBadge playerId={target.playerAId} size={112} />
              <h2 className="font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
                {playerA?.name ?? target.playerAId}
              </h2>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                {playerA?.club ?? 'Challenger'}
              </p>
            </motion.div>

            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 220 }}
              className="font-orbitron text-4xl font-black uppercase tracking-widest text-[#E977F5] sm:text-5xl"
            >
              VS
            </motion.div>

            <motion.div
              initial={{ x: 120, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="flex flex-col items-center gap-3"
            >
              <PlayerBadge playerId={target.playerBId} size={112} />
              <h2 className="font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
                {playerB?.name ?? target.playerBId}
              </h2>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                {playerB?.club ?? 'Challenger'}
              </p>
            </motion.div>
          </div>

          <div className="mt-10 inline-flex items-center gap-4 rounded-full border border-[#2475AC] bg-[#0d2c4c]/90 px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c7dce9]">
            <span>H2H This Season:</span>
            <span className="text-[#3DE0FC]">{winsA}W</span>
            <span>·</span>
            <span>{draws}D</span>
            <span>·</span>
            <span className="text-[#E977F5]">{winsB}W</span>
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9fc6da]">
            Tap anywhere to continue
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
