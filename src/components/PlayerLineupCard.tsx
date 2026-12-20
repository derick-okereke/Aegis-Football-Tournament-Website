import Image from 'next/image';
import { Player } from '@/lib/types';

const STAT_KEYS = [
  ['pac', 'PAC'], ['dri', 'DRI'],
  ['sho', 'SHO'], ['def', 'DEF'],
  ['pas', 'PAS'], ['phy', 'PHY'],
] as const;

export default function PlayerLineupCard({ player, selected = false }: { player: Player; selected?: boolean }) {
  return (
    <article className={`relative aspect-[3/5] w-full overflow-hidden rounded-xl border bg-[#19354f] text-left shadow-[0_14px_28px_rgba(0,9,22,0.36)] transition-all duration-200 ${selected ? 'border-[#b8e4f3] ring-2 ring-[#7db5cc]' : 'border-[#7899ad]/60'}`}>
      <Image src={player.avatarAsset ?? player.cardAsset} alt={`${player.name} player avatar`} fill className="object-cover object-top" sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 210px" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#031b36]/45 via-transparent via-35% to-[#031b36] to-72%" />
      <div className="absolute left-3 top-3 rounded-md bg-[#031b36]/80 px-2 py-1 text-center backdrop-blur-sm">
        <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#b7d6e6]">OVR</span>
        <span className="font-orbitron text-xl font-black leading-none text-white">{player.ratings?.overall ?? '—'}</span>
      </div>
      <div className="absolute right-3 top-3 h-10 w-10 overflow-hidden rounded-full border border-white/70 bg-[#031b36]/80 p-0.5 shadow-[0_3px_12px_rgba(0,0,0,0.35)]">
        <div className="relative h-full w-full overflow-hidden rounded-full"><Image src={player.badgeAsset} alt="" fill className="object-cover" sizes="40px" /></div>
      </div>
      {selected && <div className="absolute right-3 top-14 grid h-6 w-6 place-items-center rounded-full bg-[#e8f4ff] text-xs font-black text-[#031b36]" aria-hidden="true">✓</div>}
      <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
        <h3 className="truncate font-orbitron text-sm font-black uppercase tracking-[0.02em] text-white" title={player.name}>{player.name}</h3>
        <p className="mb-2 mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a9c7d9]">{player.ratings?.provisional ? 'Provisional rating' : 'Season 1 rating'}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 border-t border-[#7799ac]/60 pt-2">
          {STAT_KEYS.map(([key, label]) => (
            <div key={key} className="flex justify-between gap-1 text-[10px] font-bold leading-4 text-white">
              <span>{player.ratings?.[key] ?? '—'}</span><span className="font-medium text-[#aac8da]">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
