'use client';

import { KnockoutMatch } from '@/lib/types';
import MatchCard from './MatchCard';

interface KnockoutTreeProps {
  matches: KnockoutMatch[];
  onScoreSubmit: (
    matchId: string,
    scoreA: number,
    scoreB: number,
    penalties?: { went: boolean; scoreA: number; scoreB: number }
  ) => void;
  onResetScore?: (matchId: string) => void;
}

export default function KnockoutTree({ matches, onScoreSubmit, onResetScore }: KnockoutTreeProps) {
  const qfMatches = matches.filter((m) => m.round === 'quarterfinal');
  const sfMatches = matches.filter((m) => m.round === 'semifinal');
  const finalMatch = matches.find((m) => m.round === 'final');

  if (!finalMatch) return null;

  return (
    <div
      className="rounded-2xl p-6 overflow-x-auto"
      style={{ background: 'var(--color-aegis-card)', border: '1px solid rgba(201,162,39,0.12)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-1 h-8 rounded-full" style={{ background: 'var(--color-aegis-gold)' }} />
        <h2
          className="text-lg font-bold tracking-widest"
          style={{ fontFamily: 'var(--font-rajdhani), sans-serif', color: 'var(--color-aegis-gold)' }}
        >
          THE TRIBUNAL
        </h2>
        <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, rgba(201,162,39,0.4), transparent)' }} />
      </div>

      <div className="flex items-center gap-6 min-w-fit justify-center py-4">
        {/* ── Quarter Finals Column (if any QFs exist) ── */}
        {qfMatches.length > 0 && (
          <>
            <div className="flex flex-col gap-4 flex-shrink-0">
              <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#4A4A6A' }}>
                {qfMatches.length === 1 ? 'PLAY-IN QUARTER FINAL' : 'QUARTER FINALS'}
              </p>
              <div className="flex flex-col gap-6 justify-center">
                {qfMatches.map((match) => (
                  <MatchCard key={match.id} match={match} onScoreSubmit={onScoreSubmit} onReset={onResetScore} />
                ))}
              </div>
            </div>

            {/* QF → SF Connectors */}
            <div className="flex flex-col justify-around flex-shrink-0" style={{ height: Math.max(260, qfMatches.length * 130) }}>
              <svg width="40" height={Math.max(260, qfMatches.length * 130)} className="overflow-visible">
                <path
                  d={`M 0 65 Q 20 65 20 ${Math.max(130, qfMatches.length * 65)} Q 20 ${Math.max(195, qfMatches.length * 130 - 65)} 40 ${Math.max(195, qfMatches.length * 130 - 65)}`}
                  stroke="rgba(201,162,39,0.3)"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            </div>
          </>
        )}

        {/* ── Semi Finals Column (if any SFs exist) ── */}
        {sfMatches.length > 0 && (
          <>
            <div className="flex flex-col gap-4 flex-shrink-0">
              <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#4A4A6A' }}>
                SEMI FINALS
              </p>
              <div className="flex flex-col gap-6 justify-center">
                {sfMatches.map((match) => (
                  <MatchCard key={match.id} match={match} onScoreSubmit={onScoreSubmit} onReset={onResetScore} />
                ))}
              </div>
            </div>

            {/* SF → Final Connector */}
            <div className="flex flex-col justify-around flex-shrink-0" style={{ height: Math.max(180, sfMatches.length * 130) }}>
              <svg width="40" height={Math.max(180, sfMatches.length * 130)} className="overflow-visible">
                <path
                  d={`M 0 65 Q 20 65 20 ${Math.max(90, sfMatches.length * 65)} Q 20 ${Math.max(130, sfMatches.length * 130 - 65)} 40 ${Math.max(130, sfMatches.length * 130 - 65)}`}
                  stroke="rgba(201,162,39,0.5)"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </div>
          </>
        )}

        {/* ── Final Column ── */}
        <div className="flex flex-col flex-shrink-0 items-center">
          <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#C9A227' }}>
            FINAL
          </p>
          <div className="glow-gold rounded-xl p-0.5" style={{ background: 'linear-gradient(135deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))' }}>
            <MatchCard match={finalMatch} onScoreSubmit={onScoreSubmit} onReset={onResetScore} />
          </div>
        </div>
      </div>
    </div>
  );
}
