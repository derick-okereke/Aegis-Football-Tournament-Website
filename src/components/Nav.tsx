'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import MuteToggle from './MuteToggle';
import HostControls from './HostControls';
import { getSupabaseClient } from '@/lib/supabase';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/bracket', label: 'Bracket' },
  { href: '/table', label: 'Standings' },
  { href: '/stats', label: 'Stats' },
];

export default function Nav() {
  const pathname = usePathname();
  const [live, setLive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const showNav =
    pathname === '/bracket' ||
    pathname === '/table' ||
    pathname === '/stats' ||
    pathname === '/champion' ||
    pathname.startsWith('/players/');

  useEffect(() => {
    if (!showNav) return;
    const client = getSupabaseClient();
    const handleOffline = () => setLive(false);
    const handleOnline = () => setLive(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    if (!client) { setLive(false); return () => { window.removeEventListener('offline', handleOffline); window.removeEventListener('online', handleOnline); }; }
    const channel = client.channel('aegis-live-indicator')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournaments' }, () => {})
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));
    return () => { window.removeEventListener('offline', handleOffline); window.removeEventListener('online', handleOnline); void client.removeChannel(channel); };
  }, [showNav]);

  useEffect(() => setMenuOpen(false), [pathname]);

  if (!showNav) return null;

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-[#2475AC]/45 bg-[#031B36]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#3DE0FC]"
          aria-label="The Aegis Home"
        >
          <div className="relative h-9 w-9 flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/aegis-logo.webp"
              alt="The Aegis"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <span className="hidden font-orbitron text-xs font-black uppercase tracking-[0.22em] text-white md:inline">
            The Aegis
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <span className={`flex items-center gap-1 rounded-full border px-1.5 py-1 text-[8px] font-black tracking-wider sm:gap-1.5 sm:px-2 sm:text-[9px] ${live ? 'border-[#E977F5]/50 text-[#E977F5]' : 'border-white/15 text-white/40'}`} aria-label={live ? 'Live connection active' : 'Live connection offline'}>
            <span className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-[#E977F5]' : 'bg-white/35'}`} />LIVE
          </span>
          <div className="hidden sm:block"><HostControls /></div>
          <div className="sm:hidden"><HostControls /></div>
          <div className="hidden sm:block"><MuteToggle /></div>
          <div className="hidden items-center gap-1 sm:flex">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-lg px-1.5 py-2 text-[9px] font-bold uppercase tracking-[0.05em] transition-colors duration-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#3DE0FC] sm:px-4 sm:text-xs sm:tracking-[0.12em] ${
                    isActive
                      ? 'bg-[#3DE0FC] text-[#031B36] shadow-[0_4px_14px_rgba(61,224,252,0.2)]'
                      : 'text-[#b8d0e0] hover:bg-[#153C6A]/45 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <button type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-full border border-[#8cc4dc]/40 bg-white/[0.06] text-[#d9f2ff] shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:hidden">
            <span className="relative block h-4 w-5" aria-hidden="true"><span className={`absolute left-0 top-0 h-0.5 w-5 rounded bg-current transition-transform ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} /><span className={`absolute left-0 top-[7px] h-0.5 w-5 rounded bg-current transition-opacity ${menuOpen ? 'opacity-0' : ''}`} /><span className={`absolute left-0 top-[14px] h-0.5 w-5 rounded bg-current transition-transform ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} /></span>
          </button>
        </div>
      </div>
      {menuOpen && <div className="fixed right-3 top-[4.25rem] z-[55] w-[min(17rem,calc(100vw-1.5rem))] rounded-2xl bg-[#082440]/95 p-3 shadow-[0_18px_48px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:hidden">
        <div className="mb-2 flex items-center justify-between border-b border-white/10 px-2 pb-3"><span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#91c5e1]">Navigate</span><MuteToggle /></div>
        <div className="grid gap-1">{links.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined} className={`rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] transition-colors ${pathname === link.href ? 'bg-[#3DE0FC] text-[#031B36]' : 'text-[#d5e7f0] hover:bg-white/10'}`}>{link.label}<span className="float-right text-[#91c5e1]" aria-hidden="true">↗</span></Link>)}</div>
      </div>}
    </motion.nav>
  );
}



