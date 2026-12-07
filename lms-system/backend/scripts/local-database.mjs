import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';

export async function startLocalDatabase({
  memory = false,
  port = 55432,
} = {}) {
  const directory = fileURLToPath(new URL('../data/postgres', import.meta.url));
  if (!memory) await mkdir(directory, { recursive: true });
  const db = await PGlite.create(memory ? 'memory://' : directory);
  const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port });
  await server.start();
  return {
    url: `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`,
    exec: (sql) => db.exec(sql),
    query: (sql, params) => db.query(sql, params),
    async close() {
      await server.stop();
      await db.close();
    },
  };
}
