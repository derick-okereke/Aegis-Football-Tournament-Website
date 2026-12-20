import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ seasons: [] }, { status: 503 });

  try {
    const response = await fetch(`${url}/rest/v1/tournaments?select=season,state&status=eq.complete&order=season.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: 'no-store',
    });
    if (!response.ok) return NextResponse.json({ seasons: [] }, { status: 502 });
    const rows = await response.json() as Array<{ season?: number; state?: { config?: { locked?: boolean; season?: number } } }>;
    return NextResponse.json({ seasons: rows.filter((row) => Number.isInteger(row.season) && row.state?.config?.locked && row.state.config.season === row.season) });
  } catch {
    return NextResponse.json({ seasons: [] }, { status: 502 });
  }
}
