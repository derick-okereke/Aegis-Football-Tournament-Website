'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useTournament } from '@/hooks/useTournament';
import { getPlayer } from '@/lib/players';
import PlayerLineupCard from '@/components/PlayerLineupCard';
import AwardsNightModal from '@/components/ceremonies/AwardsNightModal';
import confetti from 'canvas-confetti';

const ChampionTrophyScene = dynamic(
  () => import('@/components/3d/TrophyScene').then((m) => m.ChampionTrophyScene),
  { ssr: false }
);

function fireConfetti() {
  const count = 200;
  const defaults = { origin: { y: 0.7 } };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, { spread: 26, startVelocity: 55, colors: ['#3DE0FC', '#E977F5', '#e8f4ff'] });
  fire(0.2, { spread: 60, colors: ['#3DE0FC', '#ffffff'] });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#E977F5', '#3DE0FC', '#ffffff'] });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2, colors: ['#3DE0FC'] });
  fire(0.1, { spread: 120, startVelocity: 45, colors: ['#E977F5', '#ffffff'] });
}

export default function ChampionPage() {
  const { state, derived, hydrated, hostMode, seasonNumber, markAwardsCompleted } = useTournament();
  const [showContent, setShowContent] = useState(false);
  const [showAwards, setShowAwards] = useState(false);
  const confettiFired = useRef(false);

  const champion = derived.champion ? getPlayer(derived.champion) : null;

  useEffect(() => {
    if (!hydrated) return;

    if (champion && !confettiFired.current) {
      confettiFired.current = true;
      const t1 = setTimeout(fireConfetti, 600);
      const t2 = setTimeout(fireConfetti, 1600);
      const t3 = setTimeout(() => setShowContent(true), 800);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [hydrated, champion]);

  if (!hydrated) {
    return (
      <div className="home-shell flex min-h-screen items-center justify-center">
        <div className="shimmer-2 h-8 w-32 rounded-lg border border-[#2475AC]/40" />
      </div>
    );
  }

  if (!champion) {
    return (
      <div className="home-shell flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <div className="max-w-md rounded-xl border border-[#557890] bg-[#0c2a49] px-6 py-10 shadow-[0_14px_28px_rgba(0,9,22,0.36)]">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
            The Aegis / Champion Stage
          </p>
          <h1 className="mt-3 font-orbitron text-2xl font-black uppercase text-white sm:text-3xl">
            No champion yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#c7dce9]">
            The tournament final hasn&apos;t been played. Head to the bracket to enter scores.
          </p>
          <Link
            href="/bracket"
            className="home-primary mt-6 inline-flex min-h-12 items-center justify-center rounded-md px-7 py-3 text-xs font-black uppercase tracking-[0.16em] transition-transform hover:translate-y-[-2px]"
          >
            Go to bracket <span className="ml-2 text-base" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="home-shell relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16 sm:px-8">
      <div className="home-stadium !h-44 opacity-70" aria-hidden="true" />
      {/* Palette-aware cyan & pink ambient glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute left-1/4 top-1/4 h-[420px] w-[420px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(61,224,252,0.14) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(233,119,245,0.12) 0%, transparent 70%)', filter: 'blur(50px)' }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-10 md:flex-row md:gap-12">
        {/* LEFT: 3D Gold Trophy with cyan & pink rim lighting */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 14, delay: 0.1 }}
          className="relative flex h-[380px] w-full items-center justify-center sm:h-[460px] md:h-[540px] md:w-1/2"
        >
          <ChampionTrophyScene />
        </motion.div>

        {/* RIGHT: Champion info */}
        <div className="flex w-full flex-col justify-center text-center md:w-1/2 md:text-left">
          <motion.p
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-2 text-xs font-bold uppercase tracking-[0.32em] text-[#E977F5]"
          >
            The Aegis / Champion
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mb-8 font-orbitron text-[clamp(2.5rem,6vw,4.5rem)] font-black uppercase leading-none text-white"
          >
            Champion
          </motion.h1>

          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 150, damping: 18 }}
                className="flex flex-col items-center gap-6 md:items-start"
              >
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="w-[155px] shrink-0">
                    <PlayerLineupCard player={champion} selected />
                  </div>

                  <div className="flex flex-col gap-1.5 text-center sm:text-left">
                    <Link
                      href={`/players/${champion.id}`}
                      className="font-orbitron text-3xl font-black uppercase tracking-wide text-white transition-colors hover:text-[#3DE0FC] sm:text-4xl"
                    >
                      {champion.name}
                    </Link>
                    <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#3DE0FC]">
                      Aegis Champion · Season {String(seasonNumber).padStart(2, '0')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 md:justify-start">
                  <button
                    type="button"
                    onClick={() => setShowAwards(true)}
                    disabled={!hostMode}
                    className="home-primary inline-flex min-h-12 items-center justify-center rounded-md px-6 py-3 text-xs font-black uppercase tracking-[0.14em] transition-transform hover:translate-y-[-2px] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Continue · Awards Night ↗
                  </button>
                  <Link
                    href="/bracket"
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#557890] bg-[#0d2c4c] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#e1f0f8] transition-colors hover:border-[#3DE0FC] hover:text-white"
                  >
                    View bracket
                  </Link>
                  <Link
                    href="/table"
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#557890] bg-[#0d2c4c] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#e1f0f8] transition-colors hover:border-[#3DE0FC] hover:text-white"
                  >
                    Final standings
                  </Link>
                  <Link
                    href="/stats"
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#557890] bg-[#0d2c4c] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#e1f0f8] transition-colors hover:border-[#E977F5] hover:text-white"
                  >
                    Season stats
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AwardsNightModal
        open={hostMode && showAwards}
        state={state}
        championId={champion.id}
        onComplete={() => {
          setShowAwards(false);
          markAwardsCompleted();
        }}
      />
    </div>
  );
}
