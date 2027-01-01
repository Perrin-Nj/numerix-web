export type BulkAction = 'extend' | 'free' | 'end_free' | 'grandfather_trial' | 'reverse_grandfather';

export interface BulkInput {
  action: BulkAction;
  parentIds?: string[];
  days?: number;
  note?: string;
  dryRun?: boolean;
  keepReasons?: string[];
  forceBlock?: boolean;
  bulkId?: string;
}

/** Request body of POST /parents/bulk-subscription. Only the fields an action uses are sent. */
export function buildBulkBody(i: BulkInput): Record<string, unknown> {
  const body: Record<string, unknown> = { action: i.action };
  if (i.parentIds?.length) body.parent_ids = i.parentIds;
  if (i.action === 'extend') body.days = i.days;
  if (i.note?.trim()) body.note = i.note.trim().slice(0, 200);
  if (i.dryRun) body.dry_run = true;
  if (i.action === 'end_free') {
    const keep = (i.keepReasons ?? []).map((s) => s.trim()).filter(Boolean);
    if (keep.length) body.keep_reasons = keep;
    if (i.forceBlock) body.force_block = true;
  }
  if (i.action === 'reverse_grandfather' && i.bulkId) body.bulk_id = i.bulkId.trim();
  return body;
}

/** "pilot, founder" to ["pilot","founder"] */
export const splitReasons = (s: string): string[] => s.split(',').map((x) => x.trim()).filter(Boolean);
