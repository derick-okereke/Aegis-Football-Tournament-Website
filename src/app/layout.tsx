import type { Metadata } from 'next';
import { Inter, Rajdhani, Orbitron } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import { SoundProvider } from '@/components/SoundProvider';
import PageMusicController from '@/components/PageMusicController';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-rajdhani',
  display: 'swap',
});

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-orbitron',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Aegis — Championship Tournament',
  description:
    'The Aegis: An 8-player single-laptop football tournament. Group stage seeding, The Tribunal knockout bracket, one champion.',
  icons: {
    icon: '/aegis-logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${rajdhani.variable} ${orbitron.variable}`}>
      <body className="min-h-screen" style={{ fontFamily: 'var(--font-inter), sans-serif' }}>
        <SoundProvider>
          <PageMusicController />
          <Nav />
          <main>{children}</main>
        </SoundProvider>
      </body>
    </html>
  );
}
