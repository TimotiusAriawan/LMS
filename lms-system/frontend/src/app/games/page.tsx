import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from './playlist.module.css';
import { GameAccount } from './game-account';

export const metadata: Metadata = { title: 'Game Playlist' };

export default function GamesPage() {
  return (
    <main id="main" className={styles.arcade}>
      <header className={styles.header}>
        <Link href="/"><span aria-hidden="true">←</span> Kembali ke beranda</Link>
        <GameAccount returnTo="/games" />
      </header>
      <div className={styles.content}>
        <h1>Game Playlist</h1>
        <article className={styles.feature}>
          <Image
            src="/games/count-saga/play/assets/map.webp"
            alt="Peta petualangan Count Saga"
            width={850}
            height={500}
            unoptimized
            priority
            className={styles.cover}
          />
          <div className={styles.detail}>
            <h2>Count Saga</h2>
            <p>Taklukkan 25 tahap aritmetika dan lima pertarungan bos.</p>
            <Link href="/games/count-saga" className={styles.play}>
              Main Count Saga <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </article>
      </div>
      <footer className={styles.footer}>© 2026 Timosha Learning. All Rights Reserved.</footer>
    </main>
  );
}
