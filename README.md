# Aegis Tournament

## Supabase live tournament setup

Create a Supabase project, then run this SQL in the project SQL editor:

```sql
create table if not exists public.tournaments (
  id text primary key,
  season int not null,
  name text not null,
  status text not null default 'active' check (status in ('active', 'complete')),
  version int not null default 0,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.tournaments enable row level security;
revoke insert, update, delete on public.tournaments from anon, authenticated;
grant select on public.tournaments to anon, authenticated;
drop policy if exists "Anyone can read tournament state" on public.tournaments;
create policy "Anyone can read tournament state"
  on public.tournaments for select to anon, authenticated using (true);

alter table public.tournaments replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.tournaments;
exception when duplicate_object then null;
end $$;
```

Add these environment variables to `.env.local` for local development and to the hosting provider's server environment for deployment:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
HOST_PIN=1234
```

Use a unique 4 to 6 digit `HOST_PIN`. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; never prefix it with `NEXT_PUBLIC_`. Do not commit `.env.local` or real keys. The app is view-only until the public Supabase URL/key are configured. Host score writes require all four values.

Friends can open the site without accounts and follow the live row. Use **Host** in the navigation to unlock score entry. Host sessions last up to eight hours in that browser tab. The host can export or restore a full JSON backup from the navigation controls.

Supabase free projects can pause after 7 days of inactivity. Open the Supabase dashboard (or load the site) the day before an event.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
