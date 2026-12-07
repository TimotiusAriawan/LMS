import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
const directory = fileURLToPath(new URL('../../docs/previews/', import.meta.url));
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1080 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://localhost:3000/');
  await page.getByRole('heading', { name: /Belajar lebih/ }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${directory}/landing-desktop.png`, animations: 'disabled' });
  await page.goto('http://localhost:3000/login');
  await page.getByRole('button', { name: 'Sebagai murid', exact: true }).click();
  await page.getByRole('heading', { name: /Halo, Nara/ }).waitFor();
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  await page.screenshot({ path: `${directory}/dashboard-desktop.png`, animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${directory}/dashboard-mobile.png`, animations: 'disabled' });
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.request.post('http://localhost:3000/api/auth/logout');
  await page.goto('http://localhost:3000/login');
  await page.getByRole('button', { name: 'Sebagai tutor', exact: true }).click();
  await page.getByRole('heading', { name: /Rawat setiap kemajuan/ }).waitFor();
  await page.screenshot({ path: `${directory}/tutor-desktop.png`, animations: 'disabled' });
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Saved four implemented desktop/mobile previews. No browser runtime errors.');
} finally {
  await browser.close();
}
