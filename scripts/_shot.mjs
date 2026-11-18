import { chromium } from 'playwright';
const [,, id, w, h, ms, out, phase] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs=[]; p.on('pageerror', e=>errs.push(String(e))); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()) });
await p.goto(`http://localhost:6231/iframe.html?id=game-scenestage--review&viewMode=story&args=sceneId:${id.replaceAll('.','_')};lang:fr;tier:full`);
await p.waitForSelector('.nx-stage', { timeout: 60000 });
if (phase && phase !== 'question') { await p.waitForTimeout(2200); await p.click(`[data-phase-btn="${phase}"]`); }
await p.waitForTimeout(+ms);
await (await p.$('[data-testid="stage-box"]')).screenshot({ path: out });
console.log(errs.slice(0,5).join('\n')||'no errors');
await b.close();
