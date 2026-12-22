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
    'Follow The Aegis tournament: meet the challengers, track the bracket, and see who becomes champion.',
  icons: {
    icon: '/aegis-logo.webp',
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
