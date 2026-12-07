export const WA_URL = 'https://wa.me/6285878494771';
export const whatsapp = (
  message = 'Halo TIMOSHA Tutor! Saya ingin tanya jadwal les dan akses LMS.',
) => `${WA_URL}?text=${encodeURIComponent(message)}`;
export const formatDate = (value: string, options?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Jakarta',
    ...options,
  }).format(new Date(value));
export const formatTime = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Jakarta',
  })
    .format(new Date(value))
    .replace('.', ':');
export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('');
export const percent = (completed: number, total: number) =>
  total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
