import type { Metadata, Viewport } from 'next';
import { AuthProvider } from '@/components/auth-provider';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import './responsive.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Timosha Learning — Belajar jadi lebih mudah', template: '%s · Timosha Learning' },
  description:
    'Les privat SD, SMP, dan SMA di Semarang dan online. Belajar 90 menit, jadwal fleksibel, bayar per pertemuan. Materi, latihan, dan progres dalam satu ruang belajar.',
  openGraph: {
    title: 'Timosha Learning — Ruang untuk tumbuh, berani untuk bisa.',
    description: 'Les privat fleksibel dan ruang belajar yang mendukung setiap langkahmu.',
    locale: 'id_ID',
    type: 'website',
  },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f8f9f5' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Lewati ke konten
        </a>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
