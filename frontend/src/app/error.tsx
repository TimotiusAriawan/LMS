'use client';
import { ErrorState } from '@/components/ui';
export default function Error({ reset }: { reset: () => void }) {
  return (
    <main id="main">
      <ErrorState
        message="Halaman belum berhasil dimuat. Data belajarmu tetap tersimpan di server."
        retry={reset}
      />
    </main>
  );
}
