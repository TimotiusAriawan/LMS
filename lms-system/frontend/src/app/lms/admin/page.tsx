'use client';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  FileText,
  Link2,
  LoaderCircle,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Target,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { EmptyState, ErrorState, FormMessage, Loading, Modal } from '@/components/ui';
import { patch, post, useResource } from '@/lib/api';
import type { Session, TutorChapter, TutorOverview, TutorStudent } from '@/lib/types';
import { formatDate, formatTime, initials, rupiah } from '@/lib/utils';

type EditableLesson = TutorChapter['lessons'][number];
type DraftQuestion = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};
const newQuestion = (): DraftQuestion => ({
  prompt: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
});

export default function TutorPage() {
  const { user } = useAuth();
  const { data, error, loading, refresh } = useResource<TutorOverview>('/tutor/overview');
  const [tab, setTab] = useState('overview');
  const [modal, setModal] = useState<'lesson' | 'quiz' | 'session' | 'student' | 'notes' | null>(
    null,
  );
  const [editingLesson, setEditingLesson] = useState<EditableLesson | null>(null);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [enrolling, setEnrolling] = useState<TutorStudent | null>(null);
  const [enrollmentIds, setEnrollmentIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<DraftQuestion[]>([newQuestion()]);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [reportUrl, setReportUrl] = useState('');
  if (user?.role === 'STUDENT')
    return (
      <ErrorState message="Studio ini khusus tutor. Buka ringkasan belajarmu melalui navigasi." />
    );
  if (loading) return <Loading text="Menyiapkan studio tutor…" />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const subjects = data.subjects;
  const studentList = data.students.filter((s) =>
    `${s.name} ${s.email} ${s.gradeLabel}`.toLowerCase().includes(search.toLowerCase()),
  );
  const upcoming = data.sessions
    .filter((s) => s.status === 'SCHEDULED')
    .sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt));
  const allLessons = data.chapters.flatMap((c) =>
    c.lessons.map((l) => ({ ...l, subjectName: c.subject.name, chapterName: c.title })),
  );
  function open(type: typeof modal, lesson?: EditableLesson) {
    setModal(type);
    setEditingLesson(lesson || null);
    setFormError('');
    setQuestions([newQuestion()]);
  }
  async function mutate(action: () => Promise<unknown>, success: string, close = true) {
    setBusy(true);
    setFormError('');
    try {
      await action();
      setNotice(success);
      if (close) {
        setModal(null);
        setEnrolling(null);
      }
      refresh();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function sessionTable(sessions: Session[]) {
    return sessions.length ? (
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Murid & sesi</th>
              <th>Waktu (WIB)</th>
              <th>Status sesi</th>
              <th>Pembayaran</th>
              <th>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td>
                  <strong>{s.student?.name}</strong>
                  <span>{s.title}</span>
                </td>
                <td>
                  {formatDate(s.scheduledAt)}
                  <span>
                    {formatTime(s.scheduledAt)} · {s.durationMinutes} menit ·{' '}
                    {s.mode === 'ONLINE' ? 'Online' : 'Tatap muka'}
                  </span>
                </td>
                <td>
                  <select
                    aria-label={`Status sesi ${s.title}`}
                    value={s.status}
                    disabled={busy}
                    onChange={(e) =>
                      void mutate(
                        () => patch(`/tutor/sessions/${s.id}`, { status: e.target.value }),
                        'Status sesi diperbarui.',
                        false,
                      )
                    }
                  >
                    <option value="SCHEDULED">Terjadwal</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="CANCELLED">Dibatalkan</option>
                  </select>
                </td>
                <td>
                  <button
                    disabled={busy}
                    className={`payment-toggle ${s.paymentStatus === 'PAID' ? 'paid' : ''}`}
                    onClick={() =>
                      void mutate(
                        () =>
                          patch(`/tutor/sessions/${s.id}`, {
                            paymentStatus: s.paymentStatus === 'PAID' ? 'UNPAID' : 'PAID',
                          }),
                        'Pembayaran diperbarui.',
                        false,
                      )
                    }
                  >
                    {s.paymentStatus === 'PAID' ? 'Lunas' : 'Belum dibayar'}
                  </button>
                  <span>{rupiah(s.priceRupiah)}</span>
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label={`Edit catatan ${s.title}`}
                    onClick={() => {
                      setEditingSession(s);
                      open('notes');
                    }}
                  >
                    <FileText size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <EmptyState title="Belum ada sesi">
        Tambahkan jadwal pertama setelah menyepakatinya dengan murid.
      </EmptyState>
    );
  }
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">STUDIO TUTOR · TIMOSHA</span>
          <h1>
            Rawat setiap kemajuan. <span className="heading-spark">✦</span>
          </h1>
          <p>Kelola ruang belajar yang membantu muridmu terus bertumbuh.</p>
        </div>
        <button className="btn btn-primary" onClick={() => open('session')}>
          <Plus size={17} />
          Jadwalkan sesi
        </button>
      </div>
      <div className="tutor-stat-grid">
        {[
          {
            label: 'Murid dalam bimbingan',
            value: data.stats.students,
            icon: Users,
            color: 'mint',
          },
          {
            label: 'Sesi terjadwal',
            value: data.stats.scheduled,
            icon: CalendarDays,
            color: 'peach',
          },
          { label: 'Pertemuan selesai', value: data.stats.completed, icon: Check, color: 'lilac' },
          {
            label: 'Pembayaran belum lunas',
            value: rupiah(data.stats.unpaidRupiah),
            icon: Wallet,
            color: 'butter',
          },
        ].map((s) => (
          <div className="tutor-stat-card" key={s.label}>
            <span className={`icon-well ${s.color}`}>
              <s.icon size={21} />
            </span>
            <div>
              <span>{s.label}</span>
              <strong>{s.value}</strong>
            </div>
          </div>
        ))}
      </div>
      <FormMessage success={notice} error={!modal && !enrolling ? formError : ''} />
      <div className="filter-tabs tutor-tabs" role="tablist" aria-label="Bagian studio tutor">
        {[
          ['overview', 'Ringkasan'],
          ['students', 'Murid'],
          ['content', 'Materi & kuis'],
          ['sessions', 'Semua sesi'],
          ['reports', 'Laporan orang tua'],
        ].map(([value, label]) => (
          <button
            role="tab"
            aria-selected={tab === value}
            key={value}
            className={tab === value ? 'active' : ''}
            onClick={() => {
              setTab(value);
              setFormError('');
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'overview' && (
        <>
          <div className="tutor-overview-banner">
            <span className="icon-well mint">
              <ShieldCheck size={27} />
            </span>
            <div>
              <h2>Setiap murid, perjalanan yang berbeda.</h2>
              <p>
                Catat sesi dengan konsisten, sesuaikan akses materi, dan bagikan perkembangan yang
                bermakna.
              </p>
            </div>
            <button className="text-button" onClick={() => setTab('students')}>
              Lihat murid <ArrowRight size={16} />
            </button>
          </div>
          <section className="table-card">
            <div className="table-card-heading">
              <h2>Pertemuan berikutnya</h2>
              <button className="text-button" onClick={() => setTab('sessions')}>
                Semua sesi <ArrowRight size={15} />
              </button>
            </div>
            {sessionTable(upcoming.slice(0, 5))}
          </section>
          <div className="tutor-shortcuts">
            <button onClick={() => open('lesson')}>
              <span className="icon-well mint">
                <BookOpen />
              </span>
              <h3>Tambahkan bekal belajar</h3>
              <p>Tulis materi yang bisa dikunjungi murid lagi.</p>
              <ArrowUpRight size={19} />
            </button>
            <button onClick={() => open('quiz')}>
              <span className="icon-well peach">
                <Target />
              </span>
              <h3>Buat tantangan baru</h3>
              <p>Soal, pilihan jawaban, dan pembahasan.</p>
              <ArrowUpRight size={19} />
            </button>
            <button onClick={() => setTab('reports')}>
              <span className="icon-well lilac">
                <Link2 />
              </span>
              <h3>Bagikan kemajuan</h3>
              <p>Laporan orang tua dengan tautan terbatas.</p>
              <ArrowUpRight size={19} />
            </button>
          </div>
        </>
      )}
      {tab === 'students' && (
        <section className="table-card">
          <div className="table-card-heading">
            <h2>Murid dalam bimbinganmu</h2>
            <button className="btn btn-primary btn-sm" onClick={() => open('student')}>
              <Plus size={15} />
              Tambah murid
            </button>
          </div>
          <div className="table-search search-field">
            <Search size={16} />
            <input
              aria-label="Cari murid"
              placeholder="Cari nama, kelas, atau email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Murid</th>
                  <th>Kelas</th>
                  <th>Akses mapel</th>
                  <th>Perjalanan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {studentList.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="student-cell">
                        <span className="avatar">{initials(s.name)}</span>
                        <div>
                          <strong>{s.name}</strong>
                          <span>{s.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{s.gradeLabel}</td>
                    <td>
                      <div className="enrollment-tags">
                        {s.enrollments.length ? (
                          s.enrollments.map((e) => <span key={e.subject.id}>{e.subject.name}</span>)
                        ) : (
                          <span>Belum ada akses</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {s._count.progress} materi<span>{s._count.attempts} latihan dicoba</span>
                    </td>
                    <td>
                      <button
                        className="text-button"
                        onClick={() => {
                          setEnrolling(s);
                          setEnrollmentIds(s.enrollments.map((e) => e.subject.id));
                          setFormError('');
                        }}
                      >
                        Atur akses <Settings2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!studentList.length && (
              <EmptyState title="Belum ada murid yang cocok">
                Tambahkan murid atau coba kata kunci lain.
              </EmptyState>
            )}
          </div>
        </section>
      )}
      {tab === 'students' && data.pendingStudents.length > 0 && (
        <section className="table-card pending-students">
          <div className="table-card-heading">
            <div>
              <h2>Murid baru yang menunggu bimbingan</h2>
              <p>Akun dibuat mandiri. Tambahkan ke bimbinganmu, lalu atur akses mapelnya.</p>
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama & email</th>
                  <th>Jenjang</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.pendingStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.name}</strong>
                      <span>{student.email}</span>
                    </td>
                    <td>{student.gradeLabel}</td>
                    <td>
                      <button
                        disabled={busy}
                        className="text-button"
                        onClick={() =>
                          void mutate(
                            () => post(`/tutor/students/${student.id}/assign`),
                            'Murid ditambahkan ke bimbinganmu. Atur akses mapelnya.',
                            false,
                          )
                        }
                      >
                        Tambahkan ke bimbingan <Plus size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === 'content' && (
        <section className="table-card">
          <div className="table-card-heading">
            <div>
              <h2>Bekal belajar muridmu</h2>
              <p>
                {allLessons.length} materi ·{' '}
                {data.chapters.reduce((n, c) => n + c.quizzes.length, 0)} kuis
              </p>
            </div>
            <div className="inline-actions">
              <button className="btn btn-outline btn-sm" onClick={() => open('quiz')}>
                <Plus size={15} />
                Buat kuis
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => open('lesson')}>
                <Plus size={15} />
                Tambah materi
              </button>
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Materi</th>
                  <th>Mapel & bab</th>
                  <th>Durasi</th>
                  <th>Publikasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {allLessons.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <strong>{l.title}</strong>
                      <span>{l.description}</span>
                    </td>
                    <td>
                      {l.subjectName}
                      <span>{l.chapterName}</span>
                    </td>
                    <td>{l.durationMinutes} menit</td>
                    <td>
                      <span className={`status-pill ${l.isPublished ? 'completed' : 'cancelled'}`}>
                        {l.isPublished ? 'Terbit' : 'Draf'}
                      </span>
                    </td>
                    <td>
                      <button className="text-button" onClick={() => open('lesson', l)}>
                        Edit <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === 'sessions' && (
        <section className="table-card">
          <div className="table-card-heading">
            <h2>Riwayat & jadwal pertemuan</h2>
            <button className="btn btn-primary btn-sm" onClick={() => open('session')}>
              <Plus size={15} />
              Tambah sesi
            </button>
          </div>
          {sessionTable(data.sessions)}
        </section>
      )}
      {tab === 'reports' && (
        <div className="reports-studio">
          <section className="settings-card">
            <span className="icon-well lilac">
              <Link2 size={25} />
            </span>
            <h2>Kemajuan yang bisa dibagikan.</h2>
            <p>
              Orang tua dapat melihat ringkasan belajar melalui tautan ini tanpa login. Tautan
              memiliki masa berlaku dan bisa dicabut.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void mutate(
                  async () => {
                    const result = await post<{ path: string }>('/tutor/reports', {
                      studentId: f.get('studentId'),
                      days: Number(f.get('days')),
                    });
                    setReportUrl(`${window.location.origin}${result.path}`);
                  },
                  'Tautan laporan berhasil dibuat.',
                  false,
                );
              }}
            >
              <label>
                Pilih murid
                <select name="studentId" required>
                  <option value="">Pilih murid</option>
                  {data.students.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Masa berlaku
                <select name="days" defaultValue="7">
                  <option value="1">1 hari</option>
                  <option value="7">7 hari</option>
                  <option value="30">30 hari</option>
                </select>
              </label>
              <button className="btn btn-primary" disabled={busy || !data.students.length}>
                {busy ? <LoaderCircle className="spin" size={16} /> : <Plus size={16} />}Buat tautan
                laporan
              </button>
            </form>
            {reportUrl && (
              <div className="generated-report">
                <label>
                  Tautan baru — simpan sebelum meninggalkan halaman
                  <input value={reportUrl} readOnly onFocus={(e) => e.target.select()} />
                </label>
                <div className="inline-actions">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(reportUrl);
                        setNotice('Tautan disalin.');
                      } catch {
                        setNotice('Pilih teks tautan, lalu salin secara manual.');
                      }
                    }}
                  >
                    <Copy size={15} />
                    Salin tautan
                  </button>
                  <a
                    className="btn btn-primary btn-sm"
                    href={reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka laporan <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            )}
          </section>
          <section className="table-card">
            <div className="table-card-heading">
              <h2>Tautan yang pernah dibuat</h2>
            </div>
            {data.reportLinks.length ? (
              <div className="report-link-list">
                {data.reportLinks.map((l) => (
                  <div key={l.id}>
                    <span className="icon-well lilac">
                      <Link2 size={18} />
                    </span>
                    <div>
                      <strong>{data.students.find((s) => s.id === l.studentId)?.name}</strong>
                      <small>
                        {l.revokedAt
                          ? 'Sudah dicabut'
                          : new Date(l.expiresAt) <= new Date()
                            ? 'Kedaluwarsa'
                            : `Berlaku hingga ${formatDate(l.expiresAt)}`}
                      </small>
                    </div>
                    <button
                      className="text-button danger-text"
                      disabled={busy || !!l.revokedAt}
                      onClick={() =>
                        void mutate(
                          () => post(`/tutor/reports/${l.id}/revoke`),
                          'Tautan laporan dicabut.',
                          false,
                        )
                      }
                    >
                      {l.revokedAt ? 'Dicabut' : 'Cabut'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Belum ada tautan laporan">
                Buat tautan untuk membagikan perkembangan murid.
              </EmptyState>
            )}
          </section>
        </div>
      )}
      {modal && (
        <Modal
          title={
            modal === 'lesson'
              ? editingLesson
                ? 'Perbarui materi belajar'
                : 'Tambahkan materi belajar'
              : modal === 'quiz'
                ? 'Buat latihan baru'
                : modal === 'session'
                  ? 'Jadwalkan sesi belajar'
                  : modal === 'student'
                    ? 'Tambahkan murid'
                    : 'Catatan pertemuan'
          }
          onClose={() => {
            if (!busy) setModal(null);
          }}
        >
          <form
            className="studio-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (modal === 'lesson') {
                const payload = {
                  chapterId: f.get('chapterId'),
                  title: f.get('title'),
                  description: f.get('description'),
                  contentMd: f.get('contentMd'),
                  durationMinutes: Number(f.get('durationMinutes')),
                  isPublished: f.get('isPublished') === 'on',
                };
                void mutate(
                  () =>
                    editingLesson
                      ? patch(`/tutor/lessons/${editingLesson.id}`, payload)
                      : post('/tutor/lessons', payload),
                  'Materi berhasil disimpan.',
                );
              }
              if (modal === 'quiz')
                void mutate(
                  () =>
                    post('/tutor/quizzes', {
                      chapterId: f.get('chapterId'),
                      title: f.get('title'),
                      description: f.get('description'),
                      durationMinutes: Number(f.get('durationMinutes')),
                      questions,
                    }),
                  'Kuis baru siap dikerjakan murid.',
                );
              if (modal === 'session')
                void mutate(
                  () =>
                    post('/tutor/sessions', {
                      studentId: f.get('studentId'),
                      title: f.get('title'),
                      subject: f.get('subject'),
                      scheduledAt: new Date(`${f.get('scheduledAt')}:00+07:00`).toISOString(),
                      durationMinutes: Number(f.get('durationMinutes')),
                      mode: f.get('mode'),
                      priceRupiah: Number(f.get('priceRupiah')),
                    }),
                  'Sesi belajar berhasil dijadwalkan.',
                );
              if (modal === 'student')
                void mutate(
                  () =>
                    post('/tutor/students', {
                      name: f.get('name'),
                      email: f.get('email'),
                      password: f.get('password'),
                      gradeLabel: f.get('gradeLabel'),
                    }),
                  'Murid ditambahkan. Atur akses mapelnya melalui tombol Atur akses.',
                );
              if (modal === 'notes' && editingSession)
                void mutate(
                  () =>
                    patch(`/tutor/sessions/${editingSession.id}`, {
                      studentNotes: f.get('studentNotes'),
                      tutorNotes: f.get('tutorNotes'),
                    }),
                  'Catatan pertemuan disimpan.',
                );
            }}
          >
            {(modal === 'lesson' || modal === 'quiz') && (
              <>
                <label>
                  Bab materi
                  <select
                    name="chapterId"
                    defaultValue={editingLesson?.chapterId || data.chapters[0]?.id}
                    required
                  >
                    {data.chapters.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.subject.name} · {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Judul
                  <input
                    name="title"
                    defaultValue={editingLesson?.title}
                    required
                    minLength={3}
                    maxLength={150}
                    placeholder={
                      modal === 'lesson' ? 'Konsep yang ingin kamu jelaskan' : 'Judul latihan'
                    }
                  />
                </label>
                <label>
                  Deskripsi singkat
                  <textarea
                    name="description"
                    defaultValue={editingLesson?.description}
                    required
                    minLength={3}
                    maxLength={500}
                    rows={2}
                    placeholder="Apa yang akan dipahami murid?"
                  />
                </label>
                <label>
                  Estimasi waktu (menit)
                  <input
                    name="durationMinutes"
                    type="number"
                    min="1"
                    max="180"
                    defaultValue={editingLesson?.durationMinutes || 15}
                    required
                  />
                </label>
              </>
            )}
            {modal === 'lesson' && (
              <>
                <label>
                  Isi materi (Markdown)
                  <textarea
                    className="code-input"
                    name="contentMd"
                    defaultValue={editingLesson?.contentMd || '## Mulai dari sini\n\n'}
                    required
                    minLength={10}
                    maxLength={50000}
                    rows={12}
                  />
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={editingLesson?.isPublished ?? true}
                  />
                  Terbitkan agar dapat dibaca murid yang memiliki akses
                </label>
              </>
            )}
            {modal === 'quiz' && (
              <div className="quiz-builder">
                {questions.map((q, index) => (
                  <fieldset key={index}>
                    <legend>Soal {index + 1}</legend>
                    <label>
                      Pertanyaan
                      <textarea
                        value={q.prompt}
                        required
                        minLength={3}
                        maxLength={2000}
                        onChange={(e) =>
                          setQuestions((old) =>
                            old.map((item, i) =>
                              i === index ? { ...item, prompt: e.target.value } : item,
                            ),
                          )
                        }
                        rows={2}
                      />
                    </label>
                    <div className="builder-options">
                      {q.options.map((o, oi) => (
                        <label key={oi}>
                          {'ABCD'[oi]}
                          <input
                            value={o}
                            required
                            maxLength={500}
                            onChange={(e) =>
                              setQuestions((old) =>
                                old.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        options: item.options.map((option, j) =>
                                          j === oi ? e.target.value : option,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <label>
                      Jawaban benar
                      <select
                        value={q.correctIndex}
                        onChange={(e) =>
                          setQuestions((old) =>
                            old.map((item, i) =>
                              i === index
                                ? { ...item, correctIndex: Number(e.target.value) }
                                : item,
                            ),
                          )
                        }
                      >
                        {q.options.map((_, i) => (
                          <option value={i} key={i}>
                            {'ABCD'[i]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Pembahasan
                      <textarea
                        value={q.explanation}
                        required
                        minLength={3}
                        maxLength={5000}
                        onChange={(e) =>
                          setQuestions((old) =>
                            old.map((item, i) =>
                              i === index ? { ...item, explanation: e.target.value } : item,
                            ),
                          )
                        }
                        rows={3}
                      />
                    </label>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => setQuestions((old) => old.filter((_, i) => i !== index))}
                      >
                        <Trash2 size={14} />
                        Hapus soal ini
                      </button>
                    )}
                  </fieldset>
                ))}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={questions.length >= 50}
                  onClick={() => setQuestions((old) => [...old, newQuestion()])}
                >
                  <Plus size={15} />
                  Tambah soal
                </button>
              </div>
            )}
            {modal === 'student' && (
              <>
                <label>
                  Nama murid
                  <input name="name" required minLength={2} maxLength={100} />
                </label>
                <label>
                  Email
                  <input name="email" type="email" required maxLength={254} />
                </label>
                <label>
                  Kelas / jenjang
                  <input
                    name="gradeLabel"
                    placeholder="Kelas 10 · SMA"
                    required
                    minLength={2}
                    maxLength={100}
                  />
                </label>
                <label>
                  Kata sandi awal
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={72}
                  />
                  <small>
                    Minimal 8 karakter. Sampaikan informasi masuk secara pribadi kepada murid.
                  </small>
                </label>
              </>
            )}
            {modal === 'session' && (
              <>
                <label>
                  Murid
                  <select name="studentId" required>
                    <option value="">Pilih murid</option>
                    {data.students.map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Judul sesi
                  <input
                    name="title"
                    required
                    minLength={3}
                    maxLength={150}
                    placeholder="Contoh: Bedah latihan persamaan kuadrat"
                  />
                </label>
                <label>
                  Mapel
                  <select name="subject" required>
                    {[...new Set(data.chapters.map((c) => c.subject.name))].map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Tanggal & jam (WIB)
                  <input type="datetime-local" name="scheduledAt" required />
                </label>
                <div className="form-grid">
                  <label>
                    Durasi (menit)
                    <input
                      type="number"
                      name="durationMinutes"
                      min="15"
                      max="240"
                      defaultValue="90"
                      required
                    />
                  </label>
                  <label>
                    Mode
                    <select name="mode">
                      <option value="ONLINE">Online</option>
                      <option value="OFFLINE">Tatap muka · Kuala</option>
                    </select>
                  </label>
                </div>
                <label>
                  Tarif yang disepakati (rupiah)
                  <input
                    name="priceRupiah"
                    type="number"
                    min="0"
                    max="10000000"
                    defaultValue="0"
                    required
                  />
                </label>
              </>
            )}
            {modal === 'notes' && editingSession && (
              <>
                <p>
                  {editingSession.student?.name} · {editingSession.title}
                </p>
                <label>
                  Catatan untuk murid & orang tua
                  <textarea
                    name="studentNotes"
                    defaultValue={editingSession.studentNotes}
                    rows={5}
                    maxLength={5000}
                  />
                </label>
                <label>
                  Catatan internal tutor
                  <textarea
                    name="tutorNotes"
                    defaultValue={editingSession.tutorNotes}
                    rows={4}
                    maxLength={5000}
                  />
                  <small>Bagian ini hanya terlihat di studio tutor.</small>
                </label>
              </>
            )}
            <FormMessage error={formError} />
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                disabled={busy}
                onClick={() => setModal(null)}
              >
                Batal
              </button>
              <button className="btn btn-primary" disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}Simpan{' '}
                {modal === 'quiz'
                  ? 'kuis'
                  : modal === 'lesson'
                    ? 'materi'
                    : modal === 'student'
                      ? 'murid'
                      : modal === 'notes'
                        ? 'catatan'
                        : 'sesi'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {enrolling && (
        <Modal
          title={`Akses belajar ${enrolling.name}`}
          onClose={() => {
            if (!busy) setEnrolling(null);
          }}
        >
          <p className="modal-description">
            Pilih mapel yang dapat dibaca dan dikerjakan murid ini.
          </p>
          <div className="enrollment-options">
            {subjects.map((s) => (
              <label className="checkbox-label" key={s.id}>
                <input
                  type="checkbox"
                  checked={enrollmentIds.includes(s.id)}
                  onChange={(e) =>
                    setEnrollmentIds((old) =>
                      e.target.checked ? [...old, s.id] : old.filter((id) => id !== s.id),
                    )
                  }
                />
                {s.name}
              </label>
            ))}
          </div>
          <FormMessage error={formError} />
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setEnrolling(null)} disabled={busy}>
              Batal
            </button>
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={() =>
                void mutate(
                  () =>
                    post(`/tutor/students/${enrolling.id}/enrollments`, {
                      subjectIds: enrollmentIds,
                    }),
                  'Akses belajar diperbarui.',
                )
              }
            >
              <Check size={16} />
              Simpan akses
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
