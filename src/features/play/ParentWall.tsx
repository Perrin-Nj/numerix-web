'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { signOut } from '@/data/hooks';
import { reportError } from '@/platform/errors/bridge';
import { ParentGate } from '@/features/common/ParentGate';
import { MascotBubble } from '@/game/mascot-bubble';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';

/** Shown when a chapter cannot start for account reasons. Calm and child-safe: no price, no red, a grown-up takes over. */
export function ParentWall({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations('screens.play.wall');
  const router = useRouter();
  const [gate, setGate] = useState(false);
  return (
    <>
      <Dialog
        open={open && !gate}
        onOpenChange={(o) => !o && onClose()}
        title={t('title')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>
              {t('later')}
            </Button>
            <Button size="lg" onClick={() => setGate(true)}>
              {t('call')}
            </Button>
          </>
        }
      >
        <MascotBubble pose="rest" size="md">
          {t('text')}
        </MascotBubble>
        <p className="mt-3 text-sm text-muted">{t('saved')}</p>
      </Dialog>
      <ParentGate
        open={open && gate}
        onOpenChange={(o) => !o && setGate(false)}
        onUnlocked={async () => {
          try {
            await signOut('child');
            router.replace('/parent/subscription');
            router.refresh();
          } catch (e) {
            reportError(e);
          }
        }}
      />
    </>
  );
}
