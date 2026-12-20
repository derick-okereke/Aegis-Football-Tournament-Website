'use client';

import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { getPlayer } from '@/lib/players';

export interface ShareMatchData {
  roundLabel: string;
  playerAId: string;
  playerBId: string;
  scoreA: number;
  scoreB: number;
  wentToPenalties?: boolean;
  penaltyScoreA?: number | null;
  penaltyScoreB?: number | null;
}

interface ShareResultModalProps {
  match: ShareMatchData | null;
  onClose: () => void;
}

export default function ShareResultModal({ match, onClose }: ShareResultModalProps) {
  const [aspect, setAspect] = useState<'1:1' | '9:16'>('1:1');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!match) return null;

  const pA = getPlayer(match.playerAId);
  const pB = getPlayer(match.playerBId);
  const aWon =
    match.scoreA > match.scoreB ||
    (match.wentToPenalties && (match.penaltyScoreA ?? 0) > (match.penaltyScoreB ?? 0));
  const bWon =
    match.scoreB > match.scoreA ||
    (match.wentToPenalties && (match.penaltyScoreB ?? 0) > (match.penaltyScoreA ?? 0));

  async function handleExport() {
    if (!cardRef.current || !match) return;
    setBusy(true);
    setStatus(null);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `aegis-${match.playerAId}-vs-${match.playerBId}.png`, {
        type: 'image/png',
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `The Aegis — ${match.roundLabel}`,
          files: [file],
        });
        setStatus('Shared!');
      } else {
        const link = document.createElement('a');
        link.download = `aegis-${match.playerAId}-vs-${match.playerBId}.png`;
        link.href = dataUrl;
        link.click();
        setStatus('Downloaded PNG!');
      }
    } catch {
      setStatus('Could not export image.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#031B36]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Share match result"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#557890] bg-[#0c2a49] p-5 shadow-[0_20px_50px_rgba(0,9,22,0.6)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-orbitron text-base font-black uppercase text-white">
            Share Result Card
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-[#CA2A30] px-3 py-1 text-xs font-bold uppercase text-white hover:bg-[#ad2028]"
          >
            Close
          </button>
        </div>

        {/* Size switcher */}
        <div className="mb-4 flex gap-2">
          {(['1:1', '9:16'] as const).map((ratio) => (
            <button
              key={ratio}
              type="button"
              onClick={() => setAspect(ratio)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
                aspect === ratio
                  ? 'bg-[#3DE0FC] text-[#031B36]'
                  : 'border border-[#2475AC] bg-[#0d2c4c] text-[#c7dce9]'
              }`}
            >
              {ratio === '1:1' ? '1:1 Square' : '9:16 Status'}
            </button>
          ))}
        </div>

        {/* Exportable Card */}
        <div className="flex justify-center overflow-hidden rounded-lg bg-[#031B36] p-3">
          <div
            ref={cardRef}
            className={`relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#2475AC] bg-[#031B36] p-6 text-white ${
              aspect === '1:1' ? 'h-[320px] w-[320px]' : 'h-[420px] w-[236px]'
            }`}
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(61,224,252,0.16), transparent 55%), radial-gradient(circle at 80% 85%, rgba(233,119,245,0.16), transparent 55%)',
            }}
          >
            <div className="flex items-center justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/aegis-logo.png" alt="The Aegis" className="h-9 w-9 object-contain" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9fc6da]">
                The Aegis · S02
              </span>
            </div>

            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#3DE0FC]">
                {match.roundLabel}
              </p>

              <div className={`mt-4 flex items-center justify-center ${aspect === '9:16' ? 'flex-col gap-3' : 'gap-4'}`}>
                <div className="flex flex-col items-center gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pA?.badgeAsset ?? '/aegis-logo.png'}
                    alt={pA?.name ?? ''}
                    className="h-14 w-14 rounded-full border-2 border-[#3DE0FC]/70 object-cover"
                  />
                  <span className={`text-xs font-bold uppercase ${aWon ? 'text-white' : 'text-[#9fc6da]'}`}>
                    {pA?.name ?? match.playerAId}
                  </span>
                </div>

                <div className="text-center">
                  <p className="font-orbitron text-3xl font-black text-white">
                    {match.scoreA} – {match.scoreB}
                  </p>
                  {match.wentToPenalties && (
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E977F5]">
                      ({match.penaltyScoreA}–{match.penaltyScoreB} PENS)
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pB?.badgeAsset ?? '/aegis-logo.png'}
                    alt={pB?.name ?? ''}
                    className="h-14 w-14 rounded-full border-2 border-[#E977F5]/70 object-cover"
                  />
                  <span className={`text-xs font-bold uppercase ${bWon ? 'text-white' : 'text-[#9fc6da]'}`}>
                    {pB?.name ?? match.playerBId}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-center text-[9px] font-bold uppercase tracking-[0.26em] text-[#9fc6da]">
              Full Time Result
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-[#9fc6da]">{status ?? 'Export as PNG or share directly.'}</span>
          <button
            type="button"
            disabled={busy}
            onClick={handleExport}
            className="home-primary rounded-md px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] disabled:opacity-50"
          >
            {busy ? 'Rendering…' : 'Share / Download'}
          </button>
        </div>
      </div>
    </div>
  );
}

