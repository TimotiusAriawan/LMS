import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startLocalDatabase } from '../backend/scripts/local-database.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const children = [];
const preview = process.argv.includes('--preview');
let database;
let stopping = false;
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const env = {
  ...process.env,
  NODE_ENV: 'development',
  DEMO_MODE: 'true',
  PORT: '4000',
  HOST: '127.0.0.1',
  DB_POOL_SIZE: '1',
  API_URL: 'http://127.0.0.1:4000',
  APP_ORIGIN: 'http://localhost:3000,http://127.0.0.1:3000',
};
function run(directory, args, wait = false) {
  const child = spawn(npm, args, {
    cwd: `${root}${directory}`,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    windowsHide: true,
  });
  children.push(child);
  if (wait)
    return new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', (code) =>
        code === 0
          ? resolve()
          : reject(new Error(`${directory}: ${args.join(' ')} failed (${code})`)),
      );
    });
  child.on('exit', (code) => {
    if (!stopping) void stop(code || 0);
  });
}
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children)
    if (child.exitCode === null && child.pid) {
      if (process.platform === 'win32')
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
          windowsHide: true,
          stdio: 'ignore',
        });
      else child.kill('SIGTERM');
    }
  if (database)
    await Promise.race([database.close(), new Promise((resolve) => setTimeout(resolve, 3000))]);
  process.exit(code);
}
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
try {
  database = await startLocalDatabase();
  env.DATABASE_URL = database.url;
  console.log('\n  TIMOSHA · Preparing local learning space…\n');
  if (!preview) await run('backend', ['run', 'db:generate'], true);
  await run('backend', ['run', 'db:migrate'], true);
  await run('backend', ['run', 'db:seed'], true);
  run('backend', ['run', preview ? 'start:prod' : 'start:dev']);
  if (preview) env.NODE_ENV = 'production';
  run('frontend', ['run', preview ? 'start' : 'dev']);
  console.log(
    '\n  Web: http://localhost:3000\n  API: http://127.0.0.1:4000/api\n  Sample accounts are available from the login page.\n',
  );
} catch (error) {
  console.error(error.message);
  await stop(1);
}
