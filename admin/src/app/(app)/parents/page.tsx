'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { api, qs } from '@/lib/api';
import { useAct, useApi, useParentActions } from '@/lib/hooks';
import { useT } from '@/lib/i18n';
import { useFilters, useUI } from '@/lib/store';
import type { Page, Parent } from '@/lib/types';
import { Badge, Button, ConfirmDialog, DataState, PageTitle, Select, errText, fmtDay, type ConfirmSpec } from '@/components/ui';
import { BULK_MAX, BulkBar, BulkResultModal, MigrationPanel, type BulkView } from '@/components/bulk';
import { AccountBadge, Filters, Pager, SearchBox, SubBadge, TableWrap, Td, Th } from '@/components/parts';

const SIZE = 15;

export default function ParentsPage() {
  const t = useT();
  const locale = useUI((s) => s.locale);
  const { parents: f, setParents, selected, toggle, clearSel, setSel } = useFilters();
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null);
  const [result, setResult] = useState<BulkView | null>(null);
  const act = useAct();
  const actions = useParentActions(setConfirm);
  const q = useApi<Page<Parent>>(`parents${qs({ q: f.q, status: f.status, subscription: f.sub, plan: f.plan, page: f.page, page_size: SIZE })}`);

  const rows = (q.data?.items ?? []).filter((p) => f.plan === 'all' || p.subscription.plan === f.plan);
  const allOn = rows.length > 0 && rows.every((p) => selected.includes(p.id));
  const someOn = rows.some((p) => selected.includes(p.id));
  const allRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = someOn && !allOn;
  }, [someOn, allOn]);
  const names = new Map(rows.map((p) => [p.id, p.name])); // parents selected on another page show a short id in the result
  const total = q.data?.total ?? rows.length;
  const [loadingAll, setLoadingAll] = useState(false);
  // The list API pages at 100 and has no ids-only call: fetch the pages of the current filters, capped at the bulk limit of 200.
  const selectMatching = async () => {
    setLoadingAll(true);
    try {
      const ids: string[] = [];
      for (let page = 1; ids.length < Math.min(total, BULK_MAX); page++) {
        const r = await api<Page<Parent>>(`parents${qs({ q: f.q, status: f.status, subscription: f.sub, plan: f.plan, page, page_size: 100 })}`);
        if (!r.items.length) break;
        ids.push(...r.items.filter((p) => f.plan === 'all' || p.subscription.plan === f.plan).map((p) => p.id));
      }
      setSel(ids.slice(0, BULK_MAX));
    } catch (e) {
      useUI.getState().toast('err', errText(e, t));
    } finally {
      setLoadingAll(false);
    }
  };
  const toggleAll = () => setSel(allOn ? selected.filter((id) => !rows.some((p) => p.id === id)) : [...new Set([...selected, ...rows.map((p) => p.id)])]);

  const bulk = (status: 'active' | 'unpaid') =>
    setConfirm({
      title: t(status === 'active' ? 'bulk.paid.title' : 'bulk.unpaid.title', { n: selected.length }),
      confirmLabel: t(status === 'active' ? 'act.paid' : 'act.unpaid'),
      danger: status === 'unpaid',
      run: async () => {
        await act(
          () => Promise.all(selected.map((id) => api(`parents/${id}`, { method: 'PATCH', body: { subscription: { status, ...(status === 'active' ? { plan: 'family_monthly' } : {}) } } }))),
          t('toast.bulk', { n: selected.length }),
        );
        clearSel();
      },
    });

  return (
    <>
      <PageTitle title={t('nav.parents')} sub={t('parents.sub')} />
      <MigrationPanel ask={setConfirm} onDone={setResult} />
      <Filters>
        <SearchBox value={f.q} onChange={(v) => setParents({ q: v })} label={t('common.search')} />
        <Select label={t('f.account')} value={f.status} onChange={(e) => setParents({ status: e.target.value })}>
          <option value="all">{t('common.all')}</option>
          <option value="active">{t('acct.active')}</option>
          <option value="blocked">{t('acct.blocked')}</option>
        </Select>
        <Select label={t('f.subscription')} value={f.sub} onChange={(e) => setParents({ sub: e.target.value })}>
          <option value="all">{t('common.all')}</option>
          {(['active', 'trial', 'unpaid', 'expired', 'canceled'] as const).map((s) => (
            <option key={s} value={s}>
              {t(`sub.${s}`)}
            </option>
          ))}
        </Select>
        <Select label={t('f.plan')} value={f.plan} onChange={(e) => setParents({ plan: e.target.value })}>
          <option value="all">{t('common.all')}</option>
          {(['free', 'family_monthly', 'family_yearly'] as const).map((s) => (
            <option key={s} value={s}>
              {t(`plan.${s}`)}
            </option>
          ))}
        </Select>
      </Filters>
      {allOn && total > rows.length && selected.length < Math.min(total, BULK_MAX) && (
        <p className="mb-2 text-sm">
          {t('bulk.page_selected', { n: rows.length })}{' '}
          <button type="button" className="font-semibold text-brand underline disabled:opacity-50" disabled={loadingAll} onClick={selectMatching}>
            {loadingAll ? t('common.working') : t('bulk.all_matching', { n: Math.min(total, BULK_MAX) })}
          </button>
          {total > BULK_MAX && <span className="text-muted"> {t('bulk.cap', { max: BULK_MAX, total })}</span>}
        </p>
      )}
      <DataState q={q} isEmpty={(d) => !d.items?.length} emptyText={t('parents.empty')}>
        {(d) => (
          <>
            <TableWrap>
              <thead>
                <tr>
                  <Th>
                    <input ref={allRef} type="checkbox" className="size-4 accent-[var(--brand)]" checked={allOn} onChange={toggleAll} aria-label={t('bulk.all')} />
                  </Th>
                  <Th>{t('col.parent')}</Th>
                  <Th>{t('f.account')}</Th>
                  <Th>{t('f.subscription')}</Th>
                  <Th>{t('f.plan')}</Th>
                  <Th>{t('col.kids')}</Th>
                  <Th>{t('col.created')}</Th>
                  <Th>{t('col.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {/* the platform has no plan filter yet: applied to the current page */}
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-sunken/60">
                    <Td>
                      <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} aria-label={t('bulk.row', { name: p.name })} />
                    </Td>
                    <Td>
                      <Link href={`/parents/${p.id}`} className="font-semibold text-brand hover:underline">
                        {p.name}
                      </Link>
                      <div className="text-xs text-muted">{p.email}</div>
                    </Td>
                    <Td>
                      <AccountBadge status={p.status} />
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        <SubBadge status={p.subscription.status} />
                        {p.subscription.free_access && <Badge tone="brand">{t('sub.free_access')}</Badge>}
                      </div>
                    </Td>
                    <Td>{t(`plan.${p.subscription.plan}`)}</Td>
                    <Td>{p.children_count}</Td>
                    <Td>{fmtDay(p.created_at, locale)}</Td>
                    <Td>
                      <div className="flex flex-wrap gap-1.5">
                        {p.subscription.status === 'active' ? (
                          <Button small onClick={() => actions.unpaid(p)}>
                            {t('act.unpaid')}
                          </Button>
                        ) : (
                          <Button small variant="soft" onClick={() => actions.paid(p)}>
                            {t('act.paid')}
                          </Button>
                        )}
                        {p.status === 'blocked' ? (
                          <Button small onClick={() => actions.unblock(p)}>
                            {t('act.unblock')}
                          </Button>
                        ) : (
                          <Button small onClick={() => actions.block(p)}>
                            {t('act.block')}
                          </Button>
                        )}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pager page={d.page ?? f.page} total={d.total ?? d.items.length} size={d.page_size ?? SIZE} onPage={(page) => setParents({ page })} />
          </>
        )}
      </DataState>
      {selected.length > 0 && <BulkBar names={names} ask={setConfirm} onDone={setResult}>
          <Button small variant="soft" onClick={() => bulk('active')}>
            {t('act.paid')}
          </Button>
          <Button small onClick={() => bulk('unpaid')}>
            {t('act.unpaid')}
          </Button>
        </BulkBar>}
      <BulkResultModal result={result} onClose={() => setResult(null)} />
      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
