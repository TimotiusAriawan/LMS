import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcrypt';

const catalogOnly = process.argv.includes('--catalog-only');
if (
  !catalogOnly &&
  (process.env.NODE_ENV === 'production' || process.env.DEMO_MODE !== 'true')
) {
  console.error(
    'Sample seed is development-only. Set DEMO_MODE=true in a development environment.',
  );
  process.exit(1);
}
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
});
const db = new PrismaClient({ adapter: new PrismaPg(pool, { schema: process.env.DB_SCHEMA }) });
const tutorId = '11111111-1111-4111-8111-111111111111';
const studentId = '22222222-2222-4222-8222-222222222222';
const day = (offset, hour = 16) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const catalog = [
  {
    slug: 'matematika',
    name: 'Matematika',
    description: 'Dari rumus yang rumit, jadi langkah yang kamu pahami.',
    color: 'mint',
    icon: 'math',
    chapter: 'Persamaan & fungsi kuadrat',
    grade: 'SMA · Kelas 10',
    lessons: [
      [
        'persamaan-kuadrat',
        'Kenalan dengan persamaan kuadrat',
        'Pahami bentuk umum, koefisien, dan arti akar persamaan.',
        15,
        '## Mulai dari bentuk paling sederhana\n\nPersamaan kuadrat adalah persamaan dengan pangkat tertinggi variabelnya **dua**. Bentuk umumnya:\n\n> ax² + bx + c = 0, dengan a ≠ 0\n\nHuruf a, b, dan c adalah koefisien. Contohnya, pada **2x² + 5x − 3 = 0**, kita punya a = 2, b = 5, dan c = −3.\n\n## Apa yang dimaksud akar?\n\nAkar adalah nilai x yang membuat persamaan bernilai benar. Untuk x² − 5x + 6 = 0, coba masukkan x = 2:\n\n**2² − 5(2) + 6 = 4 − 10 + 6 = 0.**\n\nJadi, 2 adalah salah satu akarnya. Coba x = 3 sendiri.\n\n## Tiga cara mencari akar\n\n1. **Faktorisasi**, jika bentuknya mudah diuraikan.\n2. **Melengkapkan kuadrat**, dengan membentuk kuadrat sempurna.\n3. **Rumus kuadrat**, yang berlaku untuk semua persamaan kuadrat.\n\n### Coba pikirkan\n\nApakah 3x + 7 = 0 termasuk persamaan kuadrat? Perhatikan pangkat tertinggi x. Jawabannya tidak: persamaan itu linear karena pangkat tertingginya satu.\n\n## Bekal untuk materi berikutnya\n\nPastikan kamu sudah bisa mengenali a, b, dan c, termasuk tanda negatifnya. Setelah itu, kita akan mencari akar lewat faktorisasi.',
      ],
      [
        'faktorisasi-kuadrat',
        'Menemukan akar lewat faktorisasi',
        'Dua bilangan kecil, satu cara berpikir yang besar.',
        20,
        '## Ide utama faktorisasi\n\nJika hasil kali dua bilangan adalah nol, setidaknya salah satu bilangannya nol. Ini disebut sifat hasil kali nol.\n\nUntuk **x² − 5x + 6 = 0**, cari dua bilangan yang hasil kalinya 6 dan jumlahnya −5: yaitu **−2 dan −3**.\n\nMaka:\n\n> (x − 2)(x − 3) = 0\n\nSehingga x − 2 = 0 atau x − 3 = 0. Akar-akarnya adalah **x = 2 atau x = 3**.\n\n## Periksa jawabanmu\n\nSubstitusikan kedua akar ke persamaan semula. Ini cara sederhana menemukan kesalahan tanda.\n\n### Latihan mandiri\n\nFaktorkan x² + 7x + 12. Cari pasangan bilangan yang hasil kalinya 12 dan jumlahnya 7. Pasangannya 3 dan 4, jadi bentuknya (x + 3)(x + 4).',
      ],
      [
        'diskriminan',
        'Diskriminan: membaca kemungkinan akar',
        'Ketahui jenis akar bahkan sebelum menghitung semuanya.',
        15,
        '## Kenali diskriminan\n\nUntuk ax² + bx + c = 0, diskriminan didefinisikan sebagai **D = b² − 4ac**.\n\n- D > 0: dua akar real berbeda.\n- D = 0: dua akar real yang sama atau akar kembar.\n- D < 0: tidak ada akar real.\n\n## Contoh\n\nUntuk x² − 6x + 9 = 0, D = (−6)² − 4(1)(9) = 36 − 36 = 0. Maka persamaan ini memiliki akar kembar. Faktornya (x − 3)² = 0, jadi akarnya 3.\n\n## Coba sendiri\n\nHitung D untuk x² + x + 1 = 0. Kamu akan mendapat −3, sehingga tidak ada akar real.',
      ],
      [
        'grafik-parabola',
        'Membaca cerita di balik parabola',
        'Hubungkan persamaan dengan bentuk grafiknya.',
        20,
        '## Dari persamaan ke gambar\n\nFungsi kuadrat berbentuk y = ax² + bx + c. Grafiknya disebut **parabola**.\n\n- Jika a > 0, parabola terbuka ke atas.\n- Jika a < 0, parabola terbuka ke bawah.\n- Titik potong sumbu y adalah (0, c).\n\n## Sumbu simetri\n\nSumbu simetrinya adalah **x = −b/(2a)**. Masukkan nilai x tersebut ke fungsi untuk mendapatkan koordinat y titik puncak.\n\n## Contoh\n\nUntuk y = x² − 4x + 3, sumbu simetrinya x = 2. Nilai y ketika x = 2 adalah −1, jadi titik puncaknya **(2, −1)**. Grafik memotong sumbu x di x = 1 dan x = 3.',
      ],
    ],
  },
  {
    slug: 'fisika',
    name: 'Fisika',
    description: 'Pahami cara dunia bergerak, satu konsep setiap kali.',
    color: 'peach',
    icon: 'atom',
    chapter: 'Gerak lurus',
    grade: 'SMA · Kelas 10',
    lessons: [
      [
        'jarak-perpindahan',
        'Jarak dan perpindahan itu berbeda',
        'Satu perjalanan, dua cara mengukurnya.',
        15,
        '## Bayangkan kamu berjalan\n\nKamu berjalan 3 meter ke timur, lalu 1 meter ke barat. **Jarak** totalnya 4 meter. **Perpindahan**-nya 2 meter ke timur.\n\nJarak adalah panjang lintasan, termasuk semua belokan. Perpindahan mengukur perubahan posisi dari awal ke akhir dan memiliki arah.\n\n## Besaran skalar dan vektor\n\nJarak adalah skalar. Perpindahan adalah vektor. Saat menjawab soal, tuliskan arah untuk perpindahan.\n\n### Coba sendiri\n\nPelari mengelilingi lintasan dan kembali ke titik awal. Jaraknya sepanjang satu putaran, tetapi perpindahannya nol.',
      ],
      [
        'gerak-lurus-beraturan',
        'Gerak lurus beraturan',
        'Kecepatan tetap membuat perhitungan lebih sederhana.',
        20,
        '## Kecepatan konstan\n\nPada gerak lurus beraturan atau GLB, kecepatan benda tetap dan percepatannya nol. Hubungan dasarnya **s = v × t**.\n\n## Contoh\n\nSepeda bergerak dengan kecepatan 5 m/s selama 12 detik. Jarak yang ditempuh adalah 5 × 12 = **60 meter**.\n\n## Periksa satuan\n\nGunakan satuan yang konsisten. Untuk mengubah km/jam menjadi m/s, bagi dengan 3,6. Maka 72 km/jam sama dengan 20 m/s.',
      ],
      [
        'percepatan',
        'Saat kecepatan mulai berubah',
        'Kenali percepatan dan tanda positif-negatifnya.',
        18,
        '## Percepatan rata-rata\n\nPercepatan adalah perubahan kecepatan per satuan waktu: **a = (v akhir − v awal) / Δt**. Satuannya m/s².\n\nMobil berubah dari 2 m/s menjadi 10 m/s dalam 4 detik. Percepatannya (10 − 2)/4 = **2 m/s²**.\n\n## Tanda percepatan\n\nTanda negatif menunjukkan arah percepatan berlawanan dengan arah positif yang dipilih. Benda melambat ketika percepatan berlawanan arah dengan kecepatannya.',
      ],
    ],
  },
  {
    slug: 'informatika',
    name: 'Informatika',
    description: 'Ubah rasa penasaran menjadi logika dan karya.',
    color: 'lilac',
    icon: 'code',
    chapter: 'Berpikir komputasional',
    grade: 'SMP & SMA',
    lessons: [
      [
        'algoritma-sehari-hari',
        'Algoritma ada di keseharianmu',
        'Mulai berpikir runtut lewat masalah sederhana.',
        12,
        '## Apa itu algoritma?\n\nAlgoritma adalah urutan langkah yang jelas untuk menyelesaikan masalah. Resep makanan dan petunjuk perjalanan adalah contoh sehari-hari.\n\n## Tiga struktur utama\n\n1. **Urutan**: jalankan langkah satu per satu.\n2. **Percabangan**: pilih langkah berdasarkan kondisi.\n3. **Perulangan**: ulangi langkah selama diperlukan.\n\n## Contoh pseudocode\n\n```text\nbaca nilai\njika nilai >= 75\n  tampilkan "Tuntas"\nselain itu\n  tampilkan "Latihan lagi"\n```\n\n### Coba sendiri\n\nTuliskan algoritma untuk memilih bilangan terbesar dari dua bilangan.',
      ],
      [
        'variabel-python',
        'Kotak bernama variabel',
        'Simpan informasi dan mulai menulis Python.',
        18,
        '## Menyimpan nilai\n\nVariabel adalah nama untuk merujuk sebuah nilai. Dalam Python:\n\n```python\nnama = "Nara"\numur = 16\nprint("Halo,", nama)\n```\n\n## Tipe data dasar\n\n- `str` menyimpan teks.\n- `int` menyimpan bilangan bulat.\n- `float` menyimpan bilangan desimal.\n- `bool` menyimpan True atau False.\n\nNama variabel sebaiknya menjelaskan isinya. Gunakan `jumlah_siswa` agar maksud program mudah dipahami.',
      ],
      [
        'percabangan-python',
        'Membuat program mengambil keputusan',
        'Gunakan kondisi untuk menghasilkan respons berbeda.',
        20,
        '## Percabangan if\n\nProgram dapat memilih tindakan berdasarkan kondisi.\n\n```python\nnilai = 82\nif nilai >= 75:\n    print("Tuntas")\nelse:\n    print("Coba lagi")\n```\n\nIndentasi menunjukkan blok kode dalam Python. Operator `==` membandingkan dua nilai, sedangkan `=` memberikan nilai ke variabel.\n\n### Tantangan\n\nTambahkan kategori "Sangat baik" untuk nilai minimal 90 menggunakan `elif`.',
      ],
    ],
  },
  {
    slug: 'kimia',
    name: 'Kimia',
    description: 'Temukan hal besar di dunia yang sangat kecil.',
    color: 'butter',
    icon: 'flask',
    chapter: 'Struktur atom',
    grade: 'SMA · Kelas 10',
    lessons: [
      [
        'mengenal-atom',
        'Kenalan dengan penyusun materi',
        'Proton, neutron, dan elektron dalam satu gambaran.',
        15,
        '## Tiga partikel utama\n\nAtom tersusun dari proton bermuatan positif, neutron netral, dan elektron bermuatan negatif. Proton serta neutron berada di inti atom.\n\n**Nomor atom (Z)** adalah jumlah proton. **Nomor massa (A)** adalah jumlah proton ditambah neutron.\n\n## Contoh\n\nAtom karbon-12 memiliki nomor atom 6. Maka jumlah protonnya 6, neutronnya 12 − 6 = 6, dan elektron atom netralnya 6.\n\n### Ingat\n\nIdentitas unsur ditentukan oleh jumlah protonnya.',
      ],
      [
        'isotop-dan-ion',
        'Isotop dan ion: apa bedanya?',
        'Perhatikan partikel mana yang berubah.',
        18,
        '## Isotop\n\nIsotop adalah atom dari unsur yang sama dengan jumlah neutron berbeda. Karbon-12 dan karbon-14 sama-sama punya 6 proton, tetapi neutronnya berbeda.\n\n## Ion\n\nIon terbentuk ketika atom melepas atau menerima elektron. Atom yang melepas elektron menjadi ion positif (kation). Atom yang menerima elektron menjadi ion negatif (anion).\n\nNatrium netral memiliki 11 elektron. Ion Na⁺ memiliki **10 elektron**, karena melepas satu elektron.',
      ],
      [
        'konfigurasi-elektron',
        'Menata elektron dalam kulit atom',
        'Temukan pola awal pada unsur-unsur ringan.',
        20,
        '## Kulit elektron\n\nUntuk pengenalan unsur ringan, kita dapat menggambarkan elektron dalam kulit K, L, dan M. Kulit K menampung maksimal 2 elektron, kulit L maksimal 8.\n\nContoh natrium dengan 11 elektron: **2, 8, 1**. Elektron pada kulit terluar disebut elektron valensi.\n\n## Mengapa elektron valensi penting?\n\nElektron valensi membantu menjelaskan kecenderungan ikatan dan reaktivitas unsur. Model kulit sederhana ini adalah pengantar; konfigurasi orbital memberi penjelasan yang lebih lengkap.',
      ],
    ],
  },
  {
    slug: 'bahasa-inggris',
    name: 'Bahasa Inggris',
    description: 'Sedikit demi sedikit, makin percaya diri berbahasa.',
    color: 'sky',
    icon: 'language',
    chapter: 'Everyday English',
    grade: 'SMP & SMA',
    lessons: [
      [
        'simple-present',
        'Small habits, simple present',
        'Ceritakan kebiasaanmu dengan struktur yang tepat.',
        15,
        '## When do we use it?\n\nGunakan simple present untuk kebiasaan, fakta umum, dan keadaan yang relatif tetap.\n\n- I **study** every afternoon.\n- She **studies** every afternoon.\n- Water **boils** at 100°C at standard atmospheric pressure.\n\n## The third-person rule\n\nTambahkan -s atau -es pada kata kerja untuk he, she, dan it. Untuk kalimat negatif, gunakan **does not + kata kerja dasar**.\n\n> She does not study on Sundays.\n\n### Your turn\n\nWrite three sentences about your morning routine.',
      ],
      [
        'present-continuous',
        'What are you doing right now?',
        'Bedakan kebiasaan dengan kegiatan yang sedang berlangsung.',
        18,
        '## Happening now\n\nPresent continuous menggunakan **am/is/are + verb-ing**.\n\n- I am reading a book.\n- They are playing football.\n- She is working on her homework.\n\n## Compare\n\n"I read every day" describes a habit. "I am reading now" describes what is happening now.\n\nUntuk pertanyaan, letakkan am/is/are sebelum subjek: **Are you studying?**',
      ],
      [
        'reading-main-idea',
        'Find the main idea',
        'Tangkap inti paragraf sebelum membaca setiap detail.',
        20,
        '## Start with the big picture\n\nMain idea adalah gagasan utama sebuah paragraf. Kalimat-kalimat lain biasanya memberi contoh, alasan, atau penjelasan pendukung.\n\n## Try this paragraph\n\n> Regular reading has many benefits. It helps us learn new words, understand different perspectives, and improve our focus. Even ten minutes a day can make a difference.\n\nGagasan utamanya: **Regular reading has many benefits.** Kosakata, perspektif, dan fokus merupakan detail pendukungnya.\n\n### Three useful steps\n\n1. Baca seluruh paragraf sekilas.\n2. Tanyakan: apa yang dibahas secara keseluruhan?\n3. Cocokkan jawaban dengan detail pendukung.',
      ],
    ],
  },
];

