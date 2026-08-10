'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Howl, Howler } from 'howler';

// ─── Types ───────────────────────────────────────────────────────────────────

type SoundName = 'major-button' | 'player-select-submit';
type MusicTrack = 'home' | 'bracket' | 'champion';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  playSound: (name: SoundName) => void;
  playMusic: (track: MusicTrack) => void;
  stopMusic: () => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const SoundContext = createContext<SoundContextValue>({
  muted: false,
  toggleMute: () => {},
  playSound: () => {},
  playMusic: () => {},
  stopMusic: () => {},
});

const MUTE_KEY = 'aegis-audio-muted';

// ─── Provider ────────────────────────────────────────────────────────────────

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const sfxRef = useRef<Record<SoundName, Howl>>({} as Record<SoundName, Howl>);
  const musicRef = useRef<Howl | null>(null);
  const currentTrackRef = useRef<MusicTrack | null>(null);

  // Load mute preference from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(MUTE_KEY);
    const isMuted = stored === 'true';
    setMuted(isMuted);
    Howler.mute(isMuted);

    // Global click listener to unlock AudioContext on first user interaction
    const unlockAudio = () => {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume();
      }
    };
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Preload SFX sounds
  useEffect(() => {
    sfxRef.current = {
      'major-button': new Howl({
        src: ['/sounds/major-buttons-chime.wav'],
        preload: true,
        volume: 0.7,
      }),
      'player-select-submit': new Howl({
        src: ['/sounds/players-select-submit-chime.wav'],
        preload: true,
        volume: 0.75,
      }),
    };

    return () => {
      Object.values(sfxRef.current).forEach((h) => h.unload());
    };
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      Howler.mute(next);
      localStorage.setItem(MUTE_KEY, String(next));
      return next;
    });
  }, []);

  const playSound = useCallback((name: SoundName) => {
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume();
    }
    const howl = sfxRef.current[name];
    if (howl) howl.play();
  }, []);

  const playMusic = useCallback((track: MusicTrack) => {
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume();
    }

    // Already playing or loading this track — don't restart
    if (currentTrackRef.current === track) return;

    // Fade out existing music
    if (musicRef.current) {
      const old = musicRef.current;
      old.fade(old.volume(), 0, 800);
      old.once('fade', () => old.stop());
    }

    const srcMap: Record<MusicTrack, string> = {
      home: '/sounds/homepage-music.mp3',
      bracket: '/sounds/brackets-and-cards-page.mp3',
      champion: '/sounds/champion-music.mp3',
    };

    const isLoop = track !== 'champion';

    const howl = new Howl({
      src: [srcMap[track]],
      loop: isLoop,
      volume: 0,
      autoplay: true,
      onplayerror: () => {
        howl.once('unlock', () => {
          howl.play();
        });
      },
    });

    howl.fade(0, track === 'champion' ? 0.85 : 0.35, 1200);
    musicRef.current = howl;
    currentTrackRef.current = track;
  }, []);

  const stopMusic = useCallback(() => {
    if (musicRef.current) {
      const old = musicRef.current;
      old.fade(old.volume(), 0, 800);
      old.once('fade', () => old.stop());
      musicRef.current = null;
      currentTrackRef.current = null;
    }
  }, []);

  return (
    <SoundContext.Provider value={{ muted, toggleMute, playSound, playMusic, stopMusic }}>
      {children}
    </SoundContext.Provider>
  );
}

// ─── Consumer Hook ────────────────────────────────────────────────────────────

export function useSound() {
  return useContext(SoundContext);
}
