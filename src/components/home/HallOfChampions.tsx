'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { loadAvailableArchivedSeasons } from '@/lib/archive';

type ArchivedSeasonSummary = {
  season: number;
  champion: { name: string; badgeAsset: string };
  runnerUp: string;
  finalScore: string;
};

/**
 * Below-the-fold Hall of Champions section that loads archived seasons from Supabase + localStorage.
 */
export default function HallOfChampions() {
  const [archive, setArchive] = useState<ArchivedSeasonSummary[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadAvailableArchivedSeasons().then(setArchive);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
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
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#a6c8d8] bg-bg-deep">
                  <Image src={season.champion.badgeAsset} alt="" fill className="object-cover" sizes="64px" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#b8d0e0]">Champion</p>
                  <h3 className="font-orbitron text-lg font-bold text-white">{season.champion.name}</h3>
                </div>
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
  );
}
