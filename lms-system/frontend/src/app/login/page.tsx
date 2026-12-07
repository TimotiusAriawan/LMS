'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Brand, FormMessage } from '@/components/ui';
import { useAuth } from '@/components/auth-provider';
import { api, post } from '@/lib/api';
import type { User } from '@/lib/types';

function afterLogin(user: User) {
  const next = new URLSearchParams(window.location.search).get('next');
  if (next === '/games' || next === '/games/count-saga') return next;
  return user.role === 'STUDENT' ? '/lms' : '/lms/admin';
}

export default function LoginPage() {
  const { user, setUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    api<{ demoEnabled: boolean }>('/auth/config')
      .then((d) => setDemo(d.demoEnabled))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!authLoading && user) router.replace(afterLogin(user));
  }, [user, authLoading, router]);
  async function signIn(data: unknown, path: string) {
    setBusy(true);
    setError('');
    try {
      const result = await post<{ user: User }>(path, data);
      setUser(result.user);
      router.replace(afterLogin(result.user));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="login-page">
      <section className="login-story">
        <Brand />
        <div className="login-story-copy">
          <span className="eyebrow">RUANG KECIL UNTUK MIMPI BESARMU.</span>
          <h1>
            Senang kamu
            <br />
            <span className="serif-word">kembali belajar.</span>
          </h1>
          <p>
            Pelan-pelan juga tetap maju.
            <br />
            Hari ini, kita lanjutkan satu langkah lagi.
          </p>
        </div>
        <div className="login-mascot">
          <Image
            src="/images/timosha-penguin.png"
            alt="Pinguin TIMOSHA siap menemani belajar"
            width={400}
            height={450}
            priority
          />
          <span className="floating-note">
            <Sparkles size={18} /> Kamu punya banyak potensi.
          </span>
        </div>
        <small>SEMANGAT BELAJAR, PASTI BISA.</small>
      </section>
      <section className="login-form-section">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} /> Kembali ke beranda
        </Link>
        <div className="login-form-wrap">
          <span className="icon-well mint">
            <GraduationCap size={27} />
          </span>
          <h2>{register ? 'Mulai langkah pertamamu.' : 'Halo, teman belajar!'}</h2>
          <p>
            {register
              ? 'Satu akun Student untuk ruang belajar dan semua game Timosha.'
              : 'Masuk dan lanjutkan rasa penasaranmu.'}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void signIn(
                {
                  email: f.get('email'),
                  password: f.get('password'),
                  ...(register ? { name: f.get('name') } : {}),
                },
                register ? '/auth/register' : '/auth/login',
              );
            }}
          >
            {register && (
              <label>
                Nama lengkap
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Nama panggilan yang bikin nyaman"
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="kamu@email.com"
              />
            </label>
            <label>
              Kata sandi
              <span className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={register ? 'new-password' : 'current-password'}
                  required
                  minLength={8}
                  maxLength={72}
                  placeholder={register ? 'Minimal 8 karakter' : 'Masukkan kata sandimu'}
                />
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            <FormMessage error={error} />
            <button className="btn btn-primary btn-full" disabled={busy}>
              {busy ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <>
                  {register ? 'Buat akun' : 'Masuk ruang belajar'}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
          <p className="login-switch">
            {register ? 'Sudah punya akun?' : 'Baru di TIMOSHA?'}{' '}
            <button
              onClick={() => {
                setRegister(!register);
                setError('');
              }}
            >
              {register ? 'Masuk di sini' : 'Buat akun Timosha'}
            </button>
          </p>
          {demo && (
            <div className="demo-login">
              <span>JELAJAHI DENGAN AKUN CONTOH</span>
              <div>
                <button
                  className="btn btn-outline"
                  disabled={busy}
                  onClick={() => void signIn({ role: 'STUDENT' }, '/auth/demo')}
                >
                  <GraduationCap size={17} /> Sebagai murid
                </button>
                <button
                  className="btn btn-outline"
                  disabled={busy}
                  onClick={() => void signIn({ role: 'LECTURER' }, '/auth/demo')}
                >
                  <ShieldCheck size={17} /> Sebagai Lecturer
                </button>
              </div>
              <small>Data dan tarif pada akun contoh bersifat ilustratif.</small>
            </div>
          )}
          <div className="login-help">
            <ShieldCheck size={15} />
            <span>Akses materi diatur tutor sesuai kebutuhan belajarmu.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
