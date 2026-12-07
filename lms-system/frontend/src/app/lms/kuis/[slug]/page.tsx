'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { QuizRunner } from '@/components/quiz-runner';
export default function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <div>
      <Link href="/lms/kuis" className="back-link">
        <ArrowLeft size={16} />
        Kembali ke latihan
      </Link>
      <QuizRunner slug={slug} />
    </div>
  );
}
