'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { useSound } from '@/components/SoundProvider';
import { PLAYERS } from '@/lib/players';
import PlayerLineupCard from '@/components/PlayerLineupCard';

gsap.registerPlugin(ScrollTrigger);

type Phase = 'hero' | 'players' | 'enter';
type ArchivedSeason = {
  season: number;
  champion: { name: string; badgeAsset: string };
  runnerUp: string;
  finalScore: string;
};

const HERO_PLAYERS = [
  { image: '/home/player-sky.png', className: 'home-avatar-back', delay: 0.05 },
  { image: '/home/player-red.png', className: 'home-avatar-front', delay: 0.2 },
  { image: '/home/player-blue.png', className: 'home-avatar-center', delay: 0.34 },
];

export default function HomePage() {
  const { playSound } = useSound();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('hero');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [archive, setArchive] = useState<ArchivedSeason[]>([]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(media.matches);
    const frame = requestAnimationFrame(() => {
      updateMotion();
      try {
        const archiveJson = localStorage.getItem('aegis-season-archive');
        const parsed: unknown = archiveJson ? JSON.parse(archiveJson) : [];
        if (Array.isArray(parsed)) {
          setArchive(parsed.filter((season): season is ArchivedSeason =>
            typeof season?.season === 'number' &&
            typeof season?.champion?.name === 'string' &&
            typeof season?.champion?.badgeAsset === 'string' &&
            typeof season?.runnerUp === 'string' &&
            typeof season?.finalScore === 'string'
          ));
        }
      } catch {
        setArchive([]);
      }
    });
    media.addEventListener('change', updateMotion);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener('change', updateMotion);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: stageRef.current,
          scrub: 0.55,
          onUpdate: ({ progress }) => setPhase(progress < 0.35 ? 'hero' : progress < 0.7 ? 'players' : 'enter'),
        },
      }).to({}, { duration: 1 });
    }, containerRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const show = (section: Phase) => reducedMotion || phase === section;
  const scrollCards = (direction: number) => reelRef.current?.scrollBy({
    left: direction * 460,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });

  return (
    <div className="home-shell min-h-screen overflow-x-clip">
      <div ref={containerRef} className={reducedMotion ? '' : 'h-[300vh]'}>
        <div ref={stageRef} className={`relative overflow-hidden ${reducedMotion ? '' : 'h-[100svh]'}`}>
          <section className={`${reducedMotion ? 'relative' : 'absolute inset-0'} grid min-h-[100svh] grid-rows-[42svh_1fr] overflow-hidden transition-opacity duration-300 lg:grid-cols-[55%_45%] lg:grid-rows-1 ${show('hero') ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-label="The Aegis Season 2" aria-hidden={!show('hero')}>
            <div className="home-stadium" aria-hidden="true" />
            <div className="relative z-10 h-full min-h-0 w-full max-w-[860px] self-end lg:h-[min(86svh,800px)]">
              {HERO_PLAYERS.map((player) => (
                <motion.div
                  key={player.image}
                  className={`home-avatar ${player.className}`}
                  initial={{ x: -150, opacity: 0 }}
                  animate={{ x: show('hero') ? 0 : -110, opacity: show('hero') ? 1 : 0 }}
                  transition={{ delay: reducedMotion ? 0 : player.delay, duration: reducedMotion ? 0 : 0.8, ease: [0.2, 0.7, 0.2, 1] }}
                  aria-hidden="true"
                >
                  <Image src={player.image} alt="" fill priority className="object-contain object-bottom" sizes="(max-width: 1023px) 60vw, 32vw" />
                </motion.div>
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-bg-deep to-transparent" aria-hidden="true" />
            </div>

            <div className="relative z-20 flex flex-col justify-center px-6 pb-4 pt-2 text-center sm:px-10 lg:pr-[min(6vw,100px)] lg:text-left">
              <div className="mx-auto w-fit lg:mx-0">
                <Image src="/aegis-logo.png" alt="The Aegis tournament logo" width={112} height={112} priority className="h-16 w-16 object-contain sm:h-24 sm:w-24 lg:h-28 lg:w-28" />
              </div>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.3em] text-[#91c5e1] sm:mt-5">The Aegis / Season 02</p>
              <h1 className="mt-2 font-orbitron text-[clamp(2.5rem,5.2vw,5.3rem)] font-black uppercase leading-[1.04] tracking-[-0.045em] text-white sm:mt-3">A new season.<br /><span className="text-[#b7d8eb]">A new fight.</span></h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#d2e2ed] sm:mt-5 sm:text-base lg:mx-0">{PLAYERS.length} challengers. One trophy. Every moment earned on the pitch.</p>
              <div className="mx-auto mt-3 flex w-fit items-center gap-3 sm:mt-5 lg:mx-0">
                <div className="relative h-14 w-11 shrink-0 sm:h-20 sm:w-16" aria-hidden="true">
                  <Image src="/home/ball-net.png" alt="" fill className="object-contain" sizes="64px" />
                </div>
                <p className="border-l border-[#7b9cb4] pl-3 text-left text-[10px] font-semibold uppercase leading-relaxed tracking-[0.17em] text-[#a9c4d5]">Football.<br />Friends.<br />The final whistle.</p>
              </div>
              {!reducedMotion && <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#91c5e1] sm:mt-6">Scroll to meet the players ↓</p>}
            </div>
          </section>

          <section className={`${reducedMotion ? 'relative min-h-[85svh]' : 'absolute inset-0'} flex flex-col justify-between overflow-hidden pb-[7svh] pt-[9svh] transition-opacity duration-300 ${show('players') ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-label="Season 2 challengers" aria-hidden={!show('players')}>
            <div className="home-grass" aria-hidden="true" />
            <div className="relative z-10 mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-6 sm:px-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#91c5e1]">The lineup</p>
                <h2 className="mt-2 font-orbitron text-3xl font-black uppercase leading-tight text-white sm:text-5xl">Meet the challengers</h2>
                <p className="mt-2 text-sm text-[#c7dce9]">Every contender. Every rating. One place in the final.</p>
              </div>
              <div className="hidden gap-2 sm:flex">
                <button type="button" onClick={() => scrollCards(-1)} tabIndex={show('players') ? 0 : -1} className="home-reel-button grid h-11 w-11 place-items-center rounded-full border border-[#85a8bc] bg-bg-deep/80 text-white transition-colors hover:bg-surface" aria-label="Previous player cards">←</button>
                <button type="button" onClick={() => scrollCards(1)} tabIndex={show('players') ? 0 : -1} className="home-reel-button grid h-11 w-11 place-items-center rounded-full border border-[#85a8bc] bg-bg-deep/80 text-white transition-colors hover:bg-surface" aria-label="Next player cards">→</button>
              </div>
            </div>
            <div ref={reelRef} className="relative z-10 flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-5 pt-4 sm:gap-5 sm:px-10" aria-label="Player avatar cards">
              {PLAYERS.map((player, index) => (
                <motion.div key={player.id} initial={false} animate={{ opacity: show('players') ? 1 : 0, y: show('players') ? 0 : 28 }} transition={{ delay: reducedMotion ? 0 : Math.min(index, 7) * 0.04, duration: reducedMotion ? 0 : 0.4 }} className="w-[clamp(160px,19vw,225px)] shrink-0 snap-center">
                  <PlayerLineupCard player={player} />
                </motion.div>
              ))}
            </div>
            <p className="relative z-10 px-6 text-center text-xs font-semibold uppercase tracking-[0.17em] text-[#e1f0f8]">Swipe across the lineup</p>
          </section>

          <section className={`${reducedMotion ? 'relative min-h-[70svh]' : 'absolute inset-0'} flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${show('enter') ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!show('enter')}>
            <div className="max-w-2xl border-y border-[#7295ab] py-12 sm:py-16">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#9fc6da]">The road to the final</p>
              <h2 className="mt-5 font-orbitron text-[clamp(2.6rem,7vw,5.6rem)] font-black uppercase leading-[1.05] text-white">Who takes<br />the Aegis?</h2>
              <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[#c7dce9]">Follow every fixture, every result, and the fight for the trophy.</p>
              <Link href="/bracket" tabIndex={show('enter') ? 0 : -1} onClick={() => playSound('major-button')} className="home-primary mt-8 inline-flex min-h-12 items-center justify-center rounded-md px-7 py-3 text-xs font-black uppercase tracking-[0.16em] transition-transform hover:translate-y-[-2px]">View tournament bracket <span className="ml-3 text-lg" aria-hidden="true">↗</span></Link>
            </div>
          </section>
        </div>
      </div>

      <section className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8" aria-labelledby="hall-title">
        <div className="mb-7 border-b border-[#557890] pb-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#9fc6da]">The legacy</p>
          <h2 id="hall-title" className="font-orbitron text-2xl font-black uppercase text-white sm:text-4xl">Hall of Champions</h2>
        </div>
        {archive.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...archive].sort((a, b) => b.season - a.season).map((season, index) => (
              <article key={season.season} className={`relative rounded-xl border bg-[#0c2a49] p-5 ${index === 0 ? 'border-[#a6c8d8] shadow-[0_12px_32px_rgba(0,10,23,0.22)]' : 'border-[#557890]'}`}>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9fc6da]">Season {season.season}</p>
                <div className="mt-5 flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#a6c8d8] bg-bg-deep"><Image src={season.champion.badgeAsset} alt="" fill className="object-cover" sizes="64px" /></div>
                  <div><p className="text-xs uppercase tracking-[0.16em] text-[#b8d0e0]">Champion</p><h3 className="font-orbitron text-lg font-bold text-white">{season.champion.name}</h3></div>
                </div>
                <p className="mt-5 border-t border-[#557890] pt-4 text-sm text-[#c7dce9]">Runner-up: <span className="text-white">{season.runnerUp}</span></p>
                <p className="mt-1 text-sm text-[#c7dce9]">Final: <span className="font-bold text-white">{season.finalScore}</span></p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#557890] bg-[#0c2a49] px-6 py-12 text-center">
            <p className="font-orbitron text-lg font-bold text-white">The record is waiting to be written.</p>
            <p className="mt-3 text-sm text-[#c7dce9]">Completed seasons will appear here after they are archived.</p>
          </div>
        )}
      </section>
    </div>
  );
}
