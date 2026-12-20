'use client';

import { KnockoutMatch } from '@/lib/types';
import MatchCard from './MatchCard';
import type { ShareMatchData } from '@/components/match/ShareResultModal';

interface KnockoutTreeProps {
  matches: KnockoutMatch[];
  onScoreSubmit: (
    matchId: string,
    scoreA: number,
    scoreB: number,
    penalties?: { went: boolean; scoreA: number; scoreB: number }
  ) => void;
  onResetScore?: (matchId: string) => void;
  onShareMatch?: (data: ShareMatchData) => void;
  readOnly?: boolean;
}

export default function KnockoutTree({ matches, onScoreSubmit, onResetScore, onShareMatch, readOnly = false }: KnockoutTreeProps) {
  const roundOf16Matches = matches.filter((m) => m.round === 'round-of-16');
  const qfMatches = matches.filter((m) => m.round === 'quarterfinal');
  const sfMatches = matches.filter((m) => m.round === 'semifinal');
  const finalMatch = matches.find((m) => m.round === 'final');

  if (!finalMatch) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-[#557890] bg-[radial-gradient(ellipse_at_86%_48%,rgba(202,42,48,0.13),transparent_32%),linear-gradient(135deg,#102f50,#0a2240_60%,#241a32)] p-4 shadow-[0_14px_32px_rgba(0,9,22,0.48)] sm:p-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="h-7 w-1.5 rounded-full bg-[#CA2A30] shadow-[0_0_16px_rgba(202,42,48,0.7)]" />
        <h2 className="font-orbitron text-base font-black uppercase tracking-[0.1em] text-white sm:text-lg">
          The Tribunal
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-[#2475AC] to-transparent" />
      </div>

      <div className="flex min-w-fit items-center justify-center gap-5 py-3 sm:gap-6">
        {roundOf16Matches.length > 0 && (
          <>
            <div className="flex flex-shrink-0 flex-col gap-4">
              <p className="mb-1 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                Round of 16
              </p>
              <div className="flex flex-col gap-4">
                {roundOf16Matches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onScoreSubmit={onScoreSubmit}
                    onReset={onResetScore}
                    onShareMatch={onShareMatch}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            </div>
            <div className="flex-shrink-0 text-xl font-bold text-[#3DE0FC]/70" aria-hidden="true">
              →
            </div>
          </>
        )}

        {/* Quarter Finals Column (if any QFs exist) */}
        {qfMatches.length > 0 && (
          <>
            <div className="flex flex-shrink-0 flex-col gap-4">
              <p className="mb-1 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                {qfMatches.length === 1 ? 'Play-In Quarter Final' : 'Quarter Finals'}
              </p>
              <div className="flex flex-col justify-center gap-6">
                {qfMatches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onScoreSubmit={onScoreSubmit}
                    onReset={onResetScore}
                    onShareMatch={onShareMatch}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            </div>

            {/* QF → SF Connectors */}
            <div
              className="flex flex-shrink-0 flex-col justify-around"
              style={{ height: Math.max(260, qfMatches.length * 130) }}
              aria-hidden="true"
            >
              <svg width="40" height={Math.max(260, qfMatches.length * 130)} className="overflow-visible">
                <path
                  d={`M 0 65 Q 20 65 20 ${Math.max(130, qfMatches.length * 65)} Q 20 ${Math.max(195, qfMatches.length * 130 - 65)} 40 ${Math.max(195, qfMatches.length * 130 - 65)}`}
                  stroke="rgba(61, 224, 252, 0.45)"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            </div>
          </>
        )}

        {/* Semi Finals Column (if any SFs exist) */}
        {sfMatches.length > 0 && (
          <>
            <div className="flex flex-shrink-0 flex-col gap-4">
              <p className="mb-1 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#9fc6da]">
                Semi Finals
              </p>
              <div className="flex flex-col justify-center gap-6">
                {sfMatches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onScoreSubmit={onScoreSubmit}
                    onReset={onResetScore}
                    onShareMatch={onShareMatch}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            </div>

            {/* SF → Final Connector */}
            <div
              className="flex flex-shrink-0 flex-col justify-around"
              style={{ height: Math.max(180, sfMatches.length * 130) }}
              aria-hidden="true"
            >
              <svg width="40" height={Math.max(180, sfMatches.length * 130)} className="overflow-visible">
                <path
                  d={`M 0 65 Q 20 65 20 ${Math.max(90, sfMatches.length * 65)} Q 20 ${Math.max(130, sfMatches.length * 130 - 65)} 40 ${Math.max(130, sfMatches.length * 130 - 65)}`}
                  stroke="rgba(233, 119, 245, 0.55)"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </div>
          </>
        )}

        {/* Final Column */}
        <div className="flex flex-shrink-0 flex-col items-center">
          <p className="mb-2 text-center text-xs font-bold uppercase tracking-[0.22em] text-[#E977F5]">
            Final
          </p>
          <div className="rounded-xl bg-white shadow-[0_0_30px_rgba(202,42,48,0.62),0_0_58px_rgba(202,42,48,0.28)]">
            <MatchCard match={finalMatch} onScoreSubmit={onScoreSubmit} onReset={onResetScore} onShareMatch={onShareMatch} readOnly={readOnly} />
          </div>
        </div>
      </div>
    </div>
  );
}
