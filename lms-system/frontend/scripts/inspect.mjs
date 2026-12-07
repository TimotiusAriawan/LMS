import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://localhost:3000/');
  await page.getByRole('tab', { name: 'SMA', exact: true }).click();
  console.log('Dimensions', await page.evaluate(() => ({ viewport: innerWidth, body: document.body.scrollWidth, html: document.documentElement.clientWidth })));
  console.log('Overflow', await page.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].map(el => ({ tag: el.tagName, className: String(el.className), left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right) })).filter(el => el.left < -1 || el.right > innerWidth + 1).slice(0, 20)));
  await page.getByRole('link', { name: 'Coba latihan dulu' }).click();
  await page.waitForURL('**/demo', { timeout: 30000 });
  console.log('Navigation', page.url(), await page.locator('main').innerText());
  console.log('Page errors', errors);
} finally { await browser.close(); }
