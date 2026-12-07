import type { Metadata } from 'next';
import { ParentReport } from '@/components/parent-report';
export const metadata: Metadata = {
  title: 'Laporan perkembangan belajar',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};
export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ParentReport token={token} />;
}
