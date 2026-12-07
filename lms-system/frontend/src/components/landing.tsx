'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  GraduationCap,
  MapPin,
  Menu,
  MessageCircle,
  MonitorPlay,
  Play,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import { Brand, SubjectIcon } from './ui';
import { whatsapp } from '@/lib/utils';

const subjects = [
  {
    name: 'Matematika',
    icon: 'math',
    color: 'mint',
    text: 'Rumus boleh rumit. Cara memahaminya bisa sederhana.',
    topics: ['Bilangan & pecahan', 'Aljabar & geometri', 'Fungsi & kalkulus'],
  },
  {
    name: 'Informatika',
    icon: 'code',
    color: 'lilac',
    text: 'Dari logika pertama sampai program yang kamu buat sendiri.',
    topics: ['Logika dasar', 'Algoritma & data', 'Pemrograman'],
  },
  {
    name: 'Fisika',
    icon: 'atom',
    color: 'peach',
    text: 'Hubungkan konsep dengan hal-hal yang ada di sekitarmu.',
    topics: ['', 'Gerak & gaya', 'Mekanika & listrik'],
  },
  {
    name: 'Kimia',
    icon: 'flask',
    color: 'butter',
    text: 'Temukan pola di balik atom, ikatan, dan reaksi.',
    topics: ['', '', 'Atom & reaksi kimia'],
  },
  {
    name: 'Bahasa Inggris',
    icon: 'language',
    color: 'sky',
    text: 'Bangun pemahaman dan keberanian, satu kalimat setiap kali.',
    topics: ['Kosakata sehari-hari', 'Grammar & reading', 'Tenses & comprehension'],
  },
];
const faqs = [
  [
    'Harus ambil paket bulanan?',
    'Kamu bisa bayar per pertemuan, tanpa kewajiban mengambil paket bulanan. Tidak ada uang pendaftaran. Hubungi kami lewat WhatsApp untuk tarif sesuai kebutuhan belajarmu.',
  ],
  [
    'Bisa belajar dari luar Semarang?',
    'Bisa. Sesi online dilakukan melalui Zoom atau Google Meet. Untuk tatap muka, kamu bisa datang ke tempat tutor di area Kuala, Semarang, sesuai kesepakatan.',
  ],
  [
    'Bagaimana cara menentukan jadwal?',
    'Ceritakan jenjang, mata pelajaran, dan waktu yang kamu inginkan lewat WhatsApp. Jadwal disepakati bersama tutor berdasarkan ketersediaan. Setiap sesi berdurasi 90 menit.',
  ],
  [
    'Siapa yang bisa mengakses ruang belajar?',
    'Ruang belajar disiapkan untuk murid TIMOSHA. Tutor mengatur akses materi dan latihan sesuai kebutuhan. Kamu juga bisa mencoba contoh kuis tanpa login.',
  ],
];

