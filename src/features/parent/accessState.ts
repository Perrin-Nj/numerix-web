import type { Subscription } from '@/data/api/platform-types';

export type AccessBannerKind = 'quiet' | 'week' | 'soon' | 'last' | 'expired';
export type AccessBannerState = { kind: AccessBannerKind; daysLeft: number; until: Date };

const DAY = 86_400_000;

/**
 * Which calm banner the parent sees, from the neutral `access_until` only.
 * Paid, admin-marked and canceled parents get none. Days are rounded up, so the last partial day counts as 1.
 */
export function accessBanner(sub: Subscription | undefined | null, now: Date = new Date()): AccessBannerState | null {
  if (!sub || sub.plan !== 'free' || sub.marked_by_admin || sub.status === 'canceled' || !sub.access_until) return null;
  const until = new Date(sub.access_until);
  if (Number.isNaN(until.getTime())) return null;
  const daysLeft = Math.ceil((until.getTime() - now.getTime()) / DAY);
  const kind: AccessBannerKind =
    sub.status === 'expired' || daysLeft <= 0 ? 'expired' : daysLeft > 7 ? 'quiet' : daysLeft > 3 ? 'week' : daysLeft > 1 ? 'soon' : 'last';
  return { kind, daysLeft: Math.max(daysLeft, 0), until };
}
