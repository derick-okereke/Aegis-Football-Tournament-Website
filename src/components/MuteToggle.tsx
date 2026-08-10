'use client';

import { useSound } from './SoundProvider';

export default function MuteToggle() {
  const { muted, toggleMute } = useSound();

  return (
    <button
      onClick={toggleMute}
      title={muted ? 'Unmute audio' : 'Mute audio'}
      className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200"
      style={{
        background: muted ? 'rgba(74,74,106,0.2)' : 'rgba(201,162,39,0.12)',
        border: muted ? '1px solid rgba(74,74,106,0.3)' : '1px solid rgba(201,162,39,0.25)',
      }}
      aria-label={muted ? 'Unmute' : 'Mute'}
    >
      {muted ? (
        // Speaker with X — muted
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4A4A6A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        // Speaker with waves — unmuted
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      )}
    </button>
  );
}
