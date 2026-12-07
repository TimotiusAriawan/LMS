'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  LoaderCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import { post, useResource } from '@/lib/api';
import type { Lesson } from '@/lib/types';
import { ErrorState, FormMessage, Loading } from '@/components/ui';
import { whatsapp } from '@/lib/utils';

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, error, loading, refresh } = useResource<Lesson>(
    `/lessons/${encodeURIComponent(slug)}`,
  );
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} retry={refresh} />;
  async function complete() {
    setBusy(true);
    setSaveError('');
    try {
      await post(`/lessons/${encodeURIComponent(slug)}/complete`);
      refresh();
    } catch (e) {
      setSaveError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <Link href="/lms/materi" className="back-link">
        <ArrowLeft size={16} /> Kembali ke materi
      </Link>
      <div className="lesson-layout">
        <article className="lesson-article">
          <div className="lesson-title">
            <span className={`subject-tag ${data.chapter.subject.color}`}>
              {data.chapter.subject.name}
            </span>
            <h1>{data.title}</h1>
            <p>{data.description}</p>
            <div className="lesson-metadata">
              <span>
                <BookOpen size={15} />
                {data.chapter.title}
              </span>
              <span>
                <Clock3 size={15} />
                {data.durationMinutes} menit
              </span>
              {data.completed && (
                <span className="completed-label">
                  <Check size={15} />
                  Sudah dipahami
                </span>
              )}
            </div>
          </div>
          <div className="markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.contentMd}</ReactMarkdown>
          </div>
          <div className="lesson-completion">
            <span className="icon-well mint">
              <Sparkles size={23} />
            </span>
            <div>
              <h3>{data.completed ? 'Satu langkah sudah kamu lewati.' : 'Sudah lebih paham?'}</h3>
              <p>
                {data.completed
                  ? 'Kamu selalu bisa kembali membaca materi ini.'
                  : 'Tandai materi ini selesai untuk mencatat kemajuanmu.'}
              </p>
            </div>
            <button
              className={`btn ${data.completed ? 'btn-outline' : 'btn-primary'}`}
              disabled={busy || data.completed}
              onClick={() => void complete()}
            >
              {busy ? <LoaderCircle size={17} className="spin" /> : <Check size={17} />}
              {data.completed ? 'Sudah dipahami' : 'Tandai selesai'}
            </button>
          </div>
          <FormMessage error={saveError} />
        </article>
        <aside className="lesson-aside">
          <section className="aside-tip">
            <span className="eyebrow">BELAJAR YANG MENEMPEL</span>
            <h3>
              Beri jeda untuk
              <br />
              <span className="serif-word">benar-benar paham.</span>
            </h3>
            <ol>
              <li>Baca satu bagian dulu.</li>
              <li>Coba contoh tanpa melihat jawaban.</li>
              <li>Catat hal yang masih membingungkan.</li>
            </ol>
            <a
              href={whatsapp(`Halo Tutor! Saya ingin bertanya tentang materi "${data.title}".`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tanyakan ke tutor <ArrowRight size={15} />
            </a>
          </section>
          {data.chapter.quizzes.map((q) => (
            <Link className="lesson-quiz-link" href={`/lms/kuis/${q.slug}`} key={q.slug}>
              <span className="icon-well peach">
                <Target size={22} />
              </span>
              <span>
                <small>SELANJUTNYA, COBA SENDIRI</small>
                <strong>{q.title}</strong>
              </span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}
