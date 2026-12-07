'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Clock3, Sparkles, Target } from 'lucide-react';
import { useResource } from '@/lib/api';
import type { QuizSummary } from '@/lib/types';
import { EmptyState, ErrorState, Loading } from '@/components/ui';
export default function QuizzesPage() {
  const { data, error, loading, refresh } = useResource<QuizSummary[]>('/quizzes');
  const [filter, setFilter] = useState('all');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const filtered = data.filter(
    (q) => filter === 'all' || (filter === 'new' ? q.lastScore === null : q.lastScore !== null),
  );
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">COBA. PAHAMI. TUMBUH LAGI.</span>
          <h1>
            Latihan & kuis <Target className="heading-icon" size={29} />
          </h1>
          <p>Setiap soal adalah kesempatan mengenal kemampuanmu lebih dekat.</p>
        </div>
      </div>
      <div className="practice-banner">
        <span className="icon-well peach">
          <Sparkles size={24} />
        </span>
        <div>
          <h3>Nilai adalah petunjuk, bukan penentu dirimu.</h3>
          <p>
            Kerjakan dengan tenang. Pembahasan tersedia setelah kamu mengumpulkan semua jawaban.
          </p>
        </div>
      </div>
      <div className="filter-tabs" role="tablist" aria-label="Filter latihan">
        {[
          ['all', 'Semua latihan'],
          ['new', 'Belum dicoba'],
          ['done', 'Pernah dikerjakan'],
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
      {filtered.length ? (
        <div className="quiz-cards">
          {filtered.map((q) => (
            <section className="quiz-card" key={q.id}>
              <div className={`quiz-card-art ${q.chapter.subject.color}`}>
                <Target size={50} strokeWidth={1.2} />
                <span className="quiz-art-spark">✦</span>
                <span className="quiz-art-equation">?</span>
                <span className="pill">{q.chapter.subject.name}</span>
              </div>
              <div className="quiz-card-content">
                <span className="eyebrow">{q.chapter.title}</span>
                <h2>{q.title}</h2>
                <p>{q.description}</p>
                <div className="quiz-card-meta">
                  <span>
                    <Target size={14} />
                    {q.questionCount} soal
                  </span>
                  <span>
                    <Clock3 size={14} />≈{q.durationMinutes} menit
                  </span>
                </div>
                <div className="quiz-card-footer">
                  {q.lastScore !== null ? (
                    <span className="last-score">
                      Nilai terakhir <strong>{q.lastScore}</strong>
                    </span>
                  ) : (
                    <span className="soft-label">Belum dicoba</span>
                  )}
                  <Link href={`/lms/kuis/${q.slug}`} className="btn btn-primary btn-sm">
                    {q.lastScore === null ? 'Mulai latihan' : 'Coba lagi'}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="Ruang untuk tantangan berikutnya">
          Belum ada latihan dalam filter ini. Coba filter lain atau hubungi tutor untuk mengatur
          aksesmu.
        </EmptyState>
      )}
    </div>
  );
}
