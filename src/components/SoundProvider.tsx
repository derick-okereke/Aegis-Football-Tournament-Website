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

type SoundName =
  | 'major-button'
  | 'player-select-submit'
  | 'vs-splash'
  | 'draw-reveal'
  | 'award-reveal';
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

function playSynthStinger(name: 'vs-splash' | 'draw-reveal' | 'award-reveal') {
  if (typeof window === 'undefined') return;
  const ctx = Howler.ctx as AudioContext | undefined;
  if (!ctx || ctx.state === 'suspended') return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.18, now);
  master.connect(ctx.destination);

  const notes =
    name === 'vs-splash'
      ? [220, 330, 440, 660]
      : name === 'draw-reveal'
      ? [523.25, 659.25]
      : [440, 554.37, 659.25, 880];

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = name === 'vs-splash' ? 'sawtooth' : 'triangle';
    const start = now + i * (name === 'draw-reveal' ? 0.06 : 0.08);
    const dur = name === 'award-reveal' ? 0.32 : 0.22;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.35, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const sfxRef = useRef<Partial<Record<SoundName, Howl>>>({});
  const musicRef = useRef<Howl | null>(null);
  const currentTrackRef = useRef<MusicTrack | null>(null);

  const sfxLoadedRef = useRef(false);

  const ensureSfxLoaded = useCallback(() => {
    if (sfxLoadedRef.current) return;
    sfxLoadedRef.current = true;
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
  }, []);

  // Load mute preference from localStorage and defer SFX preloading until first interaction
  useEffect(() => {
    const stored = localStorage.getItem(MUTE_KEY);
    const isMuted = stored === 'true';
    Howler.mute(isMuted);
    const frame = requestAnimationFrame(() => setMuted(isMuted));

    // Global click/keydown listener to unlock AudioContext and preload SFX on first user interaction
    const unlockAudio = () => {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume();
      }
      ensureSfxLoaded();
    };
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      Object.values(sfxRef.current).forEach((h) => h?.unload());
    };
  }, [ensureSfxLoaded]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      Howler.mute(next);
      localStorage.setItem(MUTE_KEY, String(next));
      return next;
    });
  }, []);

  const playSound = useCallback(
    (name: SoundName) => {
      if (muted) return;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume();
      }
      ensureSfxLoaded();
      const howl = sfxRef.current[name];
      if (howl) {
        howl.play();
      } else if (name === 'vs-splash' || name === 'draw-reveal' || name === 'award-reveal') {
        playSynthStinger(name);
      }
    },
    [muted, ensureSfxLoaded]
  );

  const retireMusic = useCallback((old: Howl) => {
    old.off('unlock');
    old.off('playerror');
    if (!old.playing()) {
      old.stop();
      old.unload();
      return;
    }
    old.fade(old.volume(), 0, 800);
    old.once('fade', () => {
      old.stop();
      old.unload();
    });
  }, []);

  const playMusic = useCallback((track: MusicTrack) => {
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume();
    }

    // Already playing or loading this track — don't restart
    if (currentTrackRef.current === track) return;

    // Stop/fade out existing music and cancel any pending autoplay unlock
    if (musicRef.current) {
      retireMusic(musicRef.current);
    }

    const srcMap: Record<MusicTrack, string> = {
      home: '/sounds/homepage-music.mp3',
      bracket: '/sounds/brackets-and-cards-page.mp3',
      champion: '/sounds/champion-music.mp3',
    };

    const isLoop = track !== 'champion';
    const targetVolume = track === 'champion' ? 0.85 : 0.35;

    const howl = new Howl({
      src: [srcMap[track]],
      html5: true,
      loop: isLoop,
      volume: 0,
      autoplay: true,
      onplay: () => {
        if (musicRef.current !== howl) {
          howl.stop();
          howl.unload();
          return;
        }
        howl.fade(0, targetVolume, 1200);
      },
      onplayerror: () => {
        howl.once('unlock', () => {
          if (musicRef.current === howl) {
            howl.play();
          }
        });
      },
    });

    musicRef.current = howl;
    currentTrackRef.current = track;
  }, [retireMusic]);

  const stopMusic = useCallback(() => {
    if (musicRef.current) {
      retireMusic(musicRef.current);
      musicRef.current = null;
      currentTrackRef.current = null;
    }
  }, [retireMusic]);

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
