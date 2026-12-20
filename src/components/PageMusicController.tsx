'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSound } from './SoundProvider';

/**
 * Mounted inside SoundProvider in the layout.
 * Watches the route and switches the background music track accordingly.
 */
export default function PageMusicController() {
  const pathname = usePathname();
  const { playMusic, stopMusic } = useSound();

  useEffect(() => {
    if (pathname === '/') {
      playMusic('home');
    } else if (
      pathname === '/bracket' ||
      pathname === '/table' ||
      pathname === '/stats' ||
      pathname.startsWith('/players/')
    ) {
      playMusic('bracket');
    } else if (pathname === '/champion') {
      playMusic('champion');
    } else {
      stopMusic();
    }
  }, [pathname, playMusic, stopMusic]);

  return null;
}
