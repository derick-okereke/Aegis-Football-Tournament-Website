'use client';

import { useSound } from './SoundProvider';

export default function MuteToggle() {
  const { muted, toggleMute } = useSound();

  return (
    <button
      type="button"
      onClick={toggleMute}
      title={muted ? 'Unmute audio' : 'Mute audio'}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#3DE0FC] ${
        muted
          ? 'border-[#733E85]/60 bg-[#733E85]/20 hover:bg-[#733E85]/35'
          : 'border-[#2475AC] bg-[#153C6A]/80 hover:border-[#3DE0FC]'
      }`}
      aria-label={muted ? 'Unmute' : 'Mute'}
    >
      {muted ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#b8d0e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3DE0FC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      )}
    </button>
  );
}
