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
}

export default function KnockoutTree({ matches, onScoreSubmit }: KnockoutTreeProps) {
  const qf1 = matches.find((m) => m.id === 'qf1');
  const qf2 = matches.find((m) => m.id === 'qf2');
  const qf3 = matches.find((m) => m.id === 'qf3');
  const qf4 = matches.find((m) => m.id === 'qf4');
  const sf1 = matches.find((m) => m.id === 'sf1');
  const sf2 = matches.find((m) => m.id === 'sf2');
  const final = matches.find((m) => m.id === 'final');

  const hasQF = !!qf1;
  const hasSF = !!sf1;

  if (!final) return null;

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

      {/* ── Full Bracket (5–8 players): 4 QF → 2 SF → Final ── */}
      {hasQF && hasSF && qf1 && qf2 && qf3 && qf4 && sf1 && sf2 && (
        <div className="flex items-center gap-4 min-w-[900px]">
          {/* Quarter Finals */}
          <div className="flex flex-col gap-4 flex-shrink-0">
            <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#4A4A6A' }}>
              QUARTER FINALS
            </p>
            <div className="flex flex-col gap-6">
              {[qf1, qf2, qf3, qf4].map((match) => (
                <MatchCard key={match.id} match={match} onScoreSubmit={onScoreSubmit} />
              ))}
            </div>
          </div>

          {/* QF → SF Connectors */}
          <div className="flex flex-col justify-around flex-shrink-0" style={{ height: 560 }}>
            <div className="flex flex-col items-center" style={{ height: 260 }}>
              <svg width="40" height="260" className="overflow-visible">
                <path d="M 0 65 Q 20 65 20 130 Q 20 195 40 195" stroke="rgba(201,162,39,0.3)" strokeWidth="1.5" fill="none" />
              </svg>
            </div>
            <div className="flex flex-col items-center" style={{ height: 260 }}>
              <svg width="40" height="260" className="overflow-visible">
                <path d="M 0 65 Q 20 65 20 130 Q 20 195 40 195" stroke="rgba(201,162,39,0.3)" strokeWidth="1.5" fill="none" />
              </svg>
            </div>
          </div>

          {/* Semi Finals */}
          <div className="flex flex-col gap-4 flex-shrink-0">
            <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#4A4A6A' }}>
              SEMI FINALS
            </p>
            <div className="flex flex-col justify-around" style={{ height: 560, gap: 40 }}>
              {[sf1, sf2].map((match) => (
                <MatchCard key={match.id} match={match} onScoreSubmit={onScoreSubmit} />
              ))}
            </div>
          </div>

          {/* SF → Final Connector */}
          <div className="flex flex-col items-center flex-shrink-0" style={{ height: 560 }}>
            <svg width="40" height="560" className="overflow-visible">
              <path d="M 0 140 Q 20 140 20 280 Q 20 420 40 420" stroke="rgba(201,162,39,0.5)" strokeWidth="2" fill="none" />
            </svg>
          </div>

          {/* Final */}
          <div className="flex flex-col flex-shrink-0">
            <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#C9A227' }}>
              FINAL
            </p>
            <div className="flex items-center" style={{ marginTop: 200 }}>
              <div className="glow-gold rounded-xl p-0.5" style={{ background: 'linear-gradient(135deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))' }}>
                <MatchCard match={final} onScoreSubmit={onScoreSubmit} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Compact Bracket (3–4 players): 2 SF → Final ── */}
      {!hasQF && hasSF && sf1 && sf2 && (
        <div className="flex items-center gap-6 min-w-[600px]">
          {/* Semi Finals */}
          <div className="flex flex-col gap-4 flex-shrink-0">
            <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#4A4A6A' }}>
              SEMI FINALS
            </p>
            <div className="flex flex-col gap-6">
              {[sf1, sf2].map((match) => (
                <MatchCard key={match.id} match={match} onScoreSubmit={onScoreSubmit} />
              ))}
            </div>
          </div>

          {/* SF → Final Connector */}
          <div className="flex flex-col items-center flex-shrink-0" style={{ height: 280 }}>
            <svg width="40" height="280" className="overflow-visible">
              <path d="M 0 70 Q 20 70 20 140 Q 20 210 40 210" stroke="rgba(201,162,39,0.5)" strokeWidth="2" fill="none" />
            </svg>
          </div>

          {/* Final */}
          <div className="flex flex-col flex-shrink-0">
            <p className="text-xs font-bold tracking-widest text-center mb-2" style={{ color: '#C9A227' }}>
              FINAL
            </p>
            <div className="flex items-center" style={{ marginTop: 90 }}>
              <div className="glow-gold rounded-xl p-0.5" style={{ background: 'linear-gradient(135deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))' }}>
                <MatchCard match={final} onScoreSubmit={onScoreSubmit} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Direct Final (2 players) ── */}
      {!hasQF && !hasSF && (
        <div className="flex flex-col items-center gap-4 py-4">
          <p className="text-xs font-bold tracking-widest" style={{ color: '#C9A227' }}>
            THE FINAL
          </p>
          <div className="glow-gold rounded-xl p-0.5" style={{ background: 'linear-gradient(135deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))' }}>
            <MatchCard match={final} onScoreSubmit={onScoreSubmit} />
          </div>
        </div>
      )}
    </div>
  );
}
