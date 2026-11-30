'use client';
import { useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { useAct } from '@/lib/hooks';
import { useT } from '@/lib/i18n';
import { useFilters } from '@/lib/store';
import type { BulkAnswer } from '@/lib/types';
import { Badge, Button, Input, Modal, type ConfirmSpec } from '@/components/ui';

type Action = 'extend' | 'free' | 'end_free';
export const DAYS_MAX = 3650;
export const BULK_MAX = 200; // the API accepts 200 parents per call

/** Sticky action bar of the parents list: extend, free, end free. Shows when at least one parent is selected. */
export function BulkBar({ names, ask, onDone, children }: {
  children?: ReactNode; names: Map<string, string>; ask: (s: ConfirmSpec) => void; onDone: (r: { answer: BulkAnswer; names: Map<string, string> }) => void }) {
  const t = useT();
  const { selected, setSel, clearSel } = useFilters();
  const act = useAct();
  const [days, setDays] = useState('30');
  const n = Number(days);
  const daysOk = Number.isInteger(n) && n >= 1 && n <= DAYS_MAX;

  const run = (action: Action) => async () => {
    const ids = [...selected];
    const snapshot = new Map(ids.map((id) => [id, names.get(id) ?? id.slice(0, 8)]));
    const answer = await act(
      () => api<BulkAnswer>('parents/bulk-subscription', { method: 'POST', body: { parent_ids: ids, action, ...(action === 'extend' ? { days: n } : {}) } }),
      t('toast.bulk', { n: ids.length }),
    );
    const a = answer as BulkAnswer;
    setSel(a.results.filter((r) => r.status === 'failed').map((r) => r.parent_id)); // failed ones stay selected for a retry
    onDone({ answer: a, names: snapshot });
  };
  const confirm = (action: Action) =>
    ask({
      title: t(`bulk.${action === 'extend' ? 'extend' : action === 'free' ? 'free' : 'endfree'}.title`, { n: selected.length, days: n }),
      body: t(`bulk.${action === 'extend' ? 'extend' : action === 'free' ? 'free' : 'endfree'}.body`),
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
        {!daysOk && <span className="w-full text-xs text-danger">{t('bulk.days.invalid')}</span>}
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button onClick={() => confirm('free')}>{t('bulk.free')}</Button>
          <Button onClick={() => confirm('end_free')}>{t('bulk.endfree')}</Button>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Per parent outcome of a bulk run: done, skipped with the reason, failed with the reason. */
export function BulkResultModal({ result, onClose }: { result: { answer: BulkAnswer; names: Map<string, string> } | null; onClose: () => void }) {
  const t = useT();
  const a = result?.answer;
  const rows = a?.results.filter((r) => r.status !== 'ok') ?? [];
  return (
    <Modal open={!!result} onClose={onClose} title={t('bulk.result.title', { n: a?.results.length ?? 0 })}>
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
                  <span className="font-medium">{result.names.get(r.parent_id) ?? r.parent_id.slice(0, 8)}</span>
                  <span className={r.status === 'failed' ? 'text-danger' : 'text-muted'}>{t(`bulk.reason.${r.reason ?? 'error'}`)}</span>
                </li>
              ))}
            </ul>
          )}
          {a.counts.failed > 0 && <p className="mb-3 text-sm text-muted">{t('bulk.result.retry')}</p>}
          <div className="flex justify-end">
            <Button variant="primary" onClick={onClose}>
              {t('common.close')}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
