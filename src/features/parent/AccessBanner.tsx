'use client';
import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useSubscription } from '@/data/hooks/platform';
import { Banner } from '@/ui/banner';
import { appConfig } from '@/config/app';
import { accessBanner } from './accessState';

/** One calm strip on the parent home: when access ends, stronger in the last week. Never a modal. */
export function AccessBanner() {
  const t = useTranslations('screens.parent.home.access');
  const format = useFormatter();
  const router = useRouter();
  const sub = useSubscription(appConfig.features.subscriptionUi);
  const state = appConfig.features.subscriptionUi ? accessBanner(sub.data) : null;
  if (!state) return null;
  // The end is shown in the parent's own time zone
  const date = format.dateTime(state.until, { dateStyle: 'long', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  const { kind, daysLeft } = state;
  return (
    <Banner
      tone={kind === 'quiet' ? 'info' : kind === 'expired' ? 'danger' : 'warning'}
      title={t(`${kind}.title`, { date, days: daysLeft })}
      description={t(`${kind}.text`, { date, days: daysLeft })}
      action={kind === 'quiet' ? undefined : { label: t('subscribe'), onClick: () => router.push('/parent/subscription') }}
    />
  );
}
