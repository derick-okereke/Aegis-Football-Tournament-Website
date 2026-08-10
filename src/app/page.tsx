'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { PLAYERS } from '@/lib/players';
import { useSound } from '@/components/SoundProvider';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

// Dynamically import the R3F scene (SSR disabled)
const HomeControllerScene = dynamic(
  () => import('@/components/3d/ControllerScene').then((m) => m.HomeControllerScene),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const router = useRouter();
  const { playSound } = useSound();
  const scrollRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'trophy' | 'cards' | 'cta'>('trophy');

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=300%',
          pin: pinRef.current,
          scrub: 0.6,
          onUpdate: (self) => {
            scrollRef.current = self.progress;
            const p = self.progress;
            if (p < 0.35) setPhase('trophy');
            else if (p < 0.7) setPhase('cards');
            else setPhase('cta');
          },
        },
      });

      tl.to({}, { duration: 1 }); // breathing room
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} style={{ height: '400vh', background: 'var(--color-aegis-bg)' }}>
      {/* Pinned viewport */}
      <div
        ref={pinRef}
        className="w-full overflow-hidden flex flex-col items-center justify-center relative"
        style={{ height: '100vh' }}
      >
        {/* Ambient background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(201,162,39,0.08) 0%, transparent 70%)',
          }}
        />

        {/* PHASE 1: Trophy */}
        <AnimatePresence>
          {phase === 'trophy' && (
            <motion.div
              key="trophy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center max-w-6xl mx-auto px-12"
            >
              <div className="flex flex-col md:flex-row items-center justify-between w-full gap-12">
                {/* Left side: 3D Controller */}
                <div className="w-full md:w-1/2 flex justify-center items-center h-[550px] relative">
                  <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                    <HomeControllerScene scrollRef={scrollRef} />
                  </div>
                </div>

                {/* Right side: Titles & Scroll Hint */}
                <div className="w-full md:w-1/2 flex flex-col justify-center text-left">
                  <motion.div
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                  >
                    <h1
                      className="text-7xl font-black tracking-wider gold-gradient font-orbitron uppercase mb-3 leading-none"
                      style={{ letterSpacing: '0.05em' }}
                    >
                      THE AEGIS
                    </h1>
                    <p className="text-xl tracking-widest font-semibold mb-8 text-[#9090B0] font-orbitron">
                      8 PLAYERS · ONE CHAMPION
                    </p>

                    {/* Integrated Scroll Indicator */}
                    <div className="flex items-center gap-4 mt-12">
                      <div className="w-16 h-[2px] bg-gradient-to-r from-[#C9A227] to-transparent" />
                      <span className="text-xs tracking-widest text-[#6060A0] uppercase font-bold tracking-[0.2em]">
                        SCROLL UP TO BEGIN
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PHASE 2: Player Cards */}
        <AnimatePresence>
          {phase === 'cards' && (
            <motion.div
              key="cards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex flex-col items-center justify-center px-6"
            >
              <p className="text-xs tracking-widest mb-10" style={{ color: '#6060A0', letterSpacing: '0.3em' }}>
                THE CHALLENGERS
              </p>
              <div className="grid grid-cols-4 gap-4 max-w-5xl w-full">
                {PLAYERS.map((player, i) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.08, type: 'spring', stiffness: 200, damping: 20 }}
                    className="relative rounded-2xl overflow-hidden"
                    style={{ aspectRatio: '3/4', border: '1px solid rgba(201,162,39,0.2)' }}
                  >
                    <Image
                      src={player.cardAsset}
                      alt={player.name}
                      fill
                      className="object-cover"
                      sizes="250px"
                    />
                    {/* Group badge */}
                    <div
                      className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold"
                      style={{
                        background: player.group === 'sanctum' ? 'rgba(108,79,240,0.85)' : 'rgba(224,92,58,0.85)',
                        color: '#fff',
                        fontFamily: 'var(--font-rajdhani), sans-serif',
                        letterSpacing: '0.1em',
                      }}
                    >
                      {player.group === 'sanctum' ? 'SANCTUM' : 'APEX'}
                    </div>
                    {/* Name overlay */}
                    <div className="absolute bottom-0 left-0 right-0 px-3 py-2" style={{ background: 'linear-gradient(to top, rgba(8,8,16,0.95), transparent)' }}>
                      <p className="text-sm font-bold tracking-wide" style={{ color: '#E8E8F0', fontFamily: 'var(--font-rajdhani), sans-serif' }}>
                        {player.name}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PHASE 3: CTA */}
        <AnimatePresence>
          {phase === 'cta' && (
            <motion.div
              key="cta"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8 text-center"
              >
                <div className="relative w-20 h-20 mx-auto mb-6">
                  <Image src="/aegis-logo.png" alt="Aegis" fill className="object-contain" />
                </div>
                <h2 className="text-5xl font-black tracking-widest gold-gradient mb-3 font-orbitron uppercase">
                  THE AEGIS
                </h2>
                <p className="text-sm tracking-widest font-orbitron font-semibold" style={{ color: '#6060A0', letterSpacing: '0.15em' }}>
                  GROUP STAGE · THE TRIBUNAL · ONE CHAMPION
                </p>
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { playSound('major-button'); router.push('/bracket'); }}
                className="relative px-12 py-4 rounded-xl font-bold tracking-widest text-sm font-orbitron"
                style={{
                  background: 'linear-gradient(135deg, #C9A227, #FFD060, #B8860B)',
                  color: '#080810',
                  letterSpacing: '0.15em',
                  boxShadow: '0 0 40px rgba(201,162,39,0.4), 0 0 80px rgba(201,162,39,0.15)',
                }}
              >
                VIEW TOURNAMENT BRACKET
                <div className="absolute inset-0 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.2), transparent)', pointerEvents: 'none' }} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
