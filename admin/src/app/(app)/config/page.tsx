'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAct, useApi, useDraft } from '@/lib/hooks';
import { useT } from '@/lib/i18n';
import type { AICfg, CopyCfg, EnvItem, PlatformConfig, QuestTrackCfg } from '@/lib/types';
import { ConfigEditor } from '@/components/cfgeditor';
import { Badge, Button, Card, ConfirmDialog, DataState, Input, PageTitle, Select, Switch, type ConfirmSpec } from '@/components/ui';

export default function ConfigPage() {
  const t = useT();
  const act = useAct();
  const q = useApi<PlatformConfig>('config');
  const { cur, set, dirty, reset } = useDraft(q.data);
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null);
  const [flag, setFlag] = useState('');
  const worldList = useApi<{ items: { id: string }[] }>('worlds');

  return (
    <>
      <PageTitle
        title={t('nav.config')}
        sub={t('config.sub')}
        action={dirty ? <Badge tone="warn">{t('common.unsaved')}</Badge> : <Badge tone="ok">{t('common.saved')}</Badge>}
      />
      <DataState q={q}>
        {(server) => {
          const d = cur ?? server;
          const patch = (p: Partial<PlatformConfig>) => set({ ...d, ...p });
          const mark = (k: keyof PlatformConfig) => (JSON.stringify(d[k]) !== JSON.stringify(server[k]) ? ` (${t('common.changed')})` : '');
          const numField = (k: 'card_threshold_pct' | 'trial_days' | 'daily_time_limit_minutes_default' | 'reminder_hour_local' | 'expiring_warning_days', max: number, hint?: string) => (
            <div>
              <Input label={t(`config.${k}`) + mark(k)} type="number" min={0} max={max} value={d[k] ?? ''} onChange={(e) => patch({ [k]: e.target.value === '' && k === 'daily_time_limit_minutes_default' ? null : Number(e.target.value) })} />
              {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
            </div>
          );
          const save = () => {
            const run = () => act(() => api('config', { method: 'PUT', body: d }), t('toast.saved'));
            if (d.unpaid_policy !== server.unpaid_policy)
              setConfirm({ title: t('config.policy_confirm'), body: t(`config.policy_${d.unpaid_policy}`), confirmLabel: t('common.save'), run });
            else run().catch(() => undefined);
          };
          return (
            <div className="space-y-4">
              <Card title={t('config.access')}>
                <Select label={t('config.unpaid_policy') + mark('unpaid_policy')} value={d.unpaid_policy} onChange={(e) => patch({ unpaid_policy: e.target.value as PlatformConfig['unpaid_policy'] })} className="max-w-sm">
                  <option value="block">{t('config.block')}</option>
                  <option value="allow">{t('config.allow')}</option>
                </Select>
                <p className="mt-2 max-w-2xl rounded-xl bg-sunken p-3 text-sm text-muted">{t(`config.policy_${d.unpaid_policy}`)}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {numField('trial_days', 365)}
                  {numField('expiring_warning_days', 60)}
                </div>
              </Card>
              <Card title={t('config.kids')}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {numField('card_threshold_pct', 100, t('config.card_hint'))}
                  {numField('daily_time_limit_minutes_default', 180)}
                  {numField('reminder_hour_local', 23, t('config.hour_hint'))}
                  <Select label={t('config.default_locale') + mark('default_locale')} value={d.default_locale} onChange={(e) => patch({ default_locale: e.target.value })}>
                    <option value="fr-CA">FR (CA)</option>
                    <option value="en-CA">EN (CA)</option>
                  </Select>
                </div>
              </Card>
              <Card>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label={t('config.daily_goal_default') + mark('daily_goal_default')} type="number" min={1} max={5} value={d.daily_goal_default ?? 1} onChange={(e) => patch({ daily_goal_default: Number(e.target.value) })} />
                  <Switch label={t('config.welcome_gift')} hint={t('config.welcome_gift_hint')} checked={!!d.welcome_gift} onChange={(v) => patch({ welcome_gift: v })} />
                </div>
              </Card>
              <Card title={t('config.worlds_title')}>
                <div className="grid gap-x-8 sm:grid-cols-2">
                  <Switch label={t('config.grade_window') + mark('grade_window')} hint={t('config.grade_window_hint')} checked={d.grade_window !== false} onChange={(v) => patch({ grade_window: v })} />
                  <Switch label={t('config.retry_enabled') + mark('retry_enabled')} checked={d.retry_enabled !== false} onChange={(v) => patch({ retry_enabled: v })} />
                  <Switch label={t('config.scenes_enabled') + mark('scenes_enabled')} hint={t('config.scenes_enabled_hint')} checked={d.scenes_enabled === true} onChange={(v) => patch({ scenes_enabled: v })} />
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Input label={t('config.grade_prior_base') + mark('grade_prior_base')} type="number" min={0} max={0.6} step={0.05} value={d.grade_prior_base ?? 0.25} onChange={(e) => patch({ grade_prior_base: Number(e.target.value) })} />
                  <Input label={t('config.grade_prior_step') + mark('grade_prior_step')} type="number" min={0} max={0.3} step={0.05} value={d.grade_prior_step ?? 0.15} onChange={(e) => patch({ grade_prior_step: Number(e.target.value) })} />
                </div>
                <p className="mt-3 text-sm text-muted">
                  {t('config.default_worlds')}: {(d.default_worlds ?? []).join(', ') || '-'}. {t('config.ready_worlds')}: {(d.ready_worlds ?? []).join(', ') || '-'}.{' '}
                  <Link href="/worlds" className="font-semibold text-brand hover:underline">
                    {t('config.worlds_edit')}
                  </Link>
                </p>
              </Card>
              {(() => {
                const qt = d.quest_track ?? {};
                const setQt = (p: Partial<QuestTrackCfg>) => patch({ quest_track: { ...qt, ...p } });
                const on = qt.worlds ?? [];
                const bands = qt.bands ?? {};
                const setBand = (g: string, i: number, k: 0 | 1, v: number) =>
                  setQt({ bands: { ...bands, [g]: bands[g].map((b, j) => (j === i ? (k === 0 ? [v, b[1]] : [b[0], v]) : b)) as [number, number][] } });
                return (
                  <Card title={t('config.quest_track') + mark('quest_track')}>
                    <p className="mb-3 max-w-2xl text-sm text-muted">{t('config.quest_track_hint')}</p>
                    <div className="grid gap-x-8 sm:grid-cols-2">
                      {(worldList.data?.items ?? []).map((w) => (
                        <Switch key={w.id} label={w.id} checked={on.includes(w.id)} onChange={(v) => setQt({ worlds: v ? [...on, w.id] : on.filter((x) => x !== w.id) })} />
                      ))}
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Input label={t('config.qt_min_correct')} type="number" min={1} max={5} value={qt.min_correct ?? 3} onChange={(e) => setQt({ min_correct: Number(e.target.value) })} />
                      <Input label={t('config.qt_placement')} type="number" min={0} max={1} step={0.05} value={qt.placement_mastery ?? 0.7} onChange={(e) => setQt({ placement_mastery: Number(e.target.value) })} />
                    </div>
                    {Object.keys(bands).length > 0 && (
                      <div className="mt-4 overflow-x-auto">
                        <p className="mb-1 text-sm font-semibold">{t('config.qt_bands')}</p>
                        <table className="text-sm">
                          <tbody>
                            {Object.keys(bands).sort().map((g) => (
                              <tr key={g}>
                                <th scope="row" className="pr-3 text-left font-medium">{t('config.qt_year', { g })}</th>
                                {bands[g].map((b, i) => (
                                  <td key={i} className="pr-3 py-1">
                                    <span className="inline-flex items-center gap-1">
                                      <input aria-label={`${t('config.qt_year', { g })} ${i + 1} min`} className="w-12 rounded border border-line bg-elevated px-1" type="number" min={1} max={5} value={b[0]} onChange={(e) => setBand(g, i, 0, Number(e.target.value))} />
                                      -
                                      <input aria-label={`${t('config.qt_year', { g })} ${i + 1} max`} className="w-12 rounded border border-line bg-elevated px-1" type="number" min={1} max={5} value={b[1]} onChange={(e) => setBand(g, i, 1, Number(e.target.value))} />
                                    </span>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                );
              })()}
              <Card title={t('config.features') + mark('features')}>
                {Object.keys(d.features ?? {}).length === 0 && <p className="text-sm text-muted">{t('config.no_flags')}</p>}
                <div className="grid gap-x-8 sm:grid-cols-2">
                  {Object.entries(d.features ?? {}).map(([k, v]) => (
                    <Switch key={k} label={k} checked={!!v} onChange={(val) => patch({ features: { ...d.features, [k]: val } })} />
                  ))}
                </div>
                <div className="mt-3 flex items-end gap-2">
                  <Input label={t('config.new_flag')} value={flag} onChange={(e) => setFlag(e.target.value.replace(/[^a-z0-9_]/gi, '_'))} className="w-56" />
                  <Button
                    disabled={!flag || flag in (d.features ?? {})}
                    onClick={() => {
                      patch({ features: { ...d.features, [flag]: false } });
                      setFlag('');
                    }}
                  >
                    {t('common.add')}
                  </Button>
                </div>
              </Card>
              <div className="flex gap-2">
                <Button variant="primary" disabled={!dirty} onClick={save}>
                  {t('common.save')}
                </Button>
                <Button disabled={!dirty} onClick={reset}>
                  {t('common.discard')}
                </Button>
              </div>
            </div>
          );
        }}
      </DataState>
      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />
      <ConfigEditor<AICfg> section ns="ai" title={t('config.ai_title')} sub="">
        {(d, patch) => (
          <>
            <Switch label={t('config.ai_draft')} checked={d.draft_enabled} onChange={(v) => patch({ draft_enabled: v })} />
            <Switch label={t('config.ai_narrator')} checked={d.narrator_enabled} onChange={(v) => patch({ narrator_enabled: v })} />
          </>
        )}
      </ConfigEditor>
      <ConfigEditor<CopyCfg> section ns="copy" title={t('config.copy_title')} sub="">
        {(d, patch) => (
          <div className="space-y-4">
            {(['home_tip', 'feed_empty', 'session_done'] as const).map((k) => (
              <div key={k} className="grid gap-3 sm:grid-cols-2">
                <Input label={`${t(`config.copy_${k}`)} (FR)`} value={d[k].fr} maxLength={200} onChange={(e) => patch({ [k]: { ...d[k], fr: e.target.value } })} />
                <Input label={`${t(`config.copy_${k}`)} (EN)`} value={d[k].en} maxLength={200} onChange={(e) => patch({ [k]: { ...d[k], en: e.target.value } })} />
              </div>
            ))}
          </div>
        )}
      </ConfigEditor>
      <EnvPanel />
    </>
  );
}

/** Settings that stay in the server environment: shown read only, secrets only as set / not set. */
function EnvPanel() {
  const t = useT();
  const q = useApi<{ env: EnvItem[] }>('appconfig');
  return (
    <div className="mt-8">
      <h2 className="font-display text-xl font-bold">{t('cfg.env_title')}</h2>
      <p className="mb-3 text-sm text-muted">{t('cfg.env_sub')}</p>
      <DataState q={q}>
        {(d) => (
          <Card>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {d.env.map((e) => (
                <li key={e.key} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                  <code className="break-all">{e.key}</code>
                  <span className="flex items-center gap-2">
                    {e.value && <span className="max-w-40 truncate text-muted">{e.value}</span>}
                    {e.secret && <Badge>{t('cfg.env_secret')}</Badge>}
                    <Badge tone={e.set ? 'ok' : 'neutral'}>{e.set ? t('cfg.env_set') : t('cfg.env_unset')}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </DataState>
    </div>
  );
}
