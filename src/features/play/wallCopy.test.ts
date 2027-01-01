import { describe, expect, it } from 'vitest';
import fr from './messages.fr-CA.json';
import en from './messages.en-CA.json';
import efr from '@/platform/errors/messages.fr-CA.json';
import een from '@/platform/errors/messages.en-CA.json';

// Child-facing copy never talks about money, trials or expiry
const FORBIDDEN = /essai|gratuit|trial|free|expir|pay|paie|prix|price|\$|abonn|subscri|\bcad\b|jours? restant|days? left/i;
const texts = (o: unknown): string[] => (typeof o === 'string' ? [o] : Object.values(o as object).flatMap(texts));

describe('child wall copy', () => {
  it.each([
    ['fr wall', fr.screens.play.wall],
    ['en wall', en.screens.play.wall],
    ['fr subscription_inactive', efr.errors.subscription_inactive],
    ['en subscription_inactive', een.errors.subscription_inactive],
  ])('%s has no forbidden word', (_n, block) => {
    for (const s of texts(block)) expect(s).not.toMatch(FORBIDDEN);
  });
  it('asks a parent', () => {
    expect(fr.screens.play.wall.text).toContain('Demande à un parent');
    expect(en.screens.play.wall.call).toMatch(/parent/i);
  });
});
