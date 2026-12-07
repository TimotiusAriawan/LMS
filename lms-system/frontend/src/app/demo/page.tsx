import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Brand } from '@/components/ui';
import { QuizRunner } from '@/components/quiz-runner';
export const metadata: Metadata = { title: 'Coba latihan matematika' };
export default function DemoPage() {
  return (
    <div className="public-demo">
      <header className="public-demo-header">
        <Brand />
        <Link className="text-button" href="/login">
          Masuk LMS <ArrowUpRight size={16} />
        </Link>
      </header>
      <main id="main">
        <Link className="back-link" href="/">
          <ArrowLeft size={16} />
          Kembali ke beranda
        </Link>
        <div className="demo-notice">
          <span className="status-indicator" />
          CONTOH RUANG BELAJAR · HASIL TIDAK DISIMPAN KE AKUN
        </div>
        <QuizRunner demo />
      </main>
      <footer>Belajar jadi lebih mudah bersama TIMOSHA Tutor.</footer>
    </div>
  );
}
