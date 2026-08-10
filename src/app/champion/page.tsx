'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useTournament } from '@/hooks/useTournament';
import { getPlayer } from '@/lib/players';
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

  fire(0.25, { spread: 26, startVelocity: 55, colors: ['#C9A227', '#FFD060', '#B8860B'] });
  fire(0.2, { spread: 60, colors: ['#C9A227', '#FFD060', '#fff'] });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#C9A227', '#E8D070', '#fff'] });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2, colors: ['#C9A227'] });
  fire(0.1, { spread: 120, startVelocity: 45, colors: ['#C9A227', '#fff'] });
}

export default function ChampionPage() {
  const { derived, hydrated } = useTournament();
  const [showContent, setShowContent] = useState(false);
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

  // Loading state
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="shimmer w-32 h-8 rounded-lg" />
      </div>
    );
  }

  // No champion yet
  if (!champion) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4" style={{ paddingTop: 64 }}>
        <p className="text-2xl font-bold mb-4" style={{ color: '#4A4A6A', fontFamily: 'var(--font-rajdhani), sans-serif' }}>
          No champion yet
        </p>
        <p className="text-sm mb-8" style={{ color: '#4A4A6A' }}>
          The tournament final hasn&apos;t been played. Head to the bracket to enter scores.
        </p>
        <Link
          href="/bracket"
          className="px-8 py-3 rounded-xl font-bold tracking-wider text-sm"
          style={{ background: 'linear-gradient(135deg, #C9A227, #B8860B)', color: '#080810', fontFamily: 'var(--font-rajdhani), sans-serif' }}
        >
          GO TO BRACKET
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        paddingTop: 64,
        background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(201,162,39,0.07) 0%, var(--color-aegis-bg) 70%)',
      }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(201,162,39,0.10) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(108,79,240,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }}
        />
      </div>

      {/* Main two-column layout — mirrors homepage Phase 1 */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-12 flex flex-col md:flex-row items-center justify-between gap-12">

        {/* LEFT: 3D Trophy */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 14, delay: 0.1 }}
          className="w-full md:w-1/2 flex justify-center items-center"
          style={{ height: 550, position: 'relative' }}
        >
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <ChampionTrophyScene />
          </div>
        </motion.div>

        {/* RIGHT: Champion info */}
        <div className="w-full md:w-1/2 flex flex-col justify-center text-left">

          {/* Eyebrow label */}
          <motion.p
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="text-xs tracking-widest font-orbitron font-semibold mb-3"
            style={{ color: '#4A4A6A', letterSpacing: '0.4em' }}
          >
            ⚡ THE AEGIS CHAMPION ⚡
          </motion.p>

          {/* CHAMPION heading */}
          <motion.h1
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-7xl font-black tracking-wider gold-gradient font-orbitron uppercase mb-8 leading-none"
            style={{ letterSpacing: '0.05em' }}
          >
            CHAMPION
          </motion.h1>

          {/* Player card + name + buttons — revealed after confetti */}
          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 150, damping: 18 }}
                className="flex flex-col gap-6"
              >
                {/* Card + name side by side */}
                <div className="flex items-center gap-6">
                  {/* Player card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 18 }}
                    className="relative rounded-2xl overflow-hidden glow-gold flex-shrink-0"
                    style={{ width: 160, height: 213, border: '2px solid rgba(201,162,39,0.6)' }}
                  >
                    <Image
                      src={champion.cardAsset}
                      alt={champion.name}
                      fill
                      className="object-cover"
                      sizes="160px"
                    />
                  </motion.div>

                  {/* Name block */}
                  <div className="flex flex-col gap-1">
                    <motion.h2
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                      className="text-4xl font-black tracking-widest font-orbitron"
                      style={{
                        background: 'linear-gradient(135deg, #C9A227, #FFD060, #B8860B)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {champion.name}
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.35 }}
                      className="text-xs tracking-widest font-orbitron font-semibold"
                      style={{ color: '#4A4A6A', letterSpacing: '0.3em' }}
                    >
                      AEGIS CHAMPION 2026
                    </motion.p>
                  </div>
                </div>

                {/* Action buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="flex gap-3"
                >
                  <Link
                    href="/bracket"
                    className="px-6 py-3 rounded-xl text-sm font-bold tracking-widest font-orbitron transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #C9A227, #FFD060, #B8860B)',
                      color: '#080810',
                      boxShadow: '0 0 30px rgba(201,162,39,0.35)',
                      letterSpacing: '0.12em',
                    }}
                  >
                    VIEW BRACKET
                  </Link>
                  <Link
                    href="/table"
                    className="px-6 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all"
                    style={{
                      background: 'rgba(201,162,39,0.1)',
                      border: '1px solid rgba(201,162,39,0.3)',
                      color: 'var(--color-aegis-gold)',
                    }}
                  >
                    Final Standings
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
