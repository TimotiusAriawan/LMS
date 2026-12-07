'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  LockKeyhole,
  Search,
} from 'lucide-react';
import { useResource } from '@/lib/api';
import type { Subject } from '@/lib/types';
import { EmptyState, ErrorState, Loading, ProgressBar, SubjectIcon } from '@/components/ui';
import { percent, whatsapp } from '@/lib/utils';

function Materials() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [selected, setSelected] = useState(params.get('mapel') || 'all');
  const [filter, setFilter] = useState('all');
  const { data, error, loading, refresh } = useResource<Subject[]>('/subjects');
  useEffect(() => {
    setSearch(params.get('q') || '');
    setSelected(params.get('mapel') || 'all');
  }, [params]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const matches = data
    .filter((s) => selected === 'all' || s.slug === selected)
    .map((s) => ({
      ...s,
      chapters: s.chapters
        .map((c) => ({
          ...c,
          lessons: c.lessons.filter(
            (l) =>
              `${s.name} ${c.title} ${l.title} ${l.description}`
                .toLowerCase()
                .includes(search.toLowerCase()) &&
              (filter === 'all' || (filter === 'done' ? l.completed : !l.completed)),
          ),
        }))
        .filter((c) => c.lessons.length),
    }))
    .filter((s) => s.chapters.length);
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PAHAMI DENGAN CARAMU SENDIRI.</span>
          <h1>
            Materi belajarku <BookOpen className="heading-icon" size={29} />
          </h1>
          <p>Baca, pahami, dan kunjungi lagi. Semua mengikuti ritmemu.</p>
        </div>
        <span className="soft-label">
          {data.reduce((n, s) => n + s.totalLessons, 0)} materi tersedia
        </span>
      </div>
      <div className="filter-bar">
        <div className="search-field">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari konsep yang ingin kamu pahami…"
            aria-label="Cari materi"
          />
        </div>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          aria-label="Filter mata pelajaran"
        >
          <option value="all">Semua mapel</option>
          {data.map((s) => (
            <option value={s.slug} key={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-tabs" role="tablist" aria-label="Status materi">
        {[
          ['all', 'Semua materi'],
          ['continue', 'Belum selesai'],
          ['done', 'Sudah dipahami'],
        ].map(([value, label]) => (
          <button
            role="tab"
            aria-selected={filter === value}
            className={filter === value ? 'active' : ''}
            key={value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {matches.length ? (
        <div className="materials-grid">
          {matches.map((s) => (
            <section className="material-subject" key={s.id}>
              <div className={`material-subject-heading ${s.color}`}>
                <span className="subject-symbol">
                  <SubjectIcon icon={s.icon} size={28} />
                </span>
                <div>
                  <h2>{s.name}</h2>
                  <p>{s.description}</p>
                </div>
                {!s.enrolled && <LockKeyhole size={18} />}
              </div>
              <div className="material-subject-body">
                <div className="subject-progress-label">
                  <span>
                    {s.completedLessons} dari {s.totalLessons} materi dipahami
                  </span>
                  <strong>{percent(s.completedLessons, s.totalLessons)}%</strong>
                </div>
                <ProgressBar
                  value={percent(s.completedLessons, s.totalLessons)}
                  label={`Progres ${s.name}`}
                />
                {s.chapters.map((c) => (
                  <details className="chapter-details" key={c.id} open>
                    <summary>
                      <span>
                        <small>{c.gradeLabel}</small>
                        {c.title}
                      </span>
                      <ChevronDown size={17} />
                    </summary>
                    <div className="lesson-list">
                      {c.lessons.map((l) =>
                        s.enrolled ? (
                          <Link
                            className="lesson-list-item"
                            href={`/lms/materi/${l.slug}`}
                            key={l.id}
                          >
                            <span className={`lesson-check ${l.completed ? 'done' : ''}`}>
                              {l.completed ? <Check size={14} /> : <BookOpen size={14} />}
                            </span>
                            <span>
                              <strong>{l.title}</strong>
                              <small>
                                <Clock3 size={11} />
                                {l.durationMinutes} menit{l.completed && ' · Sudah dipahami'}
                              </small>
                            </span>
                            <ArrowRight size={15} />
                          </Link>
                        ) : (
                          <div className="lesson-list-item locked" key={l.id}>
                            <LockKeyhole size={16} />
                            <span>
                              <strong>{l.title}</strong>
                              <small>Akses belum diaktifkan</small>
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </details>
                ))}
                {!s.enrolled && (
                  <a
                    href={whatsapp(`Halo Tutor! Saya ingin akses materi ${s.name}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-full"
                  >
                    Tanya akses materi <ArrowRight size={15} />
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada materi yang cocok">
          Coba kata kunci lain atau ubah filtermu. Jika akses belum aktif, hubungi tutor untuk
          menambahkan materi.
        </EmptyState>
      )}
    </div>
  );
}
export default function MaterialsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Materials />
    </Suspense>
  );
}
