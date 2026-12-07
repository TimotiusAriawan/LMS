import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcrypt';
const { TUTOR_EMAIL, TUTOR_PASSWORD, TUTOR_NAME, DATABASE_URL } = process.env;
if (
  !TUTOR_EMAIL ||
  !TUTOR_NAME ||
  !TUTOR_PASSWORD ||
  TUTOR_PASSWORD.length < 12 ||
  Buffer.byteLength(TUTOR_PASSWORD) > 72 ||
  !DATABASE_URL ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(TUTOR_EMAIL)
) {
  console.error(
    'Set DATABASE_URL, TUTOR_EMAIL, TUTOR_NAME and TUTOR_PASSWORD (12–72 bytes) securely in your environment.',
  );
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 1 });
const db = new PrismaClient({ adapter: new PrismaPg(pool, { schema: process.env.DB_SCHEMA }) });
try {
  if (
    await db.user.findUnique({
      where: { email: TUTOR_EMAIL.toLowerCase().trim() },
    })
  )
    throw new Error(
      'An account with that email already exists. No account was changed.',
    );
  await db.user.create({
    data: {
      email: TUTOR_EMAIL.toLowerCase().trim(),
      name: TUTOR_NAME.trim(),
      passwordHash: await bcrypt.hash(TUTOR_PASSWORD, 12),
      role: 'TUTOR',
      gradeLabel: 'Tutor TIMOSHA',
    },
  });
  console.log('Tutor account created. Credentials were not printed.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
  await pool.end();
}
