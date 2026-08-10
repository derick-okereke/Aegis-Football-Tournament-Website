'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournament } from '@/hooks/useTournament';
import { StandingsTable, KnockoutList } from '@/components/table/StandingsTable';

type Tab = 'group' | 'knockout';

export default function TablePage() {
  const [activeTab, setActiveTab] = useState<Tab>('group');
  const { derived, hydrated } = useTournament();

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 80 }}>
        <div className="shimmer w-32 h-8 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 pb-16" style={{ paddingTop: 96 }}>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="text-xs tracking-widest mb-1" style={{ color: '#4A4A6A', letterSpacing: '0.2em' }}>
            LIVE STANDINGS
          </p>
          <h1
            className="text-4xl font-black tracking-widest gold-gradient"
            style={{ fontFamily: 'var(--font-rajdhani), sans-serif' }}
          >
            TABLE
          </h1>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 rounded-xl w-fit" style={{ background: 'var(--color-aegis-card)', border: '1px solid rgba(201,162,39,0.12)' }}>
          {([
            { key: 'group', label: 'Group Stage' },
            { key: 'knockout', label: 'Knockout Stage' },
          ] as { key: Tab; label: string }[]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="relative px-6 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-colors"
              style={{
                color: activeTab === tab.key ? '#080810' : '#6060A0',
              }}
            >
              {activeTab === tab.key && (
                <motion.div
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-lg"
                  style={{ background: 'linear-gradient(135deg, #C9A227, #B8860B)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'group' && (
            <motion.div
              key="group"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <StandingsTable
                groupName="Group Sanctum"
                groupColor="var(--color-sanctum)"
                standings={derived.sanctumStandings}
                seedMap={derived.seedMap}
              />
              <StandingsTable
                groupName="Group Apex"
                groupColor="var(--color-apex)"
                standings={derived.apexStandings}
                seedMap={derived.seedMap}
              />

              {/* PPG note */}
              <p className="text-xs text-center" style={{ color: '#4A4A6A' }}>
                PPG (Points Per Game) is the primary cross-group ranking metric. All 8 players advance to The Tribunal.
              </p>
            </motion.div>
          )}

          {activeTab === 'knockout' && (
            <motion.div
              key="knockout"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <KnockoutList matches={derived.resolvedKnockout} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
