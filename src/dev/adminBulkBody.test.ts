import { describe, expect, it } from 'vitest';
import { buildBulkBody, splitReasons } from '../../admin/src/lib/bulkBody';

describe('admin bulk request body', () => {
  it('extend sends days and ids, no end_free options', () => {
    expect(buildBulkBody({ action: 'extend', parentIds: ['a'], days: 30, keepReasons: ['x'], forceBlock: true })).toEqual({ action: 'extend', parent_ids: ['a'], days: 30 });
  });
  it('grandfather dry run has no ids', () => {
    expect(buildBulkBody({ action: 'grandfather_trial', dryRun: true, parentIds: [] })).toEqual({ action: 'grandfather_trial', dry_run: true });
  });
  it('end_free carries keep_reasons and force_block, trimmed', () => {
    expect(buildBulkBody({ action: 'end_free', parentIds: ['a', 'b'], keepReasons: splitReasons(' pilot, ,founder '), forceBlock: true, dryRun: true })).toEqual({
      action: 'end_free', parent_ids: ['a', 'b'], dry_run: true, keep_reasons: ['pilot', 'founder'], force_block: true,
    });
  });
  it('end_free without options sends none', () => {
    expect(buildBulkBody({ action: 'end_free', parentIds: ['a'], keepReasons: [] })).toEqual({ action: 'end_free', parent_ids: ['a'] });
  });
  it('reverse needs the run id', () => {
    expect(buildBulkBody({ action: 'reverse_grandfather', bulkId: ' 123 ', dryRun: true })).toEqual({ action: 'reverse_grandfather', bulk_id: '123', dry_run: true });
  });
  it('note is capped at 200', () => {
    expect((buildBulkBody({ action: 'free', parentIds: ['a'], note: 'x'.repeat(300) }).note as string).length).toBe(200);
  });
});
