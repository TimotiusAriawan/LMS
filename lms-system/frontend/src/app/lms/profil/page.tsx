'use client';
import { useState } from 'react';
import { ArrowUpRight, Check, LoaderCircle, Settings2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { FormMessage } from '@/components/ui';
import { patch } from '@/lib/api';
import type { User } from '@/lib/types';
import { initials, whatsapp } from '@/lib/utils';
export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  if (!user) return null;
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">KENALAN LEBIH DEKAT.</span>
          <h1>
            Profil & pengaturan <Settings2 className="heading-icon" size={29} />
          </h1>
          <p>Ruang belajar yang mengenalmu dengan lebih baik.</p>
        </div>
      </div>
      <div className="profile-layout">
        <section className="profile-card">
          <div className="profile-cover" />
          <span className="avatar profile-avatar">{initials(user.name)}</span>
          <h2>{user.name}</h2>
          <span className="subject-tag mint">
            {user.role === 'STUDENT' ? 'Murid TIMOSHA' : 'Tutor TIMOSHA'}
          </span>
          <p>{user.gradeLabel}</p>
          <small>{user.email}</small>
          {user.email.endsWith('@demo.timosha.local') && (
            <div className="demo-account-note">
              Ini akun contoh. Konten, progres, dan tarif sesi digunakan untuk mencoba aplikasi.
            </div>
          )}
        </section>
        <section className="settings-card">
          <h2>Informasi personal</h2>
          <p>Gunakan nama yang nyaman untuk disapa.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError('');
              setSuccess('');
              const f = new FormData(e.currentTarget);
              try {
                const updated = await patch<User>('/profile', {
                  name: f.get('name'),
                  gradeLabel: f.get('gradeLabel'),
                });
                setUser(updated);
                setSuccess('Profilmu sudah diperbarui.');
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Nama lengkap
              <input
                name="name"
                defaultValue={user.name}
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              Email akun
              <input value={user.email} type="email" disabled />
              <small>Perubahan email dibantu oleh tutor.</small>
            </label>
            <label>
              Kelas / jenjang
              <input
                name="gradeLabel"
                defaultValue={user.gradeLabel}
                required
                minLength={2}
                maxLength={100}
                placeholder="Contoh: Kelas 10 · SMA"
              />
            </label>
            <FormMessage error={error} success={success} />
            <button disabled={busy} className="btn btn-primary">
              {busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}Simpan
              perubahan
            </button>
          </form>
          <div className="account-support">
            <ShieldCheck size={21} />
            <div>
              <h3>Butuh bantuan dengan akunmu?</h3>
              <p>Hubungi tutor untuk perubahan akses materi atau bantuan login.</p>
              <a
                href={whatsapp('Halo Tutor! Saya membutuhkan bantuan dengan akun LMS.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                Hubungi tutor <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
