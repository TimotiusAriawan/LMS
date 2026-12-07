import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '../playlist.module.css';
import { GameAccount } from '../game-account';

export const metadata: Metadata = { title: 'Count Saga' };

export default function CountSagaPage() {
  return (
    <main id="main" className={styles.game}>
      <header className={styles.gameNav}>
        <Link href="/games">← Game Playlist</Link>
        <GameAccount returnTo="/games/count-saga" />
      </header>
      <iframe
        className={styles.frame}
        title="Count Saga"
        src="/games/count-saga/play/index.html?lms=1"
        allow="fullscreen; autoplay"
        allowFullScreen
      />
    </main>
  );
}
