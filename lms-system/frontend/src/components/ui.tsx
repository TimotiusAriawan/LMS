'use client';
import Link from 'next/link';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  Code2,
  FlaskConical,
  Languages,
  LoaderCircle,
  Pi,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

export function Brand({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand ${light ? 'brand-light' : ''} ${small ? 'brand-small' : ''}`}
      aria-label="Timosha Learning beranda"
    >
      <span className="brand-mark">
        <span className="brand-eye" />
        <span className="brand-eye" />
        <span className="brand-beak" />
      </span>
      <span>
        TIMOSHA<span className="brand-sub">TUTOR & LEARNING SPACE</span>
      </span>
    </Link>
  );
}
export function SubjectIcon({ icon, size = 24 }: { icon?: string; size?: number }) {
  const Icon =
    (
      { math: Pi, atom: Atom, code: Code2, flask: FlaskConical, language: Languages } as Record<
        string,
        typeof Pi
      >
    )[icon || ''] || BookOpen;
  return <Icon size={size} strokeWidth={1.7} />;
}
export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label || 'Progres belajar'}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export function Loading({ text = 'Menyiapkan ruang belajarmu…' }: { text?: string }) {
  return (
    <div className="loading-state">
      <LoaderCircle className="spin" size={26} />
      <span>{text}</span>
    </div>
  );
}
export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="empty-state" role="alert">
      <span className="icon-well peach">
        <Sparkles />
      </span>
      <h3>Sebentar, ada yang perlu dicoba lagi</h3>
      <p>{message}</p>
      {retry && (
        <button className="btn btn-primary" onClick={retry}>
          Coba lagi <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="icon-well mint">
        <BookOpen />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current
      ?.querySelector<HTMLElement>('input:not([type="checkbox"]),select,textarea,button')
      ?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
          if (e.key === 'Tab') {
            const elements = Array.from(
              ref.current?.querySelectorAll<HTMLElement>(
                'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]',
              ) || [],
            );
            const first = elements[0],
              last = elements[elements.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last?.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first?.focus();
            }
          }
        }}
      >
        <div className="modal-heading">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Tutup">
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function FormMessage({ error, success }: { error?: string; success?: string }) {
  return error ? (
    <p className="form-message error" role="alert">
      {error}
    </p>
  ) : success ? (
    <p className="form-message success" role="status">
      <Check size={16} />
      {success}
    </p>
  ) : null;
}
