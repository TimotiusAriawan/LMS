import Link from 'next/link';
import { Brand } from '@/components/ui';
export default function NotFound() {
  return (
    <main id="main" className="standalone-state">
      <Brand />
      <span className="eyebrow">404 · TERSESAT SEBENTAR</span>
      <h1>
        Jalan belajarmu
        <br />
        masih panjang.
      </h1>
      <p>Halaman ini belum ada. Yuk, kembali ke tempat yang tepat.</p>
      <Link className="btn btn-primary" href="/">
        Kembali ke beranda
      </Link>
    </main>
  );
}