try {
  if (!catalogOnly) {
    const passwordHash = await bcrypt.hash('TimoshaDemo2026!', 12);
    await db.user.upsert({
      where: { id: tutorId },
      update: {},
      create: {
        id: tutorId,
        email: 'tutor@demo.timosha.local',
        name: 'Tutor TIMOSHA',
        passwordHash,
        role: 'TUTOR',
        gradeLabel: 'Tutor',
      },
    });
    await db.user.upsert({
      where: { id: studentId },
      update: {},
      create: {
        id: studentId,
        email: 'nara@demo.timosha.local',
        name: 'Nara Putri',
        passwordHash,
        role: 'STUDENT',
        gradeLabel: 'Kelas 10 · SMA',
        tutorId,
      },
    });
  }
  const seededLessons = [];
  for (const [orderIndex, subject] of catalog.entries()) {
    const s = await db.subject.upsert({
      where: { slug: subject.slug },
      update: {},
      create: {
        slug: subject.slug,
        name: subject.name,
        description: subject.description,
        color: subject.color,
        icon: subject.icon,
        orderIndex,
      },
    });
    const chapter = await db.chapter.upsert({
      where: { slug: `${subject.slug}-dasar` },
      update: {},
      create: {
        subjectId: s.id,
        slug: `${subject.slug}-dasar`,
        title: subject.chapter,
        gradeLabel: subject.grade,
        orderIndex,
      },
    });
    if (!catalogOnly)
      await db.enrollment.upsert({
        where: { userId_subjectId: { userId: studentId, subjectId: s.id } },
        update: {},
        create: { userId: studentId, subjectId: s.id },
      });
    for (const [
      index,
      [slug, title, description, durationMinutes, contentMd],
    ] of subject.lessons.entries()) {
      const lesson = await db.lesson.upsert({
        where: { slug },
        update: {},
        create: {
          chapterId: chapter.id,
          slug,
          title,
          description,
          durationMinutes,
          contentMd,
          orderIndex: index,
        },
      });
      seededLessons.push(lesson);
    }
    const questionsBySubject = {
      matematika: [
        [
          'Akar-akar dari x² − 5x + 6 = 0 adalah …',
          ['1 dan 6', '2 dan 3', '−2 dan −3', '−1 dan −6'],
          1,
          'x² − 5x + 6 = (x − 2)(x − 3). Jadi x = 2 atau x = 3.',
        ],
        [
          'Nilai diskriminan dari x² − 6x + 9 = 0 adalah …',
          ['0', '9', '18', '36'],
          0,
          'D = b² − 4ac = (−6)² − 4(1)(9) = 36 − 36 = 0.',
        ],
        [
          'Grafik y = 2x² + 3x − 1 terbuka ke …',
          ['Bawah', 'Kiri', 'Atas', 'Kanan'],
          2,
          'Koefisien x² adalah 2, yaitu positif. Karena itu parabola terbuka ke atas.',
        ],
        [
          'Sumbu simetri y = x² − 4x + 3 adalah …',
          ['x = −2', 'x = 1', 'x = 3', 'x = 2'],
          3,
          'Sumbu simetri x = −b/(2a) = −(−4)/(2×1) = 2.',
        ],
        [
          'Bentuk faktor x² + 7x + 12 adalah …',
          [
            '(x + 2)(x + 6)',
            '(x + 3)(x + 4)',
            '(x − 3)(x − 4)',
            '(x + 1)(x + 12)',
          ],
          1,
          '3 × 4 = 12 dan 3 + 4 = 7, sehingga faktornya (x + 3)(x + 4).',
        ],
      ],
      fisika: [
        [
          'Benda bergerak 5 m/s selama 12 detik. Jaraknya …',
          ['17 m', '60 m', '2,4 m', '120 m'],
          1,
          'Pada GLB, s = v × t = 5 × 12 = 60 meter.',
        ],
        [
          'Pelari kembali ke titik awal. Perpindahannya …',
          ['Satu putaran', 'Setengah putaran', 'Nol', 'Tidak diketahui'],
          2,
          'Perpindahan mengukur perubahan posisi. Jika posisi akhir sama dengan posisi awal, perpindahan nol.',
        ],
        [
          'Kecepatan berubah dari 2 ke 10 m/s dalam 4 detik. Percepatannya …',
          ['2 m/s²', '3 m/s²', '8 m/s²', '32 m/s²'],
          0,
          'a = (10 − 2)/4 = 2 m/s².',
        ],
      ],
      informatika: [
        [
          'Tipe data untuk True atau False adalah …',
          ['str', 'int', 'float', 'bool'],
          3,
          'bool menyimpan nilai kebenaran True atau False.',
        ],
        [
          'Operator pembanding kesamaan dalam Python adalah …',
          ['=', '==', '!=', '=>'],
          1,
          '== membandingkan nilai, sedangkan = digunakan untuk memberikan nilai ke variabel.',
        ],
        [
          'Struktur untuk mengulang langkah disebut …',
          ['Percabangan', 'Urutan', 'Perulangan', 'Variabel'],
          2,
          'Perulangan menjalankan langkah yang sama berulang kali berdasarkan kondisi atau jumlah tertentu.',
        ],
      ],
      kimia: [
        [
          'Nomor atom menyatakan jumlah …',
          ['Neutron', 'Proton', 'Proton + neutron', 'Kulit elektron'],
          1,
          'Nomor atom (Z) adalah jumlah proton dalam inti atom.',
        ],
        [
          'Karbon-12 dengan Z = 6 memiliki neutron sebanyak …',
          ['6', '12', '18', '0'],
          0,
          'Neutron = nomor massa − nomor atom = 12 − 6 = 6.',
        ],
        [
          'Ion Na⁺ dari atom bernomor atom 11 memiliki elektron …',
          ['12', '11', '10', '9'],
          2,
          'Ion Na⁺ terbentuk ketika natrium melepas satu elektron: 11 − 1 = 10.',
        ],
      ],
      'bahasa-inggris': [
        [
          'She … to school every day.',
          ['go', 'goes', 'going', 'gone'],
          1,
          'Untuk she dalam simple present, kata kerja go menjadi goes.',
        ],
        [
          'Kalimat yang menunjukkan kegiatan saat ini adalah …',
          [
            'I read every day.',
            'I read yesterday.',
            'I am reading now.',
            'I will read tomorrow.',
          ],
          2,
          'Present continuous menggunakan am/is/are + verb-ing untuk kegiatan yang sedang berlangsung.',
        ],
        [
          'Bentuk negatif yang tepat adalah …',
          [
            'She does not studies.',
            'She do not study.',
            'She not studies.',
            'She does not study.',
          ],
          3,
          'Setelah does not, gunakan kata kerja dasar: study.',
        ],
      ],
    };
    const slug =
      subject.slug === 'matematika'
        ? 'demo-matematika'
        : `latihan-${subject.slug}`;
    let quiz = await db.quiz.findUnique({ where: { slug } });
    if (!quiz) {
      quiz = await db.quiz.create({
        data: {
          chapterId: chapter.id,
          slug,
          title:
            subject.slug === 'matematika'
              ? 'Seberapa paham kamu tentang kuadrat?'
              : `Cek pemahaman: ${subject.chapter}`,
          description:
            'Kerjakan dengan tenang. Pembahasan tersedia setelah semua jawaban dikumpulkan.',
          durationMinutes: 10,
          questions: {
            create: questionsBySubject[subject.slug].map(
              ([prompt, options, correctIndex, explanation], index) => ({
                orderIndex: index,
                question: {
                  create: {
                    chapterId: chapter.id,
                    prompt,
                    options,
                    correctIndex,
                    explanation,
                    isDemo: subject.slug === 'matematika',
                  },
                },
              }),
            ),
          },
        },
      });
      if (!catalogOnly && subject.slug === 'matematika')
        for (const [index, score] of [60, 80].entries())
          await db.quizAttempt.create({
            data: {
              quizId: quiz.id,
              userId: studentId,
              score,
              total: 5,
              correct: score / 20,
              answers: [],
              createdAt: day(-4 + index * 2),
            },
          });
    }
  }
  if (!catalogOnly)
    for (const [index, lesson] of seededLessons
      .filter((_, i) => [0, 4, 7, 10, 13].includes(i))
      .entries())
      await db.lessonProgress.upsert({
        where: { userId_lessonId: { userId: studentId, lessonId: lesson.id } },
        update: {},
        create: {
          userId: studentId,
          lessonId: lesson.id,
          completedAt: day(-5 + index),
        },
      });
  if (
    !catalogOnly &&
    (await db.privateSession.count({ where: { studentId } })) === 0
  ) {
    await db.privateSession.createMany({
      data: [
        {
          studentId,
          tutorId,
          subject: 'Matematika',
          title: 'Bedah tuntas persamaan kuadrat',
          scheduledAt: day(1),
          mode: 'ONLINE',
          priceRupiah: 100000,
          studentNotes: 'Siapkan catatan dan soal yang ingin kamu bahas.',
        },
        {
          studentId,
          tutorId,
          subject: 'Fisika',
          title: 'Gerak lurus & latihan soal',
          scheduledAt: day(3, 15),
          mode: 'OFFLINE',
          priceRupiah: 100000,
        },
        {
          studentId,
          tutorId,
          subject: 'Matematika',
          title: 'Dasar persamaan kuadrat',
          scheduledAt: day(-3),
          mode: 'ONLINE',
          status: 'COMPLETED',
          priceRupiah: 100000,
          paymentStatus: 'PAID',
          studentNotes:
            'Sudah memahami koefisien dan bentuk umum. Lanjutkan latihan faktorisasi.',
          tutorNotes:
            'Catatan internal tutor — tidak boleh muncul di laporan orang tua.',
        },
        {
          studentId,
          tutorId,
          subject: 'Bahasa Inggris',
          title: 'Simple present dalam keseharian',
          scheduledAt: day(-6),
          mode: 'OFFLINE',
          status: 'COMPLETED',
          priceRupiah: 100000,
          paymentStatus: 'PAID',
          studentNotes: 'Latih penggunaan does dan kata kerja dasar.',
        },
      ],
    });
  }
  console.log(
    catalogOnly
      ? 'Learning catalog ready. No sample accounts, prices or student records were created.'
      : 'Sample learning content ready. Demo student: Nara Putri. Session prices and progress are illustrative.',
  );
} finally {
  await db.$disconnect();
  await pool.end();
}
