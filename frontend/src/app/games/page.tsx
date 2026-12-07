import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Timosha Course Interactive Game' };

export default function GamesPage() {
  return (
    <main id="main" className="site-container" style={{ paddingBlock: '3rem' }}>
      <Link href="/" className="text-button">Kembali ke beranda</Link>
      <h1>Timosha Course Interactive Game</h1>
      <section aria-labelledby="math-combat" style={{ marginBlock: '2rem' }}>
        <h2 id="math-combat">Math Combat</h2>
        <p>Tantangan matematika</p>
        <p>Segera hadir</p>
      </section>
    </main>
  );
}
