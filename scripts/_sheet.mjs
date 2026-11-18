import { chromium } from 'playwright';
const [,, file, out] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
await p.goto('file:///' + file); await p.screenshot({ path: out, fullPage: true }); await b.close();
