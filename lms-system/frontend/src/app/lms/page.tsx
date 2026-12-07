'use client';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  MapPin,
  MonitorPlay,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useResource } from '@/lib/api';
import type { Dashboard } from '@/lib/types';
import { ErrorState, Loading, ProgressBar, SubjectIcon } from '@/components/ui';
import { formatDate, formatTime, percent } from '@/lib/utils';

export default function DashboardPage() {
  const { data, error, loading, refresh } = useResource<Dashboard>('/dashboard');
  const reduced = useReducedMotion();
  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const nextLesson = data.subjects
    .flatMap((s) =>
      s.chapters.flatMap((c) =>
        c.lessons.map((l) => ({ ...l, subject: s.name, color: s.color, chapter: c.title })),
      ),
    )
    .find((l) => !l.completed);
  const nextSession = data.upcomingSessions[0];
  const completion = percent(data.stats.completedLessons, data.stats.totalLessons);
  const maxActivity = Math.max(1, ...data.activity.map((a) => a.count));
  const stats = [
    {
      label: 'Materi dipahami',
      value: String(data.stats.completedLessons).padStart(2, '0'),
      suffix: `dari ${data.stats.totalLessons} materi`,
      icon: BookOpen,
      color: 'mint',
    },
    {
      label: 'Rata-rata nilai',
      value: data.stats.averageScore ?? '—',
      suffix: `${data.stats.quizAttempts} kali mencoba`,
      icon: Target,
      color: 'peach',
    },
    {
      label: 'Waktu belajar',
      value: data.stats.studyMinutes,
      suffix: 'menit materi selesai',
      icon: Clock3,
      color: 'lilac',
    },
    {
      label: 'Langkah konsisten',
      value: data.stats.streak,
      suffix: 'hari berturut-turut',
      icon: Flame,
      color: 'butter',
    },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-heading">
        <div>
          <span className="eyebrow">SEMANGAT BARU, LANGKAH BARU.</span>
          <h1>
            Halo, {data.user.name.split(' ')[0]} <span className="greeting-wave">✦</span>
          </h1>
          <p>Senang melihatmu lagi. Hari ini, kita pahami satu hal baru, yuk.</p>
        </div>
        <div className="date-chip">
          <CalendarDays size={16} />
          {formatDate(new Date().toISOString(), { weekday: 'short', year: 'numeric' })}
        </div>
      </div>
      <div className="dashboard-layout">
        <div className="dashboard-primary">
          <section className="dashboard-welcome">
            <div className="welcome-grid" />
            <div className="welcome-copy">
              <span className="welcome-label">
                <span /> SETIAP LANGKAHMU BERARTI
              </span>
              <h2>
                Pelan-pelan,
                <br />
                kamu <span className="serif-word">pasti bisa.</span>
              </h2>
              <p>
                Belajar bukan soal siapa yang paling cepat.
                <br />
                Ini tentang kamu yang terus mau mencoba.
              </p>
              <Link
                href={nextLesson ? `/lms/materi/${nextLesson.slug}` : '/lms/materi'}
                className="btn btn-primary"
              >
                Lanjut belajar <ArrowRight size={16} />
              </Link>
            </div>
            <div className="welcome-mascot">
              <div className="mascot-halo" />
              <Image
                src="/images/timosha-penguin.png"
                alt="Pinguin TIMOSHA menemani belajarmu"
                width={300}
                height={340}
                priority
              />
              <span className="mascot-caption">your little study buddy ♡</span>
            </div>
            <span className="welcome-star">✦</span>
          </section>
          <div className="stat-grid">
            {stats.map((s) => (
              <section className="stat-card" key={s.label}>
                <span className={`stat-icon ${s.color}`}>
                  <s.icon size={19} />
                </span>
                <span className="stat-label">{s.label}</span>
                <strong>
                  {s.value}
                  <small>
                    {s.label === 'Rata-rata nilai' && data.stats.averageScore !== null
                      ? '/100'
                      : ''}
                  </small>
                </strong>
                <span className="stat-foot">{s.suffix}</span>
              </section>
            ))}
          </div>
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>
                Lanjutkan rasa penasaranmu
                <span className="tiny-spark">
                  <Sparkles size={14} />
                </span>
              </h2>
              <Link href="/lms/materi">
                Semua materi <ArrowRight size={15} />
              </Link>
            </div>
            {nextLesson ? (
              <Link href={`/lms/materi/${nextLesson.slug}`} className="continue-card">
                <div className="continue-illustration mint">
                  <span className="equation">x²</span>
                  <span className="equation-small">+ bx + c</span>
                  <span className="equation-spark">✦</span>
                </div>
                <div className="continue-copy">
                  <div className="card-meta">
                    <span className={`subject-tag ${nextLesson.color}`}>{nextLesson.subject}</span>
                    <span>
                      <Clock3 size={12} />
                      {nextLesson.durationMinutes} menit
                    </span>
                  </div>
                  <h3>{nextLesson.title}</h3>
                  <p>{nextLesson.description}</p>
                  <span className="continue-chapter">{nextLesson.chapter}</span>
                </div>
                <span className="continue-play">
                  <Play size={17} fill="currentColor" />
                </span>
              </Link>
            ) : (
              <div className="all-done">
                <Check size={24} />
                <div>
                  <h3>Semua materi yang tersedia sudah kamu selesaikan!</h3>
                  <p>Ulangi latihan atau diskusikan langkah selanjutnya bersama tutor.</p>
                </div>
              </div>
            )}
          </section>
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>
                Ruang belajarmu <span className="count-badge">{data.subjects.length}</span>
              </h2>
              <Link href="/lms/materi">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            <div className="dashboard-subjects">
              {data.subjects.slice(0, 3).map((s) => (
                <Link
                  href={`/lms/materi?mapel=${s.slug}`}
                  className={`learning-subject-card ${s.color}`}
                  key={s.id}
                >
                  <div className="learning-subject-top">
                    <span className="subject-symbol">
                      <SubjectIcon icon={s.icon} size={28} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <h3>{s.name}</h3>
                  <p>
                    {s.chapters.length} bab · {s.totalLessons} materi
                  </p>
                  <div className="subject-progress-label">
                    <span>
                      {s.completedLessons}/{s.totalLessons} selesai
                    </span>
                    <strong>{percent(s.completedLessons, s.totalLessons)}%</strong>
                  </div>
                  <ProgressBar
                    value={percent(s.completedLessons, s.totalLessons)}
                    label={`Progres ${s.name}`}
                  />
                </Link>
              ))}
            </div>
          </section>
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>Jejak latihanmu</h2>
              <Link href="/lms/kuis">
                Latihan lagi <ArrowRight size={15} />
              </Link>
            </div>
            <div className="recent-attempts">
              {data.recentAttempts.length ? (
                data.recentAttempts.slice(0, 3).map((a) => (
                  <Link href={`/lms/kuis/${a.slug}`} className="attempt-row" key={a.id}>
                    <span className={`icon-well ${a.color}`}>
                      <Target size={19} />
                    </span>
                    <div>
                      <h3>{a.title}</h3>
                      <p>
                        {a.subject}
                        <span>·</span>
                        {formatDate(a.createdAt)}
                      </p>
                    </div>
                    <span className={`attempt-score ${a.score >= 75 ? 'score-good' : ''}`}>
                      {a.score}
                      <small>/100</small>
                    </span>
                    <ChevronRight size={16} />
                  </Link>
                ))
              ) : (
                <div className="compact-empty">
                  Jejak pertamamu dimulai dari satu percobaan.{' '}
                  <Link href="/lms/kuis">
                    Coba latihan <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          </section>
        </div>
        <aside className="dashboard-aside">
          <section className="next-session-card">
            <div className="section-title-row">
              <h2>Sesi berikutnya</h2>
              <span className="mini-icon">
                <CalendarDays size={17} />
              </span>
            </div>
            {nextSession ? (
              <>
                <div className="session-date-block">
                  <span>
                    {formatDate(nextSession.scheduledAt, { day: '2-digit', month: undefined })}
                  </span>
                  <div>
                    <strong>
                      {formatDate(nextSession.scheduledAt, {
                        weekday: 'long',
                        day: undefined,
                        month: undefined,
                      })}
                    </strong>
                    <small>
                      {formatDate(nextSession.scheduledAt, {
                        day: undefined,
                        month: 'long',
                        year: 'numeric',
                      })}
                    </small>
                  </div>
                  <span className="session-status-dot" />
                </div>
                <span className="subject-tag mint">{nextSession.subject}</span>
                <h3>{nextSession.title}</h3>
                <div className="session-details">
                  <span>
                    <Clock3 size={15} />
                    {formatTime(nextSession.scheduledAt)} WIB · {nextSession.durationMinutes} menit
                  </span>
                  <span>
                    {nextSession.mode === 'ONLINE' ? (
                      <MonitorPlay size={15} />
                    ) : (
                      <MapPin size={15} />
                    )}
                    {nextSession.mode === 'ONLINE'
                      ? 'Online · tautan dari tutor'
                      : 'Tatap muka · Kuala, Semarang'}
                  </span>
                </div>
                <Link href="/lms/sesi" className="btn btn-outline btn-full">
                  Detail jadwal <ArrowUpRight size={16} />
                </Link>
              </>
            ) : (
              <div className="compact-empty">
                <p>Belum ada sesi berikutnya. Jadwalkan waktu belajar bersama tutor.</p>
                <a href="https://wa.me/6285878494771" target="_blank" rel="noopener noreferrer">
                  Tanya jadwal <ArrowUpRight size={15} />
                </a>
              </div>
            )}
          </section>
          <section className="activity-card">
            <div className="section-title-row">
              <h2>Ritme belajarmu</h2>
              <TrendingUp size={18} />
            </div>
            <p>Langkah kecil dalam 7 hari terakhir.</p>
            <div
              className="activity-chart"
              role="img"
              aria-label={data.activity.map((a) => `${a.label}: ${a.count} aktivitas`).join(', ')}
            >
              {data.activity.map((a, i) => (
                <div className={`activity-column ${i === 6 ? 'today' : ''}`} key={a.date}>
                  <span className="activity-count">{a.count}</span>
                  <div className="activity-bar-wrap">
                    <div
                      className="activity-bar"
                      style={{ height: `${Math.max(5, (a.count / maxActivity) * 100)}%` }}
                    />
                  </div>
                  <span>{a.label.replace('.', '')}</span>
                </div>
              ))}
            </div>
            <div className="activity-legend">
              <span />
              Materi selesai & kuis dikerjakan
            </div>
          </section>
          <section className="weekly-goal">
            <div
              className="goal-ring"
              style={{ '--progress': `${completion * 3.6}deg` } as React.CSSProperties}
            >
              <div>
                <strong>{completion}%</strong>
                <small>dipahami</small>
              </div>
            </div>
            <h3>Satu-satu, sampai paham.</h3>
            <p>
              {data.stats.completedLessons} dari {data.stats.totalLessons} materi sudah kamu
              selesaikan. Setiap langkahmu layak dirayakan.
            </p>
            <Link href="/lms/materi">
              Lihat perjalananmu <ArrowRight size={14} />
            </Link>
          </section>
          <div className="little-note">
            <span>✳</span>
            <p>
              “Nggak harus langsung bisa.
              <br />
              Yang penting, <strong>mau mencoba.</strong>”
            </p>
            <small>pengingat kecil dari TIMOSHA</small>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
