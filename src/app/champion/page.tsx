'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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
  const [showCard, setShowCard] = useState(false);
  const confettiFired = useRef(false);

  const champion = derived.champion ? getPlayer(derived.champion) : null;

  useEffect(() => {
    if (!hydrated) return;

    // Fire confetti after trophy entrance animation
    if (champion && !confettiFired.current) {
      confettiFired.current = true;
      const t1 = setTimeout(fireConfetti, 800);
      const t2 = setTimeout(fireConfetti, 1800);
      const t3 = setTimeout(() => setShowCard(true), 1400);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [hydrated, champion]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="shimmer w-32 h-8 rounded-lg" />
      </div>
    );
  }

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
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        paddingTop: 64,
        background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(201,162,39,0.06) 0%, var(--color-aegis-bg) 70%)',
      }}
    >
      {/* Background particle glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, rgba(201,162,39,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-4xl px-6">

        {/* Champion title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-8"
        >
          <p className="text-xs tracking-widest mb-2 font-orbitron font-semibold" style={{ color: '#4A4A6A', letterSpacing: '0.4em' }}>
            ⚡ THE AEGIS CHAMPION ⚡
          </p>
          <h1 className="text-6xl font-black tracking-widest gold-gradient font-orbitron uppercase">
            CHAMPION
          </h1>
        </motion.div>

        {/* 3D Trophy */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.2 }}
          style={{ width: 320, height: 380, position: 'relative' }}
        >
          <ChampionTrophyScene />
        </motion.div>

        {/* Winner card */}
        {showCard && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 150, damping: 18 }}
            className="mt-6 flex flex-col items-center gap-6"
          >
            {/* Player card image */}
            <div
              className="relative rounded-2xl overflow-hidden glow-gold"
              style={{ width: 200, height: 266, border: '2px solid rgba(201,162,39,0.6)' }}
            >
              <Image
                src={champion.cardAsset}
                alt={champion.name}
                fill
                className="object-cover"
                sizes="200px"
              />
            </div>

            {/* Name */}
            <div className="text-center">
              <motion.h2
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className="text-5xl font-black tracking-widest mb-2 font-orbitron"
                style={{
                  background: 'linear-gradient(135deg, #C9A227, #FFD060, #B8860B)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {champion.name}
              </motion.h2>
              <p className="text-sm tracking-widest font-orbitron font-semibold" style={{ color: '#4A4A6A', letterSpacing: '0.3em' }}>
                AEGIS CHAMPION 2026
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-4">
              <Link
                href="/bracket"
                className="px-6 py-2.5 rounded-lg text-sm font-semibold tracking-wide"
                style={{ background: 'rgba(201,162,39,0.1)', border: '1px solid rgba(201,162,39,0.3)', color: 'var(--color-aegis-gold)' }}
              >
                View Bracket
              </Link>
              <Link
                href="/table"
                className="px-6 py-2.5 rounded-lg text-sm font-semibold tracking-wide"
                style={{ background: 'rgba(201,162,39,0.1)', border: '1px solid rgba(201,162,39,0.3)', color: 'var(--color-aegis-gold)' }}
              >
                Final Standings
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
