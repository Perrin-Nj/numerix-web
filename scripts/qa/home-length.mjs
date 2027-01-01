// Spec 005 A: the child home stays short however much the account holds.
// Mocks only the home response (12 worlds, 200 cards, 6 quests) on a real seeded stack, then measures at 390x844.
// Usage: node scripts/qa/home-length.mjs [appUrl] [shotPath]   (seeded stack, see scripts/test.sh)
import { chromium } from 'playwright';
import { parentLogin, kidEnter } from '../lib/kid.mjs';

const BASE = (process.argv[2] ?? 'http://localhost:3300').replace(/\/$/, '');
const SHOT = process.argv[3] ?? 'home-length.png';
const W = 390, H = 844, MAX_SCREENS = 2.5;
let fails = 0;
const ok = (n, c, x = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : ' ' + x}`); if (!c) fails++; };

const browser = await chromium.launch();
const ctx = await browser.newContext({ serviceWorkers: 'block', locale: 'fr-CA', viewport: { width: W, height: H } });
const page = await ctx.newPage();
await page.route(/\/children\/[^/]+\/home$/, async (route) => {
  const res = await route.fetch();
  const d = await res.json();
  const base = d.worlds;
  d.worlds = Array.from({ length: 12 }, (_, i) => ({ ...base[i % base.length], name: `${base[i % base.length].name} ${i}` }));
  d.recent_cards = Array.from({ length: 200 }, (_, i) => ({ id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, world: base[i % base.length].id, title: `Carte ${i}`, image_url: '', earned_at: '2026-01-01T00:00:00Z' }));
  d.quest = { available: true, completed: false, skill_ids: ['a', 'b', 'c', 'd', 'e', 'f'] };
  await route.fulfill({ response: res, json: d });
});
try {
  await parentLogin(page, BASE);
  await kidEnter(page, BASE);
  await page.goto(`${BASE}/play/home`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /passer la visite/i }).first().click({ timeout: 5000 }).catch(() => {});
  await page.getByRole('button', { name: /plus tard/i }).first().click({ timeout: 3000 }).catch(() => {});
  const main = page.locator('main');
  await main.getByRole('button', { name: /tous les mondes/i }).waitFor({ timeout: 15000 });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  ok(`home height ${h}px <= ${MAX_SCREENS} screens (${H * MAX_SCREENS}px)`, h <= H * MAX_SCREENS);
  ok('<= 4 world tiles in the row', (await main.locator('#tour-worlds li').count()) <= 5); // 4 worlds + the "all worlds" tile
  ok('<= 5 card tiles (4 + all cards)', (await main.locator('section[aria-labelledby="home-cards"] li').count()) <= 5);
  ok('no sideways page scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const small = await main.locator('#tour-worlds button, section[aria-labelledby="home-cards"] button').evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 48 || r.height < 48; }).length);
  ok('tap targets >= 48px', small === 0, `${small} too small`);
  ok('Toutes mes cartes tile links to the collection', (await main.getByRole('button', { name: /toutes mes cartes/i }).count()) === 1);
  await page.screenshot({ path: SHOT, fullPage: true });
} finally {
  await browser.close();
}
console.log(fails ? `${fails} FAILED` : 'home length checks pass');
process.exit(fails ? 1 : 0);