export function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [grade, setGrade] = useState(2);
  const reduced = useReducedMotion();
  const reveal = {
    initial: { opacity: 1, y: reduced ? 0 : 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: reduced ? 0 : 0.6 },
  };
  return (
    <div className="marketing-site">
      <header className="marketing-header">
        <div className="site-container nav-inner">
          <Brand />
          <nav className={menuOpen ? 'public-nav open' : 'public-nav'} aria-label="Navigasi utama">
            <Link href="/games" onClick={() => setMenuOpen(false)}>Game interaktif</Link>
            <a href="#mapel" onClick={() => setMenuOpen(false)}>
              Pilihan mapel
            </a>
            <a href="#cara-belajar" onClick={() => setMenuOpen(false)}>
              Cara belajar
            </a>
            <a href="#ruang-belajar" onClick={() => setMenuOpen(false)}>
              Ruang belajar <span className="new-label">BARU</span>
            </a>
          </nav>
          <div className="nav-actions">
            <Link href="/login" className="nav-login">
              Masuk LMS <ArrowUpRight size={16} />
            </Link>
            <a
              className="btn btn-primary btn-sm"
              href={whatsapp()}
              target="_blank"
              rel="noopener noreferrer"
            >
              Yuk, ngobrol <MessageCircle size={16} />
            </a>
            <button
              className="mobile-menu icon-button"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <section className="hero-section site-container">
          <motion.div className="hero-copy" {...reveal}>
            <div className="eyebrow">
              <span className="tiny-spark">
                <Sparkles size={14} />
              </span>{' '}
              RUANG UNTUK TUMBUH. BERANI UNTUK BISA.
            </div>
            <h1>
              Belajar lebih
              <br />
              <span className="serif-word">paham.</span> Tumbuh
              <br />
              lebih{' '}
              <span className="word-highlight">
                percaya diri.
                <svg viewBox="0 0 320 16" aria-hidden="true">
                  <path d="M4 12 Q155 -2 315 8" />
                </svg>
              </span>
            </h1>
            <p className="hero-description">
              Setiap anak punya cara belajarnya sendiri.
              <br className="desktop-break" /> Temukan ritmemu bersama les privat yang personal,
              <br className="desktop-break" /> fleksibel, dan bikin kamu bilang,{' '}
              <strong>“Oh, ternyata bisa!”</strong>
            </p>
            <div className="hero-actions">
              <a
                href={whatsapp()}
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Mulai cerita belajarmu <ArrowUpRight size={18} />
              </a>
              <Link href="/games" className="btn btn-secondary">Timosha Course Interactive Game</Link>
              <Link href="/demo" className="text-button">
                <span className="play-button">
                  <Play size={13} fill="currentColor" />
                </span>{' '}
                Coba latihan dulu
              </Link>
            </div>
            <div className="hero-footnotes">
              <span>
                <Check size={15} /> Rp0 uang daftar
              </span>
              <span>
                <Check size={15} /> Bayar per pertemuan
              </span>
              <span>
                <Check size={15} /> SD · SMP · SMA
              </span>
            </div>
          </motion.div>
          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.8 }}
          >
            <div className="hero-art-circle" />
            <div className="art-grid" />
            <span className="hero-doodle doodle-one">a² + b²</span>
            <span className="hero-doodle doodle-two">∞</span>
            <div className="floating-note note-understanding">
              <span className="round-icon mint">
                <Check size={19} />
              </span>
              <span>
                <strong>Aha! Aku paham.</strong>
                <small>Satu langkah lebih dekat ✨</small>
              </span>
            </div>
            <Image
              className="hero-penguin"
              src="/images/timosha-penguin.png"
              alt="Pinguin TIMOSHA membaca buku di atas tumpukan buku navy dan mint"
              width={700}
              height={800}
              priority
            />
            <div className="floating-note note-session">
              <span className="round-icon peach">
                <Clock3 size={19} />
              </span>
              <span>
                <strong>90 menit untukmu</strong>
                <small>Fokus, personal, penuh makna.</small>
              </span>
            </div>
            <div className="pasti-bisa-stamp">
              <Star size={18} />
              <span>
                pelan-pelan,
                <br />
                <strong>pasti bisa.</strong>
              </span>
            </div>
          </motion.div>
        </section>
        <div className="subject-ribbon">
          <div className="site-container ribbon-inner">
            <span>
              RASA PENASARANMU,
              <br />
              <strong>punya tempat di sini.</strong>
            </span>
            {subjects.map((s) => (
              <span className="ribbon-subject" key={s.name}>
                <SubjectIcon icon={s.icon} size={21} />
                {s.name}
              </span>
            ))}
          </div>
        </div>
        <section className="site-container section-space" id="mapel">
          <motion.div className="section-heading" {...reveal}>
            <div>
              <span className="eyebrow">01 / TEMUKAN YANG KAMU BUTUHKAN</span>
              <h2>
                Pelajaran boleh beda.
                <br />
                <span className="serif-word">Semangatnya sama.</span>
              </h2>
            </div>
            <p>
              Dari “aku nggak ngerti” jadi “aku mau coba lagi”.
              <br />
              Kita mulai dari tempat kamu berada sekarang.
            </p>
          </motion.div>
          <div className="subject-controls">
            <div className="segmented-control" role="tablist" aria-label="Pilih jenjang">
              {['SD', 'SMP', 'SMA'].map((g, i) => (
                <button key={g} role="tab" aria-selected={grade === i} onClick={() => setGrade(i)}>
                  {g}
                  <GraduationCap size={16} />
                </button>
              ))}
            </div>
            <span>
              Belajar sesuai jenjang dan kebutuhanmu <ArrowDown size={15} />
            </span>
          </div>
          <div className="public-subject-grid">
            {subjects
              .filter((s) => s.topics[grade])
              .map((s, i) => (
                <motion.a
                  key={`${grade}-${s.name}`}
                  href={whatsapp(
                    `Halo TIMOSHA! Saya ingin tanya les ${s.name} untuk jenjang ${['SD', 'SMP', 'SMA'][grade]}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`public-subject-card ${s.color}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : i * 0.05 }}
                >
                  <span className="subject-card-top">
                    <span className="subject-symbol">
                      <SubjectIcon icon={s.icon} size={31} />
                    </span>
                    <ArrowUpRight size={20} />
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                  <span className="subject-topic">{s.topics[grade]}</span>
                </motion.a>
              ))}
          </div>
          <p className="section-note">
            Belum tahu harus mulai dari mana?{' '}
            <a
              href={whatsapp('Halo TIMOSHA! Saya ingin konsultasi kebutuhan belajar.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cerita dulu, kita cari bareng. <ArrowRight size={14} />
            </a>
          </p>
        </section>
        <section className="learning-section" id="ruang-belajar">
          <div className="site-container learning-grid">
            <motion.div className="learning-preview" {...reveal}>
              <div className="preview-window">
                <div className="preview-window-top">
                  <span />
                  <span />
                  <span />
                  <small>Ruang belajar TIMOSHA · ilustrasi</small>
                </div>
                <div className="preview-dashboard">
                  <div className="preview-sidebar">
                    <span className="mini-brand">t.</span>
                    <span className="mini-nav active">
                      <Compass size={18} />
                    </span>
                    <span className="mini-nav">
                      <BookOpen size={18} />
                    </span>
                    <span className="mini-nav">
                      <Target size={18} />
                    </span>
                    <span className="mini-nav">
                      <CalendarDays size={18} />
                    </span>
                  </div>
                  <div className="preview-content">
                    <small>LANGKAH KECIL, DAMPAK BESAR.</small>
                    <h3>
                      Hari ini, belajar apa? <span>✦</span>
                    </h3>
                    <div className="mini-welcome mint">
                      <div>
                        <span>SEDIKIT LAGI, MAKIN PAHAM.</span>
                        <strong>
                          Lanjutkan rasa
                          <br />
                          penasaranmu.
                        </strong>
                        <span className="mini-button">
                          Buka materi <ArrowRight size={12} />
                        </span>
                      </div>
                      <SubjectIcon icon="math" size={68} />
                    </div>
                    <div className="mini-cards">
                      <div>
                        <span className="mini-card-icon peach">
                          <Target size={18} />
                        </span>
                        <strong>Latihan mandiri</strong>
                        <small>Coba. Pahami. Ulangi.</small>
                      </div>
                      <div>
                        <span className="mini-card-icon lilac">
                          <BookOpen size={18} />
                        </span>
                        <strong>Materi pilihanmu</strong>
                        <small>Belajar sesuai ritmemu.</small>
                      </div>
                    </div>
                    <div className="mini-progress">
                      <span>Setiap kemajuan berarti</span>
                      <div>
                        <i />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <span className="preview-label">
                <Sparkles size={15} /> Teman belajar, bahkan di luar sesi les.
              </span>
            </motion.div>
            <motion.div className="learning-copy" {...reveal}>
              <span className="eyebrow">02 / KENALAN DENGAN RUANG BELAJARMU</span>
              <h2>
                Belajarnya lanjut.
                <br />
                <span className="serif-word">Bingungnya berkurang.</span>
              </h2>
              <p>
                Sesi les selesai, rasa penasaranmu tetap punya tempat. Semua bekal belajar ada dalam
                satu ruang yang bisa kamu buka lagi.
              </p>
              <div className="learning-feature">
                <span className="icon-well mint">
                  <BookOpen size={20} />
                </span>
                <div>
                  <h3>Materi yang bisa kamu kunjungi lagi</h3>
                  <p>Baca ulang konsep, contoh, dan langkah pengerjaan sesuai kebutuhanmu.</p>
                </div>
              </div>
              <div className="learning-feature">
                <span className="icon-well peach">
                  <Target size={20} />
                </span>
                <div>
                  <h3>Latihan dengan pembahasan</h3>
                  <p>Temukan bagian yang sudah dipahami dan yang masih perlu dilatih.</p>
                </div>
              </div>
              <div className="learning-feature">
                <span className="icon-well lilac">
                  <Sparkles size={20} />
                </span>
                <div>
                  <h3>Kemajuan yang terlihat</h3>
                  <p>Materi selesai, hasil kuis, dan riwayat les tercatat untukmu.</p>
                </div>
              </div>
              <Link href="/demo" className="btn btn-primary">
                Intip lewat contoh kuis <ArrowUpRight size={17} />
              </Link>
            </motion.div>
          </div>
        </section>
        <section className="site-container section-space" id="cara-belajar">
          <motion.div className="section-heading" {...reveal}>
            <div>
              <span className="eyebrow">03 / FLEKSIBEL, SEPERTI KEBUTUHANMU</span>
              <h2>
                Dekat di Semarang.
                <br />
                <span className="serif-word">Terhubung dari mana saja.</span>
              </h2>
            </div>
            <p>
              Satu sesi, 90 menit perhatian penuh.
              <br />
              Pilih tempat belajarmu, sepakati waktunya.
            </p>
          </motion.div>
          <div className="learning-modes">
            <div className="mode-card mode-offline">
              <div className="mode-card-heading">
                <span className="icon-well">
                  <MapPin size={23} />
                </span>
                <span className="pill">TATAP MUKA</span>
              </div>
              <h3>
                Ketemu langsung,
                <br />
                belajar lebih dekat.
              </h3>
              <p>
                Datang ke tempat tutor di area Kuala, Semarang. Bawa pertanyaanmu, kita urai
                bersama.
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Kuala+Semarang"
                target="_blank"
                rel="noopener noreferrer"
                className="text-button"
              >
                Lihat area lokasi <ArrowUpRight size={17} />
              </a>
              <div className="map-decoration" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>
                  <MapPin size={28} fill="currentColor" />
                </span>
                <b>SEMARANG</b>
              </div>
            </div>
            <div className="mode-card mode-online">
              <div className="mode-card-heading">
                <span className="icon-well">
                  <MonitorPlay size={23} />
                </span>
                <span className="pill">ONLINE</span>
              </div>
              <h3>
                Beda tempat,
                <br />
                tetap satu semangat.
              </h3>
              <p>
                Belajar melalui Zoom atau Google Meet dari tempat ternyamanmu. Tetap personal dan
                interaktif.
              </p>
              <a
                href={whatsapp('Halo TIMOSHA! Saya tertarik dengan les privat online.')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-button"
              >
                Tanya sesi online <ArrowUpRight size={17} />
              </a>
              <div className="online-decoration" aria-hidden="true">
                <span>
                  <MonitorPlay size={38} />
                </span>
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className="booking-steps">
            {[
              ['01', 'Cerita dulu', 'Chat lewat WhatsApp. Ceritakan jenjang dan mapelmu.'],
              ['02', 'Atur ritmemu', 'Sepakati jadwal, mode belajar, dan tarif per pertemuan.'],
              [
                '03',
                'Mulai bertumbuh',
                'Ikuti sesi 90 menit dan lanjutkan latihan di ruang belajar.',
              ],
            ].map(([n, title, text]) => (
              <div key={n}>
                <span>{n}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="demo-callout site-container">
          <div className="demo-callout-art">
            <Target size={72} strokeWidth={1} />
            <span>✦</span>
          </div>
          <div>
            <span className="eyebrow">SEDIKIT TANTANGAN, BANYAK PENEMUAN.</span>
            <h2>Lima soal. Satu langkah baru.</h2>
            <p>Coba latihan matematika singkat, lengkap dengan pembahasannya.</p>
          </div>
          <Link className="btn btn-primary" href="/demo">
            Aku mau coba <ArrowUpRight size={17} />
          </Link>
        </section>
        <section className="site-container faq-section">
          <div>
            <span className="eyebrow">SEBELUM KAMU MULAI</span>
            <h2>
              Masih ada
              <br />
              <span className="serif-word">tanda tanya?</span>
            </h2>
            <p>Wajar, kok. Kita jawab satu-satu.</p>
            <a href={whatsapp()} className="text-button" target="_blank" rel="noopener noreferrer">
              Tanya langsung juga boleh <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={19} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="final-cta site-container">
          <span className="eyebrow">SETIAP PERJALANAN DIMULAI DARI SATU LANGKAH.</span>
          <h2>
            “Aku nggak bisa.”
            <br />
            <span className="serif-word">Belum. Kita coba bareng, ya.</span>
          </h2>
          <a href={whatsapp()} className="btn btn-mint" target="_blank" rel="noopener noreferrer">
            Yuk, mulai dari ngobrol <MessageCircle size={18} />
          </a>
          <span className="cta-star one">✦</span>
          <span className="cta-star two">✧</span>
        </section>
      </main>
      <footer className="site-container marketing-footer">
        <div>
          <Brand />
          <p>Belajar jadi lebih mudah bersama Timosha Learning.</p>
        </div>
        <div className="footer-links">
          <a href="#mapel">Pilihan mapel</a>
          <Link href="/demo">Coba latihan</Link>
          <Link href="/login">Masuk LMS</Link>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
            WhatsApp <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Timosha Learning · Semarang, Indonesia</span>
          <span>
            Dibuat dengan perhatian, untuk setiap proses belajar. <Sparkles size={13} />
          </span>
        </div>
      </footer>
      <a
        className="floating-whatsapp"
        href={whatsapp()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat TIMOSHA melalui WhatsApp"
      >
        <MessageCircle size={22} />
        <span>Tanya jadwal</span>
      </a>
    </div>
  );
}
