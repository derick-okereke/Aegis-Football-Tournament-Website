'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { getPlayer } from '@/lib/players';

interface PlayerBadgeProps {
  playerId: string | null;
  size?: number;
  showName?: boolean;
  seed?: number;
  layoutId?: string;
  dimmed?: boolean;
}

export default function PlayerBadge({
  playerId,
  size = 48,
  showName = false,
  seed,
  layoutId,
  dimmed = false,
}: PlayerBadgeProps) {
  const player = playerId ? getPlayer(playerId) : null;

  if (!player) {
    return (
      <div
        className="shimmer-2 flex-shrink-0 rounded-full border border-[#2475AC]/40"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <motion.div
      layout
      layoutId={layoutId}
      animate={{ opacity: dimmed ? 0.42 : 1, filter: dimmed ? 'saturate(0.2)' : 'saturate(1)' }}
      transition={{ duration: 0.4 }}
      className="flex flex-shrink-0 flex-col items-center gap-1"
    >
      {seed !== undefined && (
        <span
          className="font-orbitron text-[10px] font-bold tracking-wider text-[#3DE0FC]"
        >
          S{seed}
        </span>
      )}
      <div
        className="relative overflow-hidden rounded-full bg-[#031B36] transition-all duration-300"
        style={{
          width: size,
          height: size,
          boxShadow: `0 0 0 2px ${dimmed ? 'rgba(115, 62, 133, 0.55)' : 'rgba(125, 181, 204, 0.7)'}`,
        }}
      >
        <Image
          src={player.badgeAsset}
          alt={player.name}
          fill
          className="object-cover"
          sizes={`${size}px`}
        />
      </div>
      {showName && (
        <span
          className="text-center text-xs font-semibold leading-tight"
          style={{ color: dimmed ? '#9fc6da' : '#f2f8ff', maxWidth: size + 24 }}
        >
          {player.name}
        </span>
      )}
    </motion.div>
  );
}
