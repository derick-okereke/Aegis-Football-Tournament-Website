'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { TournamentState } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import { computeSeasonStats } from '@/lib/stats';
import { useSound } from '@/components/SoundProvider';
import PlayerBadge from '@/components/PlayerBadge';

interface AwardsNightModalProps {
  open: boolean;
  state: TournamentState;
  championId: string;
  onComplete: () => void;
}

interface AwardSlide {
  eyebrow: string;
  title: string;
  playerId?: string;
  winnerName: string;
  subtitle: string;
  image?: string;
  accent: string;
}

export default function AwardsNightModal({
  open,
  state,
  championId,
  onComplete,
}: AwardsNightModalProps) {
  const [step, setStep] = useState(0);
  const { playSound } = useSound();

  const stats = computeSeasonStats(state);
  const champion = getPlayer(championId);
  const goldenBoot = stats.goldenBoot[0];
  const bestDefense = stats.bestDefense[0];

  const slides: AwardSlide[] = [
    {
      eyebrow: 'Award 01 · The Pinnacle',
      title: 'The Aegis Champion',
      playerId: championId,
      winnerName: champion?.name ?? championId,
      subtitle: 'Winner of The Tribunal',
      accent: '#E977F5',
    },
    ...(goldenBoot
      ? [
          {
            eyebrow: 'Award 02 · Top Scorer',
            title: 'Golden Boot',
            playerId: goldenBoot.playerId,
            winnerName: getPlayer(goldenBoot.playerId)?.name ?? goldenBoot.playerId,
            subtitle: `${goldenBoot.gf} goals scored in ${goldenBoot.mp} matches`,
            image: '/home/golden-boot-award.png',
            accent: '#3DE0FC',
          },
        ]
      : []),
    ...(bestDefense
      ? [
          {
            eyebrow: 'Award 03 · Iron Wall',
            title: 'Best Defense',
            playerId: bestDefense.playerId,
            winnerName: getPlayer(bestDefense.playerId)?.name ?? bestDefense.playerId,
            subtitle: `${bestDefense.ga} conceded (${(bestDefense.ga / bestDefense.mp).toFixed(2)} per match)`,
            accent: '#a5ccdf',
          },
        ]
      : []),
    ...(state.config.extraAwards ?? []).map((extra, idx) => ({
      eyebrow: `Special Award ${idx + 1}`,
      title: extra.title,
      playerId: extra.recipientId,
      winnerName: extra.recipientName,
      subtitle: extra.note ?? 'Honored by the Host',
      accent: '#E977F5',
    })),
  ];

  useEffect(() => {
    if (!open) return;
    playSound('award-reveal');
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.65 },
      colors: ['#3DE0FC', '#E977F5', '#e8f4ff'],
    });
  }, [open, step, playSound]);

  function handleClose() {
    setStep(0);
    onComplete();
  }

  if (!open || slides.length === 0) return null;

  const current = slides[Math.min(step, slides.length - 1)];
  const currentPlayer = current.playerId ? getPlayer(current.playerId) : null;
  const isLast = step >= slides.length - 1;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#031B36]/95 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Awards Night"
    >
      <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto p-4 text-center sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#9fc6da]">
          The Aegis · Awards Night ({step + 1}/{slides.length})
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.title + current.winnerName}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35 }}
            className="mt-5 grid grid-cols-[minmax(112px,0.8fr)_minmax(0,1.2fr)] items-center gap-3 sm:mt-6 sm:grid-cols-[minmax(230px,0.95fr)_minmax(0,1.25fr)] sm:gap-8"
          >
            <motion.div
              key={current.playerId ?? current.title}
              initial={{ opacity: 0, x: -28, y: 10, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, y: [0, -5, 0], scale: 1 }}
              transition={{ opacity: { duration: 0.35 }, x: { duration: 0.4 }, y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.4 } }}
              className="relative mx-auto h-[min(48vh,360px)] w-full max-w-[210px] sm:h-[min(58vh,480px)] sm:max-w-[340px]"
            >
              {currentPlayer && <Image src={currentPlayer.avatarAsset ?? currentPlayer.cardAsset} alt={`${current.winnerName} avatar`} fill className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]" sizes="(max-width: 640px) 38vw, 210px" />}
            </motion.div>

            <div className="flex min-w-0 flex-col items-center rounded-2xl border border-[#557890] bg-[#0c2a49] p-4 text-center shadow-[0_18px_44px_rgba(0,9,22,0.45)] sm:p-7">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] sm:text-xs sm:tracking-[0.22em]" style={{ color: current.accent }}>{current.eyebrow}</span>
              <h2 className="mt-2 font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">{current.title}</h2>
              <div className="my-4 flex min-h-20 items-center justify-center gap-3 sm:my-5 sm:min-h-24 sm:gap-4">
                {current.playerId && <PlayerBadge playerId={current.playerId} size={72} />}
                {current.image && <div className="relative h-24 w-24 sm:h-28 sm:w-28"><Image src={current.image} alt={current.title} fill className="object-contain drop-shadow-[0_12px_22px_rgba(0,10,23,0.55)]" sizes="112px" /></div>}
              </div>
              <p className="break-words font-orbitron text-xl font-black uppercase leading-tight text-[#3DE0FC] sm:text-2xl">{current.winnerName}</p>
              <p className="mt-2 text-xs text-[#c7dce9] sm:text-sm">{current.subtitle}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#2475AC]/50 pt-4 sm:mt-7 sm:pt-5">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md bg-[#CA2A30] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#ad2028]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              if (isLast) handleClose();
              else setStep((s) => s + 1);
            }}
            className="home-primary rounded-md px-6 py-2.5 text-xs font-black uppercase tracking-[0.14em]"
          >
            {isLast ? 'Finish Ceremony' : 'Next Award →'}
          </button>
        </div>
      </div>
    </div>
  );
}

