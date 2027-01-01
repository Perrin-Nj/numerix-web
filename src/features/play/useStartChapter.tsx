'use client';
import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/data/api/client';
import { reportError } from '@/platform/errors/bridge';
import type { SkillId, WorldId } from '@/data/api/types';
import { useStartSession } from '@/data/hooks';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';
import { ParentWall } from './ParentWall';

/**
 * Starts a chapter and routes to the story screen. Consent and daily-limit answers are explained
 * in a dialog (they are normal situations, not failures); everything else is reported.
 */
export function useStartChapter(childId: string | null, onQuestLocked?: () => void) {
  const t = useTranslations('errors');
  const router = useRouter();
  const start = useStartSession(childId ?? '');
  const [notice, setNotice] = useState<'consent_missing' | 'daily_limit_reached' | 'session_active' | 'subscription_inactive' | 'account_blocked' | null>(null);

  const begin = useCallback(
    async (world: WorldId, opts?: { skillId?: SkillId | null; questId?: string; kind?: 'chapter' | 'daily_quest' | 'onboarding' }) => {
      if (!childId) return;
      try {
        const session = await start.mutateAsync({ world, kind: opts?.kind ?? 'chapter', skill_id: opts?.skillId ?? null, ...(opts?.questId ? { quest_id: opts.questId } : {}) });
        router.push(`/play/session/${session.id}`);
      } catch (e) {
        // the previous quest is not finished (quest track): back to the journey, the current quest is highlighted
        if (e instanceof ApiError && e.fieldErrors?.some((f) => f.field === 'quest_id' && f.message?.includes('previous_quest')) && onQuestLocked) {
          onQuestLocked();
          return;
        }
        // codes added by the platform work (BE-24) are not in the generated Problem enum yet
        const code = e instanceof ApiError ? (e.code as string) : '';
        if (['consent_missing', 'daily_limit_reached', 'session_active', 'subscription_inactive', 'account_blocked'].includes(code)) {
          setNotice(code as NonNullable<typeof notice>);
        } else reportError(e);
      }
    },
    [childId, router, start, onQuestLocked],
  );

  const dialog = (
    <>
    <ParentWall open={notice === 'subscription_inactive'} onClose={() => setNotice(null)} />
    <Dialog
      open={notice !== null && notice !== 'subscription_inactive'}
      onOpenChange={(open) => !open && setNotice(null)}
      title={notice ? t(`${notice}.title`) : ''}
      description={notice ? t(`${notice}.description`) : undefined}
      footer={<Button onClick={() => setNotice(null)}>{t('ok')}</Button>}
    />
    </>
  );

  return { begin, starting: start.isPending, dialog };
}
