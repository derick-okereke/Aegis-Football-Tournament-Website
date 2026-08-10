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
        className="rounded-full shimmer flex-shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <motion.div
      layout
      layoutId={layoutId}
      animate={{ opacity: dimmed ? 0.35 : 1, filter: dimmed ? 'saturate(0)' : 'saturate(1)' }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center gap-1 flex-shrink-0"
    >
      {seed !== undefined && (
        <span
          className="text-xs font-bold tracking-wider"
          style={{ color: 'var(--color-aegis-gold)', fontFamily: 'var(--font-rajdhani), sans-serif' }}
        >
          S{seed}
        </span>
      )}
      <div
        className="relative rounded-full overflow-hidden transition-all duration-300"
        style={{
          width: size,
          height: size,
          boxShadow: `0 0 0 2px ${dimmed ? 'rgba(74,74,106,0.5)' : 'rgba(201,162,39,0.4)'}`,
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
          className="text-xs font-semibold text-center leading-tight"
          style={{ color: dimmed ? '#4A4A6A' : '#E8E8F0', maxWidth: size + 24 }}
        >
          {player.name}
        </span>
      )}
    </motion.div>
  );
}
