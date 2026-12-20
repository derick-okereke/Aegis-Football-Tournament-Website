'use client';

import Link from 'next/link';
import { GroupMatch, KnockoutMatch } from '@/lib/types';
import { getPlayer } from '@/lib/players';
import PlayerBadge from '@/components/PlayerBadge';
import type { VsSplashTarget } from '@/components/match/VsSplashModal';

interface NextUpBannerProps {
  groupMatches: GroupMatch[];
  resolvedKnockout: KnockoutMatch[];
  championId: string | null;
  onStartMatch?: (target: VsSplashTarget) => void;
}

const GROUP_LABELS: Record<string, string> = {
  sanctum: 'Group Sanctum',
  apex: 'Group Apex',
  zenith: 'Group Zenith',
};

export default function NextUpBanner({
  groupMatches,
  resolvedKnockout,
  championId,
  onStartMatch,
}: NextUpBannerProps) {
  const nextGroupMatch = groupMatches.find(
    (m) => m.scoreA === null || m.scoreB === null
  );
  const nextKnockoutMatch = !nextGroupMatch
    ? resolvedKnockout.find(
        (m) => m.winnerId === null && m.slotA.playerId && m.slotB.playerId
      )
    : undefined;

  if (championId) {
    const champion = getPlayer(championId);
    return (
      <div className="mb-8 flex flex-col gap-3 rounded-xl border border-[#E977F5]/60 bg-[#0d2c4c] px-4 py-3.5 shadow-[0_12px_28px_rgba(0,9,22,0.32)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[#E977F5]" aria-hidden="true" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E977F5]">
              Tournament Complete
            </p>
            <p className="font-orbitron text-sm font-black uppercase text-white sm:text-base">
              {champion?.name ?? championId} claims The Aegis
            </p>
          </div>
        </div>
        <Link
          href="/champion"
          className="home-primary inline-flex min-h-9 w-fit items-center justify-center rounded-md px-4 py-2 text-[11px] font-black uppercase tracking-[0.14em] transition-transform hover:translate-y-[-1px]"
        >
          Champion Stage ↗
        </Link>
      </div>
    );
  }

  const label = nextGroupMatch
    ? GROUP_LABELS[nextGroupMatch.group] ?? nextGroupMatch.group
    : nextKnockoutMatch?.label ?? null;
  const playerAId = nextGroupMatch
    ? nextGroupMatch.playerAId
    : nextKnockoutMatch?.slotA.playerId ?? null;
  const playerBId = nextGroupMatch
    ? nextGroupMatch.playerBId
    : nextKnockoutMatch?.slotB.playerId ?? null;
  const ruleLabel = nextGroupMatch?.ruleLabel ?? nextKnockoutMatch?.ruleLabel;
  const ruleDescription = nextGroupMatch?.ruleDescription ?? nextKnockoutMatch?.ruleDescription;

  if (!label || !playerAId || !playerBId) return null;

  const playerA = getPlayer(playerAId);
  const playerB = getPlayer(playerBId);

  return (
    <div
      className="mb-8 flex flex-col gap-3 rounded-xl border border-[#2475AC]/75 bg-[#0d2c4c] px-4 py-3.5 shadow-[0_12px_28px_rgba(0,9,22,0.32)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
      aria-label="Next fixture"
    >
      <div className="flex items-center gap-2.5">
        <span
          className="h-2 w-2 flex-shrink-0 animate-pulse rounded-full bg-[#3DE0FC]"
          aria-hidden="true"
        />
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
          Next Up · <span className="text-[#3DE0FC]">{label}</span>
        </span>
      </div>

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:justify-end">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href={`/players/${playerAId}`} className="flex min-w-0 items-center gap-2 hover:text-[#3DE0FC]">
            <PlayerBadge playerId={playerAId} size={28} />
            <span className="truncate text-sm font-semibold text-white">
              {playerA?.name ?? playerAId}
            </span>
          </Link>
          <span className="flex-shrink-0 font-orbitron text-xs font-bold uppercase tracking-[0.16em] text-[#3DE0FC]">
            vs
          </span>
          <Link href={`/players/${playerBId}`} className="flex min-w-0 items-center gap-2 hover:text-[#3DE0FC]">
            <span className="truncate text-right text-sm font-semibold text-white">
              {playerB?.name ?? playerBId}
            </span>
            <PlayerBadge playerId={playerBId} size={28} />
          </Link>
        </div>

        {onStartMatch && (
          <button
            type="button"
            onClick={() =>
              onStartMatch({
                roundLabel: label,
                playerAId,
                playerBId,
                ruleLabel,
                ruleDescription,
              })
            }
            className="home-primary rounded-md px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.12em] transition-transform hover:translate-y-[-1px]"
          >
            Start Match
          </button>
        )}
      </div>
    </div>
  );
}
