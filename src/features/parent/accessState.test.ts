import { describe, expect, it } from 'vitest';
import type { Subscription } from '@/data/api/platform-types';
import { accessBanner } from './accessState';

const now = new Date('2027-03-01T12:00:00Z');
const at = (ms: number) => new Date(now.getTime() + ms).toISOString();
const H = 3_600_000;
const sub = (over: Partial<Subscription>): Subscription => ({ status: 'active', plan: 'free', access_until: at(10 * 24 * H), ...over });

describe('accessBanner', () => {
  it.each([
    [14 * 24 * H, 'quiet', 14],
    [7 * 24 * H + 1, 'quiet', 8],
    [7 * 24 * H, 'week', 7],
    [6.5 * 24 * H, 'week', 7],
    [3 * 24 * H + 1, 'week', 4],
    [3 * 24 * H, 'soon', 3],
    [2 * 24 * H, 'soon', 2],
    [1 * 24 * H + 1, 'soon', 2],
    [1 * 24 * H, 'last', 1],
    [1, 'last', 1],
    [0, 'expired', 0],
    [-5 * 24 * H, 'expired', 0],
  ])('%i ms left is %s with %i days', (ms, kind, days) => {
    expect(accessBanner(sub({ access_until: at(ms) }), now)).toMatchObject({ kind, daysLeft: days });
  });

  it('expired status wins even with a future date', () => {
    expect(accessBanner(sub({ status: 'expired' }), now)?.kind).toBe('expired');
  });

  it.each([
    ['paid plan', { plan: 'family_monthly' as const }],
    ['admin marked', { marked_by_admin: true }],
    ['canceled', { status: 'canceled' as const }],
    ['no end date', { access_until: null }],
    ['bad date', { access_until: 'nope' }],
  ])('no banner for %s', (_n, over) => {
    expect(accessBanner(sub(over), now)).toBeNull();
  });
  it('no banner without a subscription', () => expect(accessBanner(undefined, now)).toBeNull());
});
