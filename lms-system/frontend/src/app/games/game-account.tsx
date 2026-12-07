'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';

export function GameAccount({ returnTo }: { returnTo: '/games' | '/games/count-saga' }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Link href="/lms/profil">Profil</Link>;
  return <Link href={`/login?next=${returnTo}`}>{returnTo === '/games' ? 'Masuk' : 'Masuk untuk simpan progres'}</Link>;
}
