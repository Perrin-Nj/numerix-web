'use client';
import { useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { useAct } from '@/lib/hooks';
import { useT } from '@/lib/i18n';
import { useFilters } from '@/lib/store';
import type { BulkAnswer } from '@/lib/types';
import { buildBulkBody, splitReasons } from '@/lib/bulkBody';
import { Badge, Button, Input, Modal, type ConfirmSpec } from '@/components/ui';

type Action = 'extend' | 'free' | 'end_free';
/** What the result modal shows. `apply` is set on a dry run: it opens the confirm for the real run. */
export type BulkView = { answer: BulkAnswer; names: Map<string, string>; apply?: () => void };
export const DAYS_MAX = 3650;
export const BULK_MAX = 200; // the API accepts 200 parents per call

/** Sticky action bar of the parents list: extend, free, end free. Shows when at least one parent is selected. */
export function BulkBar({ names, ask, onDone, children }: {
  children?: ReactNode; names: Map<string, string>; ask: (s: ConfirmSpec) => void; onDone: (r: BulkView) => void }) {
  const t = useT();
  const { selected, setSel, clearSel } = useFilters();
  const act = useAct();
  const [days, setDays] = useState('30');
  const n = Number(days);
  const daysOk = Number.isInteger(n) && n >= 1 && n <= DAYS_MAX;
  const [keep, setKeep] = useState('');
  const [force, setForce] = useState(false);
  const opts = (action: Action) => ({ action, parentIds: [...selected], days: n, keepReasons: splitReasons(keep), forceBlock: force });

  const run = (action: Action) => async () => {
    const ids = [...selected];
    const snapshot = new Map(ids.map((id) => [id, names.get(id) ?? id.slice(0, 8)]));
    const answer = await act(
      () => api<BulkAnswer>('parents/bulk-subscription', { method: 'POST', body: buildBulkBody(opts(action)) }),
      t('toast.bulk', { n: ids.length }),
    );
    const a = answer as BulkAnswer;
    setSel(a.results.filter((r) => r.status === 'failed').map((r) => r.parent_id)); // failed ones stay selected for a retry
    onDone({ answer: a, names: snapshot });
  };
  // End free access, dry run: the API runs every step then rolls back, nothing changes
  const preview = async () => {
    const snapshot = new Map([...selected].map((id) => [id, names.get(id) ?? id.slice(0, 8)]));
    const a = await api<BulkAnswer>('parents/bulk-subscription', { method: 'POST', body: buildBulkBody({ ...opts('end_free'), dryRun: true }) });
    onDone({ answer: a, names: snapshot, apply: () => confirm('end_free') });
  };
  const confirm = (action: Action) =>
    ask({
      title: t(`bulk.${action === 'extend' ? 'extend' : action === 'free' ? 'free' : 'endfree'}.title`, { n: selected.length, days: n }),
      body: t(`bulk.${action === 'extend' ? 'extend' : action === 'free' ? 'free' : 'endfree'}.body`) + (action === 'end_free' ? ` ${t('bulk.endfree.note')}` : ''),
      confirmLabel: action === 'extend' ? t('bulk.extend', { n: daysOk ? n : 'N' }) : t(action === 'free' ? 'bulk.free' : 'bulk.endfree'),
      danger: action === 'end_free',
      run: run(action),
    });

  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-4 border-t border-line bg-elevated px-4 py-3 shadow-[0_-4px_12px_rgb(31_27_46/0.08)] sm:-mx-6 sm:px-6" role="region" aria-label={t('bulk.selected', { n: selected.length })}>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <span className="text-sm font-semibold" aria-live="polite">
          {t('bulk.selected', { n: selected.length })}
        </span>
        <Button small variant="ghost" onClick={clearSel}>
          {t('common.clear')}
        </Button>
        <div className="flex w-full items-end gap-2 sm:w-auto">
          <Input
            label={t('bulk.days')}
            type="number"
            inputMode="numeric"
            min={1}
            max={DAYS_MAX}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            aria-invalid={!daysOk}
            className="w-24"
          />
          <Button variant="primary" disabled={!daysOk} onClick={() => confirm('extend')}>
            {t('bulk.extend', { n: daysOk ? n : 'N' })}
          </Button>
        </div>
        <div className="flex w-full flex-wrap items-end gap-3">
          <Input label={t('bulk.keep')} value={keep} onChange={(e) => setKeep(e.target.value)} placeholder="pilot, founder, reviewer" className="w-full sm:w-72" />
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} />
            {t('bulk.force')}
          </label>
        </div>
        {!daysOk && <span className="w-full text-xs text-danger">{t('bulk.days.invalid')}</span>}
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button onClick={() => confirm('free')}>{t('bulk.free')}</Button>
          <Button onClick={() => confirm('end_free')}>{t('bulk.endfree')}</Button>
          <Button onClick={() => void preview().catch(() => {})}>{t('bulk.preview')}</Button>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Per parent outcome of a bulk run: done, skipped with the reason, failed with the reason. */
export function BulkResultModal({ result, onClose }: { result: BulkView | null; onClose: () => void }) {
  const t = useT();
  const a = result?.answer;
  // A preview or a grandfather run lists every parent (masked email, old and new trial end); other runs list only the problems
  const detailed = !!a?.dry_run || a?.action === 'grandfather_trial' || a?.action === 'reverse_grandfather';
  const rows = a?.results.filter((r) => detailed || r.status !== 'ok') ?? [];
  const label = (r: NonNullable<typeof a>['results'][number]) => result?.names.get(r.parent_id) ?? r.email ?? r.parent_id.slice(0, 8);
  const day = (d?: string | null) => (d ? d.slice(0, 10) : '-');
  return (
    <Modal open={!!result} onClose={onClose} title={a?.dry_run ? t('bulk.dry.title', { n: a.results.length }) : t('bulk.result.title', { n: a?.results.length ?? 0 })} wide={detailed}>
      {a && result && (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge tone="ok">{t('bulk.result.ok', { n: a.counts.ok })}</Badge>
            <Badge tone="warn">{t('bulk.result.skipped', { n: a.counts.skipped })}</Badge>
            <Badge tone="bad">{t('bulk.result.failed', { n: a.counts.failed })}</Badge>
          </div>
          {rows.length > 0 && (
            <ul className="mb-3 max-h-64 divide-y divide-line overflow-auto rounded-xl border border-line text-sm" aria-label={t('bulk.result.title', { n: a.results.length })}>
              {rows.map((r) => (
                <li key={r.parent_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <span className="font-medium">{label(r)}</span>
                  {r.new_trial_end !== undefined && (
                    <span className="text-xs text-muted">
                      {t('bulk.col.old')} {day(r.old_trial_end)} ({r.old_status ?? '-'}) &rarr; {t('bulk.col.new')} {day(r.new_trial_end)}
                    </span>
                  )}
                  {r.status !== 'ok' && <span className={r.status === 'failed' ? 'text-danger' : 'text-muted'}>{t(`bulk.reason.${r.reason ?? 'error'}`)}</span>}
                </li>
              ))}
            </ul>
          )}
          {!a.dry_run && a.bulk_id && <p className="mb-3 break-all text-xs text-muted">{t('bulk.result.bulkid', { id: a.bulk_id })}</p>}
          {a.counts.failed > 0 && <p className="mb-3 text-sm text-muted">{t('bulk.result.retry')}</p>}
          <div className="flex justify-end gap-2">
            {a.dry_run && result.apply && (
              <Button
                variant="primary"
                onClick={() => {
                  const go = result.apply;
                  onClose();
                  go?.();
                }}
              >
                {t('bulk.dry.apply')}
              </Button>
            )}
            <Button variant={a.dry_run ? 'ghost' : 'primary'} onClick={onClose}>
              {t('common.close')}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}

/** Whole-scope migration actions: grandfather the trial, reverse a run. Always a dry run first, then a confirm. */
export function MigrationPanel({ ask, onDone }: { ask: (s: ConfirmSpec) => void; onDone: (r: BulkView) => void }) {
  const t = useT();
  const act = useAct();
  const [runId, setRunId] = useState('');
  const post = (input: Parameters<typeof buildBulkBody>[0]) => api<BulkAnswer>('parents/bulk-subscription', { method: 'POST', body: buildBulkBody(input) });

  const gfReal = () =>
    ask({
      title: t('bulk.gf.confirm.title'),
      body: t('bulk.gf.confirm.body'),
      confirmLabel: t('bulk.gf.apply'),
      danger: true,
      run: async () => onDone({ answer: (await act(() => post({ action: 'grandfather_trial' }), t('toast.bulk', { n: 0 }))) as BulkAnswer, names: new Map() }),
    });
  const rvReal = () =>
    ask({
      title: t('bulk.rv.confirm.title', { id: runId.trim() }),
      body: t('bulk.rv.confirm.body'),
      confirmLabel: t('bulk.rv.button'),
      danger: true,
      run: async () => onDone({ answer: (await act(() => post({ action: 'reverse_grandfather', bulkId: runId }), t('toast.bulk', { n: 0 }))) as BulkAnswer, names: new Map() }),
    });
  const dry = (input: Parameters<typeof buildBulkBody>[0], apply: () => void) => () =>
    void post({ ...input, dryRun: true }).then((answer) => onDone({ answer, names: new Map(), apply })).catch(() => {});

  return (
    <details className="mb-4 rounded-xl border border-line bg-elevated p-3">
      <summary className="cursor-pointer text-sm font-semibold">{t('bulk.gf.title')}</summary>
      <p className="my-2 text-sm text-muted">{t('bulk.gf.help')}</p>
      <div className="flex flex-wrap items-end gap-2">
        <Button variant="primary" onClick={dry({ action: 'grandfather_trial' }, gfReal)}>
          {t('bulk.gf.preview')}
        </Button>
        <Input label={t('bulk.rv.id')} value={runId} onChange={(e) => setRunId(e.target.value)} className="w-72" />
        <Button disabled={!runId.trim()} onClick={dry({ action: 'reverse_grandfather', bulkId: runId }, rvReal)}>
          {t('bulk.rv.preview')}
        </Button>
      </div>
    </details>
  );
}
