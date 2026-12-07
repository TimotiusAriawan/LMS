'use client';
import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  MonitorPlay,
} from 'lucide-react';
import { useResource } from '@/lib/api';
import type { Session } from '@/lib/types';
import { EmptyState, ErrorState, Loading } from '@/components/ui';
import { formatDate, formatTime, rupiah, whatsapp } from '@/lib/utils';

export default function SessionsPage() {
  const { data, error, loading, refresh } = useResource<Session[]>('/sessions');
  const [tab, setTab] = useState('upcoming');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const filtered = data
    .filter(
      (s) =>
        tab === 'all' || (tab === 'upcoming' ? s.status === 'SCHEDULED' : s.status === 'COMPLETED'),
    )
    .sort((a, b) =>
      tab === 'upcoming'
        ? +new Date(a.scheduledAt) - +new Date(b.scheduledAt)
        : +new Date(b.scheduledAt) - +new Date(a.scheduledAt),
    );
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADA WAKTU UNTUK BERTANYA.</span>
          <h1>
            Jadwal & sesi <CalendarDays className="heading-icon" size={29} />
          </h1>
          <p>Waktu belajarmu, catatan pertemuanmu, dan langkah berikutnya.</p>
        </div>
        <a
          className="btn btn-primary"
          href={whatsapp('Halo Tutor! Saya ingin mengatur jadwal les berikutnya.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Atur sesi berikutnya <MessageCircle size={16} />
        </a>
      </div>
      <div className="filter-tabs" role="tablist" aria-label="Status sesi">
        {[
          ['upcoming', 'Akan datang'],
          ['completed', 'Sudah selesai'],
          ['all', 'Semua sesi'],
        ].map(([value, label]) => (
          <button
            role="tab"
            aria-selected={tab === value}
            className={tab === value ? 'active' : ''}
            key={value}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="session-list">
          {filtered.map((s) => (
            <section className="session-card" key={s.id}>
              <div className={`session-calendar ${s.status === 'COMPLETED' ? 'mint' : 'peach'}`}>
                <strong>{formatDate(s.scheduledAt, { day: '2-digit', month: undefined })}</strong>
                <span>{formatDate(s.scheduledAt, { day: undefined, month: 'short' })}</span>
              </div>
              <div className="session-card-main">
                <div className="card-meta">
                  <span className="subject-tag mint">{s.subject}</span>
                  <span className={`status-pill ${s.status.toLowerCase()}`}>
                    {s.status === 'COMPLETED'
                      ? 'Selesai'
                      : s.status === 'CANCELLED'
                        ? 'Dibatalkan'
                        : new Date(s.scheduledAt) < new Date()
                          ? 'Menunggu catatan tutor'
                          : 'Terjadwal'}
                  </span>
                </div>
                <h2>{s.title}</h2>
                <div className="session-inline-details">
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(s.scheduledAt, { weekday: 'long', year: 'numeric' })}
                  </span>
                  <span>
                    <Clock3 size={14} />
                    {formatTime(s.scheduledAt)} WIB · {s.durationMinutes} menit
                  </span>
                  <span>
                    {s.mode === 'ONLINE' ? <MonitorPlay size={14} /> : <MapPin size={14} />}
                    {s.mode === 'ONLINE' ? 'Online' : 'Kuala, Semarang'}
                  </span>
                </div>
                {s.studentNotes && (
                  <div className="session-note">
                    <strong>Catatan dari tutor</strong>
                    <p>{s.studentNotes}</p>
                  </div>
                )}
              </div>
              <div className="session-card-side">
                <span className={`payment-label ${s.paymentStatus === 'PAID' ? 'paid' : ''}`}>
                  {s.paymentStatus === 'PAID' ? 'Sudah dibayar' : 'Belum dibayar'}
                </span>
                <strong>{rupiah(s.priceRupiah)}</strong>
                {s.status === 'SCHEDULED' && (
                  <a
                    className="btn btn-outline btn-sm"
                    href={
                      s.meetingUrl ||
                      whatsapp(
                        `Halo Tutor! Saya ingin konfirmasi sesi "${s.title}" tanggal ${formatDate(s.scheduledAt)}.`,
                      )
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.meetingUrl ? 'Buka pertemuan' : 'Hubungi tutor'}
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="Waktu berikutnya bisa kita sepakati">
          Belum ada sesi di bagian ini. Hubungi tutor lewat WhatsApp untuk mengatur jadwal yang
          cocok.
        </EmptyState>
      )}
      <p className="section-note">
        Semua jam ditampilkan dalam WIB. Jadwal disepakati bersama tutor melalui WhatsApp.
      </p>
    </div>
  );
}
