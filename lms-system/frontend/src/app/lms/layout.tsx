import type { Metadata } from 'next';
import { AppShell } from '@/components/app-shell';
export const metadata: Metadata = {
  title: 'Ruang belajarmu',
  robots: { index: false, follow: false },
};
export default function LmsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
