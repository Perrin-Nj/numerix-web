// Admin bulk subscription UI check: select 2 parents, extend by 30 days, mark one free, screenshots at 390 and 1280.
// Usage: ADMIN_URL=http://localhost:3996 ADMIN_PASSWORD=... API_URL=http://localhost:8996 node scripts/qa/admin-bulk-ui.mjs [shotsDir]
// Needs the Go API and the admin app running (see admin/scripts/test.sh). Registers 3 throwaway parents through the public API.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const ADMIN = (process.env.ADMIN_URL ?? 'http://localhost:3996').replace(/\/$/, '');
const API = (process.env.API_URL ?? 'http://localhost:8996').replace(/\/$/, '');
const PASSWORD = process.env.ADMIN_PASSWORD ?? 'test-password-123';
const SHOTS = process.argv[2] ?? 'C:/nx/bulk-shots';
mkdirSync(SHOTS, { recursive: true });
let fails = 0;
const ok = (n, c, x = '') => {
  console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
  if (!c) fails++;
};

const stamp = Date.now();
const emails = [1, 2, 3].map((i) => `bulk${i}-${stamp}@example.test`);
for (const email of emails) {
  const r = await fetch(`${API}/v1/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: 'correct-horse-battery', locale: 'fr-CA' }) });
  if (r.status !== 201 && r.status !== 200) throw new Error(`register ${r.status}`);
}

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ locale: 'fr-CA', viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${ADMIN}/login`);
  await page.getByLabel(/nom|name/i).first().fill('qa-bulk');
  await page.locator('input[type=password]').fill(PASSWORD);
  await page.locator('button[type=submit], form button').last().click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
  await page.goto(`${ADMIN}/parents`);
  await page.getByRole('searchbox').or(page.getByRole('textbox').first()).fill(`bulk`);
  await page.getByText(emails[0]).waitFor();

  const row = (e) => page.getByRole('row').filter({ hasText: e });
  const pick = (e) => row(e).getByRole('checkbox').check();
  await pick(emails[0]);
  await pick(emails[1]);
  ok('selection count visible', (await page.getByText(/2 sélectionné/).count()) > 0);
  await page.screenshot({ path: `${SHOTS}/parents-bulk-1280.jpg`, type: 'jpeg', quality: 80 });

  await page.getByRole('button', { name: 'Prolonger de 30 jours' }).click();
  const dlg = page.getByRole('dialog');
  ok('confirm states count and days', /2 parent.*30 jours/.test(await dlg.innerText()));
  await dlg.getByRole('button', { name: 'Prolonger de 30 jours' }).click();
  await page.getByText(/2 réussi/).waitFor();
  ok('result summary shown', true);
  await page.getByRole('button', { name: 'Fermer' }).click();
  const inDays = (e) => row(e).innerText();
  ok('both rows show an active subscription after extend', /Actif|Active|Payé/i.test(await inDays(emails[0])) && /Actif|Active|Payé/i.test(await inDays(emails[1])));

  await page.getByRole('checkbox', { name: /Sélectionner tous/ }).uncheck().catch(() => {});
  await pick(emails[2]);
  await page.getByRole('button', { name: /Marquer comme gratuit/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Marquer comme gratuit/ }).click();
  await page.getByText(/1 réussi/).waitFor();
  await page.getByRole('button', { name: 'Fermer' }).click();
  ok('free parent shows Accès gratuit', (await inDays(emails[2])).includes('Accès gratuit'));

  const mobile = await browser.newContext({ locale: 'fr-CA', viewport: { width: 390, height: 844 }, storageState: await ctx.storageState() });
  const m = await mobile.newPage();
  await m.goto(`${ADMIN}/parents`);
  await m.getByRole('textbox').first().fill('bulk');
  await m.getByText(emails[0]).waitFor();
  await m.getByRole('row').filter({ hasText: emails[0] }).getByRole('checkbox').check();
  await m.getByRole('row').filter({ hasText: emails[1] }).getByRole('checkbox').check();
  ok('no horizontal page scroll at 390', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  const bar = m.getByRole('region', { name: /sélectionné/ });
  const box = await bar.boundingBox();
  ok('bulk bar sticks to the bottom at 390', !!box && Math.abs(box.y + box.height - 844) < 2, JSON.stringify(box));
  await m.screenshot({ path: `${SHOTS}/parents-bulk-390.jpg`, type: 'jpeg', quality: 80 });
} catch (e) {
  ok('run', false, e.message);
} finally {
  await browser.close();
}
console.log(fails ? `${fails} check(s) failed` : 'all checks passed');
process.exit(fails ? 1 : 0);
