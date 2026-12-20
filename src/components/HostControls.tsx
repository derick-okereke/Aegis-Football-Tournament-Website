'use client';

import { ChangeEvent, useEffect, useState } from 'react';
import { HOST_EVENT, HOST_TOKEN_KEY, setHostToken } from '@/lib/host';
import { TournamentState } from '@/lib/types';

const STATE_KEY = 'aegis-season-2-state';

export default function HostControls() {
  const [host, setHost] = useState(false);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const update = () => setHost(!!sessionStorage.getItem(HOST_TOKEN_KEY));
    update();
    window.addEventListener(HOST_EVENT, update);
    return () => window.removeEventListener(HOST_EVENT, update);
  }, []);

  async function authenticate() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/host/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'authenticate', pin }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not authenticate.');
      setHostToken(result.token);
      setPin(''); setOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not authenticate.'); }
    finally { setBusy(false); }
  }

  function exportState() {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) { setError('There is no tournament state to export.'); setOpen(true); return; }
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state: JSON.parse(raw) }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'aegis-tournament-backup.json'; anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importState(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !window.confirm('Replace the current tournament with this backup?')) return;
    try {
      const parsed = JSON.parse(await file.text());
      const state = (parsed.state ?? parsed) as TournamentState;
      if (!state?.config || !Array.isArray(state.players) || !Array.isArray(state.groupMatches) || !Array.isArray(state.knockoutMatches)) throw new Error('This file is not a valid Aegis tournament backup.');
      window.dispatchEvent(new CustomEvent('aegis-state-import', { detail: state }));
      setError('Backup restored.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not import this backup.'); }
  }

  return <>
    {host ? <div className="flex items-center gap-1">
      <details className="relative">
      <summary className="cursor-pointer list-none rounded-md bg-[#3DE0FC] px-1.5 py-2 text-[8px] font-bold uppercase tracking-wider text-[#031B36] sm:px-2.5 sm:text-[9px]">Backup</summary>
        <div className="absolute right-0 top-full z-[60] mt-2 grid min-w-28 gap-1 rounded-lg border border-[#2475AC] bg-[#0a2948] p-2 shadow-xl">
          <button type="button" onClick={exportState} className="rounded px-3 py-2 text-left text-xs text-[#c7dce9] hover:bg-[#153C6A]">Export JSON</button>
          <label className="cursor-pointer rounded px-3 py-2 text-xs text-[#c7dce9] hover:bg-[#153C6A]">Import JSON<input type="file" accept="application/json,.json" className="sr-only" onChange={importState} /></label>
        </div>
      </details>
      <button type="button" onClick={() => setHostToken(null)} className="rounded-md bg-[#3DE0FC] px-1.5 py-2 text-[8px] font-black uppercase tracking-wider text-[#031B36] sm:px-3 sm:text-[10px]">Host ✓</button>
    </div> : <button type="button" onClick={() => { setError(''); setOpen(true); }} className="rounded-md bg-[#3DE0FC] px-2 py-2 text-[9px] font-bold uppercase tracking-wider text-[#031B36] sm:px-3 sm:text-[10px]">Host</button>}
    {open && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#03101f]/80 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="host-title" className="w-full max-w-sm rounded-2xl border border-[#2475AC] bg-[#0a2948] p-6 shadow-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#3DE0FC]">Tournament access</p><h2 id="host-title" className="mt-2 font-orbitron text-xl font-black text-white">Host mode</h2>
        <p className="mt-2 text-sm text-[#c7dce9]">Enter your host PIN to manage the live tournament.</p>
        <input autoFocus type="password" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') void authenticate(); }} aria-label="Host PIN" placeholder="4–6 digit PIN" className="mt-5 h-12 w-full rounded-lg border border-[#2475AC] bg-[#031B36] px-4 font-orbitron text-lg tracking-[0.35em] text-white outline-none focus:border-[#3DE0FC]" />
        {error && <p role="alert" className="mt-3 text-sm text-[#E977F5]">{error}</p>}
        <div className="mt-5 flex justify-end gap-2"><button onClick={() => setOpen(false)} className="rounded-md px-4 py-2 text-sm text-[#c7dce9]">Cancel</button><button disabled={busy || pin.length < 4} onClick={() => void authenticate()} className="home-primary rounded-md px-4 py-2 text-sm font-bold disabled:opacity-50">{busy ? 'Checking…' : 'Unlock'}</button></div>
      </section>
    </div>}
  </>;
}

