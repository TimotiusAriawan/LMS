'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';

export function GameAccount() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Link href="/lms/profil">Akun Timosha</Link>;
  return <Link href="/login?next=/games/count-saga">Masuk untuk simpan progres</Link>;
}
