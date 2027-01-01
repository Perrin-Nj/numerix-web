// Every francais picture agrees with its question: same words, same order, same answer. Set FRANCAIS_SEED to the seed file (skipped without it).
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCENES } from './data';

type Q = { id: string; type: string; answer: { kind: string; value?: unknown; correct?: string; sequence?: string[]; pairs?: string[][] }; choices?: { id: string; text: { fr: string } }[]; items?: { id: string; text: { fr: string } }[] | { left: { id: string; text: { fr: string } }[]; right: { id: string; text: { fr: string } }[] } };
const file = process.env.FRANCAIS_SEED;
const qs: Q[] = file && existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { questions: Q[] }).questions : [];

describe.skipIf(!qs.length)('francais pictures match the seed', () => {
  it('every question has a picture and every picture a question', () => {
    expect(qs.filter((q) => !SCENES[q.id]).map((q) => q.id)).toEqual([]);
    expect(Object.keys(SCENES).filter((id) => !qs.some((q) => q.id === id))).toEqual([]);
  });
  for (const q of qs) {
    it(q.id, () => {
      const s = SCENES[q.id]!;
      const txt = (id: string) => (q.choices ?? []).find((c) => c.id === id)?.text.fr;
      if (q.answer.kind === 'choice') {
        const right = txt(q.answer.correct!)!;
        if (s.k === 'choose') {
          expect(s.opts[s.right]).toBe(right);
          expect([...s.opts].sort()).toEqual((q.choices ?? []).map((c) => c.text.fr).sort());
        } else if (s.k === 'cards') {
          expect(s.cards[s.right]!.w).toBe(right);
          expect(s.cards.map((c) => c.w).sort()).toEqual((q.choices ?? []).map((c) => c.text.fr).sort());
        } else if (s.k === 'letterAt') {
          expect(s.opts[s.right]).toBe(right);
          expect([...s.opts].sort()).toEqual((q.choices ?? []).map((c) => c.text.fr).sort());
        } else expect(['lines', 'parse']).toContain(s.k); // drawn as a count or a sentence analysis: only the answer text is compared
        expect(s.ans).toBe(right);
      } else if (q.answer.kind === 'numeric') {
        expect(s.ans).toBe(String(q.answer.value));
      } else if (q.answer.kind === 'truefalse') {
        if (s.k === 'tf') expect(s.right).toBe(q.answer.value);
        else expect(s.k).toBe('parse');
      } else if (q.answer.kind === 'order' && Array.isArray(q.items)) {
        expect(s.k === 'build' || s.k === 'steps').toBe(true);
        const items = q.items;
        const byId = (id: string) => items.find((i) => i.id === id)!.text.fr;
        if (s.k === 'build') {
          expect(s.tiles).toEqual(items.map((i) => i.text.fr));
          expect(s.answer).toEqual(q.answer.sequence!.map(byId));
        } else if (s.k === 'steps') {
          expect(s.items.map((i) => i.w)).toEqual(items.map((i) => i.text.fr));
          expect(s.order.map((i) => s.items[i]!.w)).toEqual(q.answer.sequence!.map(byId));
        }
      } else if (q.answer.kind === 'match' && q.items && !Array.isArray(q.items)) {
        const it = q.items;
        if (s.k === 'pairs') {
          expect(s.left).toEqual(it.left.map((l) => l.text.fr));
          q.answer.pairs!.forEach(([l, r]) => {
            const i = it.left.findIndex((x) => x.id === l);
            expect(s.right[s.to[i]!]).toBe(it.right.find((x) => x.id === r)!.text.fr);
          });
        } else if (s.k === 'families') {
          q.answer.pairs!.forEach(([l, r]) => {
            const i = it.left.findIndex((x) => x.id === l);
            expect(s.cards[i]!.w).toBe(it.left[i]!.text.fr);
            expect(s.baskets[s.to[i]!]).toBe(it.right.find((x) => x.id === r)!.text.fr);
          });
        } else if (s.k === 'opp') {
          q.answer.pairs!.forEach(([l, r]) => {
            const i = it.left.findIndex((x) => x.id === l);
            expect(s.rows[i]!.l).toBe(it.left[i]!.text.fr);
            expect(s.rows[i]!.r).toBe(it.right.find((x) => x.id === r)!.text.fr);
          });
        } else throw new Error(`match question drawn as ${s.k}`);
      }
    });
  }
});
