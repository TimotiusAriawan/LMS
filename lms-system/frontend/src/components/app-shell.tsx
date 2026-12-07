'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Settings2,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from './auth-provider';
import { Brand, ErrorState, FormMessage, Loading } from './ui';
import { initials, whatsapp } from '@/lib/utils';

const navigation = [
  { href: '/lms', label: 'Ringkasan belajar', icon: LayoutDashboard },
  { href: '/lms/materi', label: 'Materi belajarku', icon: BookOpen },
  { href: '/lms/kuis', label: 'Latihan & kuis', icon: Target },
  { href: '/lms/sesi', label: 'Jadwal & sesi', icon: CalendarDays },
];
export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout, error: authError, refresh: refreshAuth } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!loading && !user && !authError) router.replace('/login');
    else if (user && user.role !== 'STUDENT' && pathname === '/lms') router.replace('/lms/admin');
  }, [user, loading, authError, router, pathname]);
  useEffect(() => {
    setMobileOpen(false);
    setNotifications(false);
  }, [pathname]);
  if (!loading && !user && authError)
    return (
      <main id="main">
        <ErrorState message={authError} retry={() => void refreshAuth()} />
      </main>
    );
  if (loading || !user)
    return (
      <main id="main">
        <Loading />
      </main>
    );
  const current = pathname.startsWith('/lms/admin')
    ? 'Studio Lecturer'
    : pathname.startsWith('/lms/profil')
      ? 'Profil & pengaturan'
      : navigation.find((n) => n.href !== '/lms' && pathname.startsWith(n.href))?.label ||
        'Ringkasan belajar';
  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Tutup navigasi"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`app-sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <Brand small />
          <button
            className="sidebar-close icon-button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup navigasi"
          >
            <X size={20} />
          </button>
        </div>
        <Link href="/lms/profil" className="workspace-pill">
          <span className="workspace-icon">
            <Compass size={17} />
          </span>
          <span>
            Ruang belajarmu<small>{user.gradeLabel}</small>
          </span>
          <ChevronDown size={15} />
        </Link>
        <span className="sidebar-label">JELAJAHI RUANGMU</span>
        <nav className="sidebar-nav" aria-label="Navigasi ruang belajar">
          {user.role !== 'STUDENT' && (
            <Link className={pathname.startsWith('/lms/admin') ? 'active' : ''} href="/lms/admin">
              <Settings2 size={19} />
              Studio Lecturer
              <span className="nav-dot" />
            </Link>
          )}
          <Link href="/games"><Compass size={19} /> Game Playlist</Link>
          {navigation.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={
                (n.href === '/lms' ? pathname === n.href : pathname.startsWith(n.href))
                  ? 'active'
                  : ''
              }
              aria-current={pathname === n.href ? 'page' : undefined}
            >
              <n.icon size={19} />
              {n.label}
              <ChevronRight className="nav-chevron" size={15} />
            </Link>
          ))}
        </nav>
        <div className="sidebar-separator" />
        <nav className="sidebar-nav" aria-label="Pengaturan">
          <Link href="/lms/profil" className={pathname === '/lms/profil' ? 'active' : ''}>
            <Settings2 size={19} />
            Profil & pengaturan
          </Link>
          <Link href="/">
            <Compass size={19} />
            Tentang TIMOSHA
            <ArrowUpRight size={14} className="nav-chevron" />
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-spark">✦</span>
            <h3>Mentok? Cerita, yuk.</h3>
            <p>
              Pertanyaan kecil juga
              <br />
              pantas dapat jawaban.
            </p>
            <a
              href={whatsapp('Halo Tutor! Saya ingin bertanya tentang materi belajar.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat tutor <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="sidebar-account">
            <Link href="/lms/profil">
              <span className="avatar">{initials(user.name)}</span>
              <span>
                <strong>{user.name}</strong>
                <small>{user.role === 'STUDENT' ? 'Student' : user.role === 'ADMIN' ? 'Admin' : 'Lecturer'}</small>
              </span>
            </Link>
            <button
              className="icon-button"
              aria-label="Keluar dari akun"
              onClick={async () => {
                try {
                  await logout();
                  router.push('/login');
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
          <FormMessage error={error} />
        </div>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <div className="breadcrumb">
            <button
              className="mobile-menu icon-button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka navigasi"
            >
              <Menu size={22} />
            </button>
            <span className="breadcrumb-home">Ruang belajar</span>
            <ChevronRight size={14} />
            <strong>{current}</strong>
          </div>
          <div className="app-header-actions">
            <form
              className="header-search"
              onSubmit={(e) => {
                e.preventDefault();
                const q = new FormData(e.currentTarget).get('q');
                router.push(`/lms/materi?q=${encodeURIComponent(String(q || ''))}`);
              }}
            >
              <Search size={16} />
              <input name="q" placeholder="Mau belajar apa?" aria-label="Cari materi belajar" />
              <kbd>↵</kbd>
            </form>
            <div className="notification-wrap">
              <button
                className="icon-button notification-button"
                aria-label="Informasi ruang belajar"
                aria-expanded={notifications}
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={20} />
              </button>
              {notifications && (
                <div className="notification-panel">
                  <span className="icon-well mint">
                    <Sparkles size={18} />
                  </span>
                  <h3>Ruangmu selalu terbuka.</h3>
                  <p>Cek jadwal untuk sesi berikutnya, atau lanjutkan materi yang belum selesai.</p>
                  <Link href="/lms/sesi">
                    Lihat jadwal <ArrowRightIcon />
                  </Link>
                </div>
              )}
            </div>
            <Link href="/lms/profil" className="avatar header-avatar" aria-label="Buka profil">
              {initials(user.name)}
            </Link>
          </div>
        </header>
        <main id="main" className="app-content">
          {children}
        </main>
        <footer className="app-footer">
          <span>Setiap langkah kecilmu berarti.</span>
          <span>
            Timosha Learning <Sparkles size={12} />
          </span>
        </footer>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Navigasi cepat">
        {navigation.map((n) => (
          <Link
            href={n.href}
            key={n.href}
            className={
              (n.href === '/lms' ? pathname === n.href : pathname.startsWith(n.href))
                ? 'active'
                : ''
            }
          >
            <n.icon size={20} />
            <span>
              {
                (
                  {
                    'Ringkasan belajar': 'Beranda',
                    'Materi belajarku': 'Materi',
                    'Latihan & kuis': 'Latihan',
                    'Jadwal & sesi': 'Jadwal',
                  } as Record<string, string>
                )[n.label]
              }
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
function ArrowRightIcon() {
  return <ChevronRight size={15} />;
}
