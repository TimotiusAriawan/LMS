import { test, expect } from '@playwright/test';

test('landing page and public quiz work without an account', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Belajar lebih/ })).toBeVisible();
  await page.getByRole('tab', { name: 'SD', exact: true }).click();
  await expect(page.locator('.public-subject-card')).toHaveCount(3);
  await page.getByRole('tab', { name: 'SMA', exact: true }).click();
  await expect(page.locator('.public-subject-card')).toHaveCount(5);
  await expect(page.locator('body')).toHaveJSProperty(
    'scrollWidth',
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await page.screenshot({
    path: `test-results/landing-${info.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Coba latihan dulu' }).click();
  await page.waitForURL('**/demo');
  await expect(
    page.getByRole('heading', { name: 'Seberapa paham kamu tentang kuadrat?' }),
  ).toBeVisible();
  const answers = [1, 0, 2, 3, 1];
  for (const [i, answer] of answers.entries()) {
    await page.locator('.quiz-option').nth(answer).click();
    await page.getByRole('button', { name: i < 4 ? 'Selanjutnya' : 'Kumpulkan jawaban' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Lihat, kamu bisa!' })).toBeVisible();
  await expect(page.locator('.result-score>strong')).toHaveText('100');
  await expect(page.locator('.answer-review')).toHaveCount(5);
});

test('student dashboard, materials, sessions and profile are usable', async ({ page }, info) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Sebagai murid', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Halo, Nara/ })).toBeVisible();
  await expect(page.locator('.stat-card')).toHaveCount(4);
  await page.screenshot({
    path: `test-results/dashboard-${info.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  await expect(page.locator('body')).toHaveJSProperty(
    'scrollWidth',
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await page.goto('/lms/materi');
  await expect(page.locator('.material-subject')).toHaveCount(5);
  await page.getByRole('textbox', { name: 'Cari materi', exact: true }).fill('faktorisasi');
  await expect(page.locator('.material-subject')).toHaveCount(1);
  await page.getByRole('link', { name: /Menemukan akar lewat faktorisasi/ }).click();
  await page.waitForURL('**/lms/materi/faktorisasi-kuadrat');
  await expect(page.locator('.markdown-content')).toContainText('Ide utama faktorisasi');
  const complete = page.getByRole('button', { name: 'Tandai selesai', exact: true });
  if (await complete.isVisible()) await complete.click();
  await expect(page.getByRole('button', { name: 'Sudah dipahami', exact: true })).toBeDisabled();
  await page.goto('/lms/sesi');
  await expect(page.locator('.session-card')).toHaveCount(2);
  await page.getByRole('tab', { name: 'Sudah selesai' }).click();
  await expect(page.locator('.session-card')).toHaveCount(2);
  await page.goto('/lms/profil');
  await expect(page.getByRole('textbox', { name: 'Nama lengkap' })).toHaveValue('Nara Putri');
  await expect(page.getByRole('textbox', { name: 'Email akun' })).toBeDisabled();
});

test('tutor creates content and a revocable parent report', async ({ page }, info) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Sebagai tutor', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Rawat setiap kemajuan/ })).toBeVisible();
  await page.screenshot({
    path: `test-results/tutor-${info.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('tab', { name: 'Materi & kuis', exact: true }).click();
  await page.getByRole('button', { name: 'Tambah materi', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Judul', exact: true })
    .fill(`Materi uji browser ${info.project.name}`);
  await page
    .getByRole('textbox', { name: 'Deskripsi singkat' })
    .fill('Materi untuk memastikan alur tutor tersambung ke database.');
  await page
    .getByRole('textbox', { name: 'Isi materi (Markdown)' })
    .fill('## Coba bersama\n\nMateri ini disimpan melalui panel tutor.');
  await page.getByRole('checkbox', { name: /Terbitkan/ }).uncheck();
  await page.getByRole('button', { name: 'Simpan materi', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.data-table')).toContainText(
    `Materi uji browser ${info.project.name}`,
  );
  await page.getByRole('tab', { name: 'Laporan orang tua', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Pilih murid', exact: true })
    .selectOption({ label: 'Nara Putri' });
  await page.getByRole('button', { name: 'Buat tautan laporan', exact: true }).click();
  const link = page.getByRole('textbox', { name: /Tautan baru/ });
  await expect(link).toHaveValue(/\/laporan\//);
  const url = await link.inputValue();
  await page.goto(url);
  await expect(page.getByRole('heading', { name: /Perjalanan belajar/ })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Catatan internal tutor');
  await page.screenshot({
    path: `test-results/report-${info.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
});
