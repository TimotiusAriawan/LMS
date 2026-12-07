'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { post, useResource } from '@/lib/api';
import type { Quiz, QuizResult } from '@/lib/types';
import { ErrorState, FormMessage, Loading, ProgressBar } from './ui';

export function QuizRunner({ slug, demo = false }: { slug?: string; demo?: boolean }) {
  const endpoint = demo ? '/demo/quiz' : `/quizzes/${encodeURIComponent(slug || '')}`;
  const { data, error, loading, refresh } = useResource<Quiz>(endpoint);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<QuizResult | null>(null);
  if (loading) return <Loading text="Menyiapkan tantangan kecilmu…" />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  const answered = data.questions.filter(
    (_, i) => answers[i] !== null && answers[i] !== undefined,
  ).length;
  async function submit() {
    if (!data || answered !== data.questions.length || busy) return;
    setBusy(true);
    setSubmitError('');
    try {
      setResult(await post<QuizResult>(`${endpoint}/attempts`, { answers }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setSubmitError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (result)
    return (
      <div className="quiz-result">
        <section className="result-celebration">
          <span className="result-star">✦</span>
          <span className="eyebrow">SETIAP PERCOBAAN MEMBAWAMU MAJU.</span>
          <h1>{result.score >= 80 ? 'Lihat, kamu bisa!' : 'Satu langkah lebih paham.'}</h1>
          <p>
            {result.score >= 80
              ? 'Rayakan hasilmu, lalu terus rawat rasa penasaranmu.'
              : 'Jawaban yang belum tepat adalah petunjuk untuk belajar lagi.'}
          </p>
          <div className="result-score">
            <strong>{result.score}</strong>
            <span>/100</span>
          </div>
          <div className="result-summary">
            <span>
              <CheckCircle2 size={17} />
              {result.correct} jawaban tepat
            </span>
            <span>
              <Target size={17} />
              {result.total} soal dicoba
            </span>
          </div>
          <small>
            {result.saved
              ? 'Hasil latihan sudah tersimpan di ruang belajarmu.'
              : 'Ini kuis contoh. Hasil tidak disimpan ke akun.'}
          </small>
          <div className="result-actions">
            <button
              className="btn btn-outline"
              onClick={() => {
                setResult(null);
                setAnswers([]);
                setCurrent(0);
              }}
            >
              <RotateCcw size={16} />
              Coba lagi
            </button>
            <Link href={demo ? '/login' : '/lms'} className="btn btn-primary">
              {demo ? 'Jelajahi ruang belajar' : 'Kembali ke ringkasan'}
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
        <div className="section-title-row">
          <h2>Yuk, pahami pembahasannya.</h2>
          <BookReviewIcon />
        </div>
        <div className="answer-review-list">
          {result.answers.map((a, i) => (
            <section
              className={`answer-review ${a.isCorrect ? 'correct' : 'incorrect'}`}
              key={a.questionId}
            >
              <div className="review-question-number">
                {a.isCorrect ? <Check size={19} /> : <X size={19} />}
              </div>
              <div>
                <span className="eyebrow">
                  SOAL {i + 1} · {a.isCorrect ? 'TEPAT' : 'BELAJAR LAGI'}
                </span>
                <h3>{a.prompt}</h3>
                <p>
                  Jawabanmu: <strong>{a.options[a.selectedIndex]}</strong>
                </p>
                {!a.isCorrect && (
                  <p>
                    Jawaban tepat: <strong>{a.options[a.correctIndex]}</strong>
                  </p>
                )}
                <div className="answer-explanation">
                  <Sparkles size={16} />
                  <p>{a.explanation}</p>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  const question = data.questions[current];
  return (
    <div className="quiz-workspace">
      <div className="quiz-intro">
        <span className={`subject-tag ${data.subject.color}`}>{data.subject.name}</span>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <div className="quiz-meta">
          <span>
            <Target size={15} />
            {data.questions.length} soal pilihan ganda
          </span>
          <span>
            <Clock3 size={15} />
            Estimasi {data.durationMinutes} menit
          </span>
          {demo && (
            <span>
              <Sparkles size={15} />
              Tanpa login
            </span>
          )}
        </div>
      </div>
      <div className="quiz-top-progress">
        <span>
          Soal <strong>{current + 1}</strong> dari {data.questions.length}
        </span>
        <span>{answered} terjawab</span>
      </div>
      <ProgressBar value={((current + 1) / data.questions.length) * 100} label="Posisi soal" />
      <section className="quiz-question" key={question.id}>
        <span className="question-eyebrow">TARIK NAPAS. KAMU BISA.</span>
        <h2>{question.prompt}</h2>
        <div className="quiz-options">
          {question.options.map((option, index) => (
            <button
              className={`quiz-option ${answers[current] === index ? 'selected' : ''}`}
              key={index}
              onClick={() =>
                setAnswers((old) => {
                  const next = [...old];
                  while (next.length < data.questions.length) next.push(null);
                  next[current] = index;
                  return next;
                })
              }
              aria-pressed={answers[current] === index}
            >
              <span className="option-letter">{'ABCDEF'[index]}</span>
              <span>{option}</span>
              <span className="option-check">
                {answers[current] === index && <Check size={16} />}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="quiz-navigation">
        <button
          className="btn btn-outline"
          disabled={current === 0 || busy}
          onClick={() => setCurrent((c) => c - 1)}
        >
          <ArrowLeft size={16} />
          Sebelumnya
        </button>
        <div className="question-dots">
          {data.questions.map((q, i) => (
            <button
              aria-label={`Buka soal ${i + 1}${answers[i] !== undefined && answers[i] !== null ? ', sudah dijawab' : ''}`}
              className={`${i === current ? 'current' : ''} ${answers[i] !== undefined && answers[i] !== null ? 'answered' : ''}`}
              key={q.id}
              onClick={() => setCurrent(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {current < data.questions.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
            Selanjutnya <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="btn btn-primary"
            disabled={busy || answered !== data.questions.length}
            onClick={() => void submit()}
          >
            {busy ? <LoaderCircle size={16} className="spin" /> : <CheckCircle2 size={16} />}
            Kumpulkan jawaban
          </button>
        )}
      </div>
      <FormMessage error={submitError} />
      <p className="quiz-reassurance">
        {answered === data.questions.length
          ? 'Semua sudah terisi. Periksa lagi atau kumpulkan saat kamu siap.'
          : `Masih ada ${data.questions.length - answered} soal yang menunggu jawabanmu. Kamu bisa kembali kapan saja sebelum mengumpulkan.`}
      </p>
    </div>
  );
}
function BookReviewIcon() {
  return <Sparkles size={20} />;
}
