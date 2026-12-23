import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

type HostPayload = { action?: 'authenticate' | 'update' | 'reset'; pin?: string; token?: string; id?: string; season?: number; state?: unknown; version?: number };
const failures = new Map<string, { count: number; until: number }>();
const TOKEN_TTL = 8 * 60 * 60 * 1000;

function response(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function signature(value: string): string {
  return createHmac('sha256', process.env.HOST_PIN ?? '').update(value).digest('hex');
}

function constantTimeEqual(left: string, right: string): boolean {
  const a = createHash('sha256').update(left).digest();
  const b = createHash('sha256').update(right).digest();
  return timingSafeEqual(a, b);
}

function issueToken(): string {
  const expires = String(Date.now() + TOKEN_TTL);
  return `${expires}.${signature(expires)}`;
}

function validToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expires, supplied] = token.split('.');
  if (!expires || !supplied || Number(expires) < Date.now()) return false;
  const expected = signature(expires);
  return constantTimeEqual(supplied, expected);
}

function clientKey(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function validTournamentState(value: unknown, season: number): boolean {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  const config = state.config as Record<string, unknown> | undefined;
  if (!config || !Array.isArray(config.selectedPlayerIds) || !Array.isArray(state.players) || !Array.isArray(state.groupMatches) || !Array.isArray(state.knockoutMatches)) return false;
  if (config.season !== season || config.selectedPlayerIds.some((id) => typeof id !== 'string')) return false;
  const players = state.players as Array<Record<string, unknown>>;
  const ids = players.map((player) => player?.id);
  if (ids.some((id) => typeof id !== 'string') || new Set(ids).size !== ids.length) return false;
  if (config.selectedPlayerIds.length !== ids.length || config.selectedPlayerIds.some((id) => !ids.includes(id))) return false;
  const validMatches = (matches: unknown[]) => matches.every((match) => {
    if (!match || typeof match !== 'object') return false;
    const row = match as Record<string, unknown>;
    return typeof row.id === 'string' && (row.scoreA === null || (Number.isInteger(row.scoreA) && (row.scoreA as number) >= 0)) && (row.scoreB === null || (Number.isInteger(row.scoreB) && (row.scoreB as number) >= 0));
  });
  return validMatches(state.groupMatches as unknown[]) && validMatches(state.knockoutMatches as unknown[]);
}

export async function POST(request: NextRequest) {
  const hostPin = process.env.HOST_PIN;
  if (!hostPin || !/^\d{4,6}$/.test(hostPin)) return response('Host access is not configured.', 503);
  let body: HostPayload;
  try { body = await request.json() as HostPayload; } catch { return response('Invalid request.', 400); }

  if (body.action === 'authenticate') {
    const key = clientKey(request);
    const record = failures.get(key);
    if (record && record.until > Date.now() && record.count >= 5) return response('Too many attempts. Try again later.', 429);
    const supplied = typeof body.pin === 'string' ? body.pin : '';
    const matches = constantTimeEqual(supplied, hostPin);
    if (!matches) {
      const current = record && record.until > Date.now() ? record : { count: 0, until: Date.now() + 15 * 60 * 1000 };
      current.count += 1;
      failures.set(key, current);
      return response('Incorrect PIN.', 401);
    }
    failures.delete(key);
    return Response.json({ token: issueToken(), expiresIn: TOKEN_TTL });
  }

  if (!['update', 'reset'].includes(body.action ?? '') || !validToken(body.token)) return response('Host session expired. Enter the PIN again.', 401);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return response('Supabase server access is not configured.', 503);
  if (!body.id || !/^season-\d+$/.test(body.id) || typeof body.season !== 'number' || !Number.isInteger(body.season) || body.id !== `season-${body.season}` || typeof body.version !== 'number' || !Number.isInteger(body.version)) return response('Invalid tournament update.', 400);

  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (body.action === 'reset') {
    const removed = await fetch(`${url}/rest/v1/tournaments?id=eq.${encodeURIComponent(body.id)}&version=eq.${body.version}`, { method: 'DELETE', headers, cache: 'no-store' });
    if (!removed.ok) return response('Could not reset the live tournament.', 502);
    const rows = await removed.json() as unknown[];
    if (rows.length) return Response.json({ reset: true });
    // If no row exists at all (e.g. tournament never synced while offline), treat reset as succeeded.
    const existing = await fetch(`${url}/rest/v1/tournaments?select=version&id=eq.${encodeURIComponent(body.id)}`, { headers, cache: 'no-store' });
    if (!existing.ok) return response('Could not verify the live tournament state.', 502);
    const found = await existing.json() as Array<{ version?: number }>;
    if (!found.length) return Response.json({ reset: true });
    return response('The tournament changed on another device. Refresh before resetting.', 409);
  }
  if (!body.state || !validTournamentState(body.state, body.season)) return response('Invalid tournament state.', 400);
  const update = await fetch(`${url}/rest/v1/tournaments?id=eq.${encodeURIComponent(body.id)}&version=eq.${body.version}`, {
    method: 'PATCH', headers,
    body: JSON.stringify({ season: body.season, status: (body.state as { config?: { locked?: boolean } }).config?.locked ? 'complete' : 'active', state: body.state, version: body.version + 1, updated_at: new Date().toISOString() }),
    cache: 'no-store',
  });
  if (!update.ok) return response('Could not save the live tournament.', 502);
  const updated = await update.json() as unknown[];
  if (updated.length) return Response.json({ version: body.version + 1 });
  if (body.version !== 0) return response('The tournament changed on another device. Refresh before editing.', 409);

  // Only the first write needs an insert. Every later save uses the single
  // version-guarded PATCH above, avoiding an extra database round trip.
  const insert = await fetch(`${url}/rest/v1/tournaments`, {
    method: 'POST', headers,
    body: JSON.stringify({ id: body.id, season: body.season, name: `Season ${body.season}`, status: 'active', version: 1, state: body.state }),
    cache: 'no-store',
  });
  if (insert.ok) return Response.json({ version: 1 });
  if (insert.status === 409) return response('The tournament changed on another device. Refresh before editing.', 409);
  return response('Could not create the live tournament row.', 502);
}
