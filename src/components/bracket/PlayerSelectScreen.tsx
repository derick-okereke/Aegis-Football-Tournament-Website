'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PLAYERS } from '@/lib/players';
import { useSound } from '@/components/SoundProvider';

interface PlayerSelectScreenProps {
  onConfirm: (selectedIds: string[]) => void;
}

export default function PlayerSelectScreen({ onConfirm }: PlayerSelectScreenProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(PLAYERS.map((p) => p.id)));
  const { playSound } = useSound();

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === PLAYERS.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(PLAYERS.map((p) => p.id)));
    }
  };

  const canDeploy = selected.size >= 2;

  // Preview group split
  const selectedPlayers = PLAYERS.filter((p) => selected.has(p.id));
  const half = Math.ceil(selectedPlayers.length / 2);
  const sanctumPreview = selectedPlayers.slice(0, half);
  const apexPreview = selectedPlayers.slice(half);

  // Determine format label
  const formatLabel = () => {
    const n = selected.size;
    if (n >= 5) return `4 QF → 2 SF → Final`;
    if (n >= 3) return `2 SF → Final`;
    if (n === 2) return `Direct Final`;
    return '—';
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-20"
      style={{ paddingTop: 96 }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <p className="text-xs tracking-widest mb-2" style={{ color: '#4A4A6A', letterSpacing: '0.25em' }}>
          TOURNAMENT SETUP
        </p>
        <h1
          className="text-5xl font-black tracking-widest gold-gradient mb-3"
          style={{ fontFamily: 'var(--font-orbitron), var(--font-rajdhani), sans-serif' }}
        >
          SELECT PLAYERS
        </h1>
        <p className="text-sm" style={{ color: '#6060A0' }}>
          Choose who is present today. Groups will be assigned automatically.
        </p>
      </motion.div>

      {/* Player Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-full max-w-4xl"
      >
        {/* Select All toggle */}
        <div className="flex items-center justify-between mb-4 px-1">
          <button
            onClick={toggleAll}
            className="text-xs font-semibold tracking-wider transition-colors"
            style={{ color: selected.size === PLAYERS.length ? 'var(--color-aegis-gold)' : '#6060A0' }}
          >
            {selected.size === PLAYERS.length ? '✓ ALL SELECTED' : 'SELECT ALL'}
          </button>
          <span className="text-xs font-bold" style={{ color: '#6060A0' }}>
            <span style={{ color: 'var(--color-aegis-gold)' }}>{selected.size}</span> / {PLAYERS.length} players
          </span>
        </div>

        {/* Player Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PLAYERS.map((player, i) => {
            const isSelected = selected.has(player.id);
            // Determine dynamic group assignment for preview
            const idx = selectedPlayers.findIndex((p) => p.id === player.id);
            const dynamicGroup = idx === -1 ? null : idx < half ? 'sanctum' : 'apex';
            const groupColor = dynamicGroup === 'sanctum' ? 'var(--color-sanctum)' : dynamicGroup === 'apex' ? 'var(--color-apex)' : 'transparent';

            return (
              <motion.button
                key={player.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                onClick={() => toggle(player.id)}
                className="relative rounded-2xl overflow-hidden transition-all duration-200 text-left"
                style={{
                  border: isSelected
                    ? `2px solid ${groupColor === 'transparent' ? 'rgba(201,162,39,0.6)' : groupColor}`
                    : '2px solid rgba(30,30,53,0.8)',
                  background: isSelected
                    ? 'rgba(14,14,26,0.95)'
                    : 'rgba(8,8,16,0.6)',
                  opacity: isSelected ? 1 : 0.4,
                  transform: isSelected ? 'scale(1)' : 'scale(0.97)',
                }}
              >
                {/* Player card image */}
                <div className="relative w-full" style={{ aspectRatio: '3/4' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={player.cardAsset}
                    alt={player.name}
                    className="w-full h-full object-cover"
                  />
                  {/* Dark overlay when unselected */}
                  {!isSelected && (
                    <div
                      className="absolute inset-0"
                      style={{ background: 'rgba(8,8,16,0.5)' }}
                    />
                  )}

                  {/* Checkmark */}
                  <div
                    className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all"
                    style={{
                      background: isSelected ? groupColor === 'transparent' ? 'var(--color-aegis-gold)' : groupColor : 'rgba(30,30,53,0.8)',
                      border: isSelected ? 'none' : '1px solid rgba(74,74,106,0.5)',
                    }}
                  >
                    <AnimatePresence>
                      {isSelected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="text-xs font-bold text-black"
                        >
                          ✓
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Group badge */}
                  {isSelected && dynamicGroup && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold"
                      style={{
                        background: groupColor,
                        color: '#080810',
                        fontSize: '0.6rem',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {dynamicGroup === 'sanctum' ? 'SANCTUM' : 'APEX'}
                    </motion.div>
                  )}
                </div>

                {/* Name footer */}
                <div
                  className="px-3 py-2"
                  style={{ borderTop: `1px solid ${isSelected ? groupColor : 'rgba(30,30,53,0.8)'}` }}
                >
                  <p
                    className="text-xs font-bold tracking-wide truncate"
                    style={{ color: isSelected ? '#E8E8F0' : '#4A4A6A' }}
                  >
                    {player.name}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Group Preview Panel */}
      <AnimatePresence>
        {canDeploy && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full max-w-4xl mt-8 rounded-2xl p-5"
            style={{ background: 'var(--color-aegis-card)', border: '1px solid rgba(201,162,39,0.15)' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <p className="text-xs font-bold tracking-widest" style={{ color: '#4A4A6A' }}>
                GROUP PREVIEW
              </p>
              <div className="flex-1 h-px" style={{ background: 'rgba(30,30,53,0.8)' }} />
              <span
                className="text-xs px-3 py-1 rounded-full font-semibold"
                style={{ background: 'rgba(201,162,39,0.1)', color: 'var(--color-aegis-gold)', border: '1px solid rgba(201,162,39,0.2)' }}
              >
                Format: {formatLabel()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* Group Sanctum */}
              <div>
                <p className="text-xs font-bold tracking-widest mb-2" style={{ color: 'var(--color-sanctum)' }}>
                  GROUP SANCTUM ({sanctumPreview.length})
                </p>
                <div className="space-y-1">
                  {sanctumPreview.map((p) => (
                    <div key={p.id} className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.badgeAsset} alt={p.name} className="w-5 h-5 rounded-full object-cover" />
                      <span className="text-xs" style={{ color: '#9090B8' }}>{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* Group Apex */}
              <div>
                <p className="text-xs font-bold tracking-widest mb-2" style={{ color: 'var(--color-apex)' }}>
                  GROUP APEX ({apexPreview.length})
                </p>
                <div className="space-y-1">
                  {apexPreview.map((p) => (
                    <div key={p.id} className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.badgeAsset} alt={p.name} className="w-5 h-5 rounded-full object-cover" />
                      <span className="text-xs" style={{ color: '#9090B8' }}>{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Deploy Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 flex flex-col items-center gap-3"
      >
        {!canDeploy && (
          <p className="text-xs" style={{ color: '#4A4A6A' }}>
            Select at least 2 players to start the tournament
          </p>
        )}
        <motion.button
          whileHover={canDeploy ? { scale: 1.03 } : {}}
          whileTap={canDeploy ? { scale: 0.97 } : {}}
          onClick={() => { if (canDeploy) { playSound('player-select-submit'); onConfirm(Array.from(selected)); } }}
          disabled={!canDeploy}
          className="px-12 py-4 rounded-xl font-black tracking-widest text-sm transition-all"
          style={{
            fontFamily: 'var(--font-orbitron), sans-serif',
            background: canDeploy
              ? 'linear-gradient(135deg, #C9A227, #B8860B)'
              : 'rgba(30,30,53,0.6)',
            color: canDeploy ? '#080810' : '#4A4A6A',
            cursor: canDeploy ? 'pointer' : 'not-allowed',
            border: canDeploy ? 'none' : '1px solid rgba(74,74,106,0.3)',
            boxShadow: canDeploy ? '0 0 24px rgba(201,162,39,0.35)' : 'none',
          }}
        >
          {canDeploy
            ? `⚡ DEPLOY TOURNAMENT — ${selected.size} PLAYERS`
            : 'SELECT PLAYERS TO CONTINUE'}
        </motion.button>
      </motion.div>
    </div>
  );
}
