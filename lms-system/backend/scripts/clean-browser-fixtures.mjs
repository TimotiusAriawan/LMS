// Removes only the fixtures created by frontend/tests/platform.spec.ts.
// Run after stopping the local stack; never against a hosted database.
import { createConnection } from 'node:net';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

if (process.env.NODE_ENV === 'production')
  throw new Error('Development fixture cleanup only.');
const running = await new Promise((resolve) => {
  const socket = createConnection({ host: '127.0.0.1', port: 55432 });
  socket.once('connect', () => {
    socket.destroy();
    resolve(true);
  });
  socket.once('error', () => resolve(false));
});
if (running)
  throw new Error(
    'Stop the local development database before cleaning browser fixtures.',
  );
const db = await PGlite.create(
  fileURLToPath(new URL('../data/postgres', import.meta.url)),
);
try {
  const lessons = await db.query(
    `DELETE FROM "Lesson" WHERE "title" IN ('Materi uji browser desktop', 'Materi uji browser mobile') AND "description" = 'Materi untuk memastikan alur tutor tersambung ke database.' RETURNING "id"`,
  );
  await db.query(
    `DELETE FROM "ParentReportLink" WHERE "studentId" IN (SELECT "id" FROM "User" WHERE "email" = 'nara@demo.timosha.local')`,
  );
  console.log(
    `Removed ${lessons.rows.length} browser fixture lessons and sample report links. Learning content and student progress were preserved.`,
  );
} finally {
  await db.close();
}
