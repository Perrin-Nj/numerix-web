#!/usr/bin/env node
// Scene bundle budget: scene-stage core at most 25 KB gzip (the 3D host chunk is measured by the build, not here).
// Measured on the TypeScript transpile of the sources (JSX compiled, not minified): an upper bound of what ships. Runtime budgets
// (DOM nodes, layers, frame time at 4x CPU, leaks) are measured by scripts/play-scenes.mjs.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'src/game/scene-stage');
const CORE_KB = 25;
const gz = (s) => zlib.gzipSync(Buffer.from(s), { level: 9 }).length;
const code = (f) => {
  const src = fs.readFileSync(f, 'utf8');
  return f.endsWith('.css') ? src : ts.transpileModule(src, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText;
};
const bundle = (files) => files.map(code).join('\n');

const core = ['SceneStage.tsx', 'SceneErrorBoundary.tsx', 'clock.ts', 'bind.ts', 'describe.ts', 'spec.ts', 'registry.ts', 'moves.ts', 'rig.css', 'fx/Particles.ts'].map((f) => path.join(DIR, f));
const rows = [{ name: 'core', kb: gz(bundle(core)) / 1024, max: CORE_KB }];
let bad = 0;
for (const r of rows) {
  const ok = r.kb <= r.max;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.name.padEnd(34)} ${r.kb.toFixed(1).padStart(5)} KB gzip (max ${r.max})`);
}
process.exit(bad ? 1 : 0);
