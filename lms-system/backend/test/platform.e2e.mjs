import 'reflect-metadata';
import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { NestFactory } from '@nestjs/core';
import { startLocalDatabase } from '../scripts/local-database.mjs';

let database,
  app,
  base,
  studentCookie,
  tutorCookie,
  reportPath,
  reportId,
  newStudentCookie,
  newStudentId;
const request = async (path, { method = 'GET', body, cookie, origin } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(origin ? { Origin: origin } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    status: res.status,
    data: await res.json(),
    cookie: res.headers.get('set-cookie')?.split(';')[0],
    rawCookie: res.headers.get('set-cookie'),
  };
};

before(
  async () => {
    database = await startLocalDatabase({ memory: true, port: 55433 });
    Object.assign(process.env, {
      DATABASE_URL: database.url,
      NODE_ENV: 'test',
      DEMO_MODE: 'true',
      DB_POOL_SIZE: '1',
      APP_ORIGIN: 'http://localhost:3000',
    });
    await database.exec(
      await readFile(
        new URL(
          '../prisma/migrations/202611090001_initial_lms/migration.sql',
          import.meta.url,
        ),
        'utf8',
      ),
    );
    await database.exec(
      await readFile(new URL('../prisma/migrations/202612070001_count_saga_progress/migration.sql', import.meta.url), 'utf8'),
    );
    await new Promise((resolve, reject) => {
      const seed = spawn(process.execPath, ['scripts/seed.mjs'], {
        cwd: new URL('../', import.meta.url),
        env: process.env,
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      let errors = '';
      seed.stderr.on('data', (chunk) => {
        errors += chunk;
      });
      seed.once('error', reject);
      seed.once('exit', (code) =>
        code === 0
          ? resolve()
          : reject(
              new Error(
                errors
                  .split('\n')
                  .filter((line) => line.length < 500)
                  .slice(-15)
                  .join('\n'),
              ),
            ),
      );
    });
    const { AppModule } = await import('../dist/app.module.js');
    const { configureApp } = await import('../dist/configure-app.js');
    app = await NestFactory.create(AppModule, { logger: false });
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    base = `${await app.getUrl()}/api`;
  },
  { timeout: 90000 },
);

after(async () => {
  if (app) await app.close();
  if (database) await database.close();
});

test('anonymous requests cannot read the dashboard', async () => {
  assert.equal((await request('/dashboard')).status, 401);
});
test('student login creates an HTTP-only session and never returns its raw token', async () => {
  const result = await request('/auth/demo', {
    method: 'POST',
    body: { role: 'STUDENT' },
  });
  assert.equal(result.status, 200);
  assert.equal(result.data.user.role, 'STUDENT');
  assert.match(result.rawCookie, /HttpOnly/);
  assert.equal(result.data.token, undefined);
  assert.equal(result.data.user.passwordHash, undefined);
  studentCookie = result.cookie;
});
test('Count Saga uses the LMS session and safely saves personal progress', async () => {
  const path = '/games/count-saga/progress';
  assert.equal((await request(path)).status, 401);
  const initial = await request(path, { cookie: studentCookie });
  assert.equal(initial.status, 200);
  assert.equal(initial.data.revision, 0);
  const progress = {
    name: 'Student', hero: 0, unlocked: 2, gold: 240, diamonds: 0, xp: 5,
    best: 3, streak: 1, egg: 0, treasure: 0, cleared: { 1: 3 },
    items: {}, daily: {}, records: {}, history: [], runs: [],
  };
  const save = {
    method: 'PUT', cookie: studentCookie, origin: 'http://localhost:3000',
    body: { accountId: initial.data.user.id, baseRevision: 0, progress },
  };
  assert.equal((await request(path, { ...save, origin: 'https://example.org' })).status, 403);
  assert.equal((await request(path, { ...save, body: { ...save.body, accountId: 'another-account' } })).status, 403);
  assert.deepEqual((await request(path, save)).data, { revision: 1 });
  assert.equal((await request(path, save)).status, 409);
  assert.deepEqual((await request(path, { cookie: studentCookie })).data.progress, progress);
});

test('student cannot elevate privileges through registration or access tutor endpoints', async () => {
  assert.equal(
    (await request('/tutor/overview', { cookie: studentCookie })).status,
    403,
  );
  assert.equal(
    (
      await request('/auth/register', {
        method: 'POST',
        body: {
          email: 'evil@example.test',
          name: 'Test',
          password: 'StrongPassword!',
          role: 'TUTOR',
        },
      })
    ).status,
    400,
  );
});
test('session refreshes do not inherit the stricter login throttle', async () => {
  for (let i = 0; i < 18; i++)
    assert.equal(
      (await request('/auth/me', { cookie: studentCookie })).status,
      200,
    );
});
test('long Unicode passwords are rejected before bcrypt can truncate them', async () => {
  assert.equal(
    (
      await request('/auth/register', {
        method: 'POST',
        body: {
          email: 'unicode@example.test',
          name: 'Unicode Student',
          password: '🔑'.repeat(25),
        },
      })
    ).status,
    400,
  );
});
test('email/password login verifies bcrypt and rejects incorrect passwords', async () => {
  assert.equal(
    (
      await request('/auth/login', {
        method: 'POST',
        body: { email: 'nara@demo.timosha.local', password: 'WrongPassword!' },
      })
    ).status,
    401,
  );
  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: 'nara@demo.timosha.local', password: 'TimoshaDemo2026!' },
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.role, 'STUDENT');
  await request('/auth/logout', { method: 'POST', cookie: login.cookie });
});
test('public and student quiz responses never expose answer keys or explanations', async () => {
  for (const [path, cookie] of [
    ['/demo/quiz', undefined],
    ['/quizzes/demo-matematika', studentCookie],
  ]) {
    const result = await request(path, { cookie });
    assert.equal(result.status, 200);
    assert.equal(result.data.questions.length, 5);
    for (const q of result.data.questions) {
      assert.equal(q.correctIndex, undefined);
      assert.equal(q.explanation, undefined);
    }
  }
});
test('quiz validation rejects incomplete submissions and forged client scores', async () => {
  assert.equal(
    (
      await request('/quizzes/demo-matematika/attempts', {
        method: 'POST',
        cookie: studentCookie,
        body: { answers: [1] },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request('/quizzes/demo-matematika/attempts', {
        method: 'POST',
        cookie: studentCookie,
        body: { answers: [0, 0, 0, 0, 0], score: 100 },
      })
    ).status,
    400,
  );
});
test('server calculates, persists and returns a scored attempt', async () => {
  const before = (await request('/dashboard', { cookie: studentCookie })).data;
  const result = await request('/quizzes/demo-matematika/attempts', {
    method: 'POST',
    cookie: studentCookie,
    body: { answers: [1, 0, 2, 3, 1] },
  });
  assert.equal(result.status, 201);
  assert.equal(result.data.score, 100);
  assert.equal(result.data.correct, 5);
  assert.equal(result.data.saved, true);
  assert.equal(result.data.answers[0].correctIndex, 1);
  const after = (await request('/dashboard', { cookie: studentCookie })).data;
  assert.equal(after.stats.quizAttempts, before.stats.quizAttempts + 1);
  assert.equal(after.recentAttempts[0].score, 100);
});
test('lesson completion is idempotent and updates student progress', async () => {
  const before = (await request('/dashboard', { cookie: studentCookie })).data
    .stats.completedLessons;
  assert.equal(
    (
      await request('/lessons/faktorisasi-kuadrat/complete', {
        method: 'POST',
        cookie: studentCookie,
      })
    ).status,
    200,
  );
  await request('/lessons/faktorisasi-kuadrat/complete', {
    method: 'POST',
    cookie: studentCookie,
  });
  assert.equal(
    (await request('/dashboard', { cookie: studentCookie })).data.stats
      .completedLessons,
    before + 1,
  );
});
test('newly registered students cannot read or complete unenrolled lessons', async () => {
  const result = await request('/auth/register', {
    method: 'POST',
    body: {
      email: 'new@example.test',
      name: 'New Student',
      password: 'StrongPassword!',
    },
  });
  assert.equal(result.status, 201);
  newStudentCookie = result.cookie;
  newStudentId = result.data.user.id;
  assert.equal(
    (await request('/lessons/persamaan-kuadrat', { cookie: newStudentCookie }))
      .status,
    403,
  );
  assert.equal(
    (
      await request('/quizzes/demo-matematika/attempts', {
        method: 'POST',
        cookie: newStudentCookie,
        body: { answers: [1, 0, 2, 3, 1] },
      })
    ).status,
    403,
  );
});
test('tutor creates an assigned student and controls enrollment', async () => {
  const login = await request('/auth/demo', {
    method: 'POST',
    body: { role: 'TUTOR' },
  });
  tutorCookie = login.cookie;
  const created = await request('/tutor/students', {
    method: 'POST',
    cookie: tutorCookie,
    body: {
      name: 'Assigned Student',
      email: 'assigned@example.test',
      password: 'StrongPassword!',
      gradeLabel: 'Kelas 10',
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.role, 'STUDENT');
  assert.equal(created.data.passwordHash, undefined);
  const overview = (await request('/tutor/overview', { cookie: tutorCookie }))
    .data;
  assert.ok(overview.students.some((s) => s.id === created.data.id));
  const enrollment = await request(
    `/tutor/students/${created.data.id}/enrollments`,
    {
      method: 'POST',
      cookie: tutorCookie,
      body: { subjectIds: [overview.subjects[0].id] },
    },
  );
  assert.equal(enrollment.status, 201);
  // An unassigned self-registered student cannot be claimed through another student's ID.
  assert.equal(
    (
      await request(`/tutor/students/${newStudentId}/enrollments`, {
        method: 'POST',
        cookie: tutorCookie,
        body: { subjectIds: [] },
      })
    ).status,
    404,
  );
  assert.equal(
    (
      await request(`/tutor/students/${newStudentId}/assign`, {
        method: 'POST',
        cookie: tutorCookie,
      })
    ).status,
    201,
  );
  assert.equal(
    (
      await request(`/tutor/students/${newStudentId}/enrollments`, {
        method: 'POST',
        cookie: tutorCookie,
        body: { subjectIds: [overview.subjects[0].id] },
      })
    ).status,
    201,
  );
});
test('tutor edits a draft, publishes it, and the enrolled student can complete it', async () => {
  const overview = (await request('/tutor/overview', { cookie: tutorCookie }))
    .data;
  const payload = {
    chapterId: overview.chapters[0].id,
    title: 'Integration lesson',
    description: 'An actual lesson lifecycle.',
    contentMd: '## A new concept\n\nLearn with a concrete example.',
    durationMinutes: 12,
    isPublished: false,
  };
  const created = await request('/tutor/lessons', {
    method: 'POST',
    cookie: tutorCookie,
    body: payload,
  });
  assert.equal(created.status, 201);
  assert.equal(
    (await request(`/lessons/${created.data.slug}`, { cookie: studentCookie }))
      .status,
    404,
  );
  assert.equal(
    (
      await request(`/tutor/lessons/${created.data.id}`, {
        method: 'PATCH',
        cookie: tutorCookie,
        body: { ...payload, isPublished: true },
      })
    ).status,
    200,
  );
  assert.equal(
    (await request(`/lessons/${created.data.slug}`, { cookie: studentCookie }))
      .status,
    200,
  );
});
test('parent report omits email and private tutor notes, then revokes access', async () => {
  const overview = (await request('/tutor/overview', { cookie: tutorCookie }))
    .data;
  const created = await request('/tutor/reports', {
    method: 'POST',
    cookie: tutorCookie,
    body: {
      studentId: overview.students.find((s) => s.name === 'Nara Putri').id,
      days: 7,
    },
  });
  assert.equal(created.status, 201);
  reportPath = created.data.path;
  reportId = created.data.id;
  const token = reportPath.split('/').pop();
  const report = await request(`/reports/${token}`);
  assert.equal(report.status, 200);
  assert.equal(report.data.student.email, undefined);
  assert.doesNotMatch(
    JSON.stringify(report.data),
    /Catatan internal tutor|passwordHash|tutorNotes|demo.timosha.local/,
  );
  assert.equal(
    (
      await request(`/tutor/reports/${reportId}/revoke`, {
        method: 'POST',
        cookie: tutorCookie,
      })
    ).status,
    201,
  );
  assert.equal((await request(`/reports/${token}`)).status, 404);
});
test('expired parent links are rejected', async () => {
  const created = await request('/tutor/reports', {
    method: 'POST',
    cookie: tutorCookie,
    body: { studentId: '22222222-2222-4222-8222-222222222222', days: 1 },
  });
  await database.query(
    'UPDATE "ParentReportLink" SET "expiresAt" = $1 WHERE "id" = $2',
    [new Date(Date.now() - 60000), created.data.id],
  );
  assert.equal(
    (await request(`/reports/${created.data.path.split('/').pop()}`)).status,
    404,
  );
});
test('cross-origin writes are rejected even with a valid session', async () => {
  assert.equal(
    (
      await request('/profile', {
        method: 'PATCH',
        cookie: studentCookie,
        origin: 'https://untrusted.example',
        body: { name: 'Changed', gradeLabel: 'Kelas 10' },
      })
    ).status,
    403,
  );
});
test('logout revokes the stored session', async () => {
  assert.equal(
    (await request('/auth/logout', { method: 'POST', cookie: studentCookie }))
      .status,
    200,
  );
  assert.equal(
    (await request('/auth/me', { cookie: studentCookie })).status,
    401,
  );
});
