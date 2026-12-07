'use client';
import { BookOpen, CalendarDays, CheckCircle2, Clock3, ShieldCheck, Target } from 'lucide-react';
import { useResource } from '@/lib/api';
import type { ParentReport as Report } from '@/lib/types';
import { Brand, ErrorState, Loading, ProgressBar } from './ui';
import { formatDate, percent } from '@/lib/utils';
export function ParentReport({ token }: { token: string }) {
  const { data, error, loading, refresh } = useResource<Report>(
    `/reports/${encodeURIComponent(token)}`,
  );
  return (
    <div className="parent-report">
      <header>
        <Brand />
        <span className="report-private">
          <ShieldCheck size={16} />
          Laporan pribadi
        </span>
      </header>
      <main id="main">
        {loading ? (
          <Loading />
        ) : error || !data ? (
          <ErrorState message={error} retry={refresh} />
        ) : (
          <>
            <div className="report-heading">
              <span className="eyebrow">SETIAP KEMAJUAN LAYAK DILIHAT.</span>
              <h1>
                Perjalanan belajar
                <br />
                <span className="serif-word">{data.student.name}.</span>
              </h1>
              <p>{data.student.gradeLabel} · Ringkasan perkembangan bersama TIMOSHA Tutor</p>
            </div>
            <div className="report-stats">
              {[
                {
                  label: 'Materi dipahami',
                  value: `${data.stats.completedLessons}/${data.stats.totalLessons}`,
                  icon: BookOpen,
                },
                { label: 'Rata-rata kuis', value: data.stats.averageScore ?? '—', icon: Target },
                { label: 'Percobaan kuis', value: data.stats.quizAttempts, icon: CheckCircle2 },
              ].map((s) => (
                <div key={s.label}>
                  <s.icon size={23} />
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
            <section className="report-section">
              <h2>Perkembangan per mapel</h2>
              {data.subjects.map((s) => (
                <div className="report-subject" key={s.name}>
                  <div>
                    <strong>{s.name}</strong>
                    <span>
                      {s.completedLessons} dari {s.totalLessons} materi dipahami
                    </span>
                  </div>
                  <ProgressBar value={percent(s.completedLessons, s.totalLessons)} />
                </div>
              ))}
            </section>
            <section className="report-section">
              <h2>Latihan terakhir</h2>
              {data.recentAttempts.length ? (
                data.recentAttempts.map((a) => (
                  <div className="report-attempt" key={a.id}>
                    <div>
                      <h3>{a.title}</h3>
                      <p>
                        {a.subject} · {formatDate(a.createdAt)}
                      </p>
                    </div>
                    <strong>
                      {a.score}
                      <small>/100</small>
                    </strong>
                  </div>
                ))
              ) : (
                <p>Belum ada kuis yang dikerjakan.</p>
              )}
            </section>
            <section className="report-section">
              <h2>Catatan pertemuan</h2>
              {data.sessions.length ? (
                data.sessions.map((s, i) => (
                  <div className="report-session" key={i}>
                    <span className="icon-well mint">
                      <CalendarDays size={20} />
                    </span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>
                        {formatDate(s.scheduledAt)} · {s.durationMinutes} menit · {s.subject}
                      </p>
                      {s.studentNotes && <blockquote>{s.studentNotes}</blockquote>}
                    </div>
                  </div>
                ))
              ) : (
                <p>Catatan akan tersedia setelah pertemuan selesai.</p>
              )}
            </section>
            <div className="report-expiry">
              <Clock3 size={16} />
              Tautan ini berlaku hingga {formatDate(data.expiresAt, { year: 'numeric' })}. Mohon
              simpan untuk penggunaan pribadi.
            </div>
          </>
        )}
      </main>
      <footer>Belajar jadi lebih mudah bersama TIMOSHA Tutor.</footer>
    </div>
  );
}
