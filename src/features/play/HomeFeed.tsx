'use client';
import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { appConfig } from '@/config/app';
import { useChildSettings, useClaimGift, useHome, usePublicConfig, useSessionStatus } from '@/data/hooks';
import { useStartChapter } from './useStartChapter';
import { usePickLine } from '@/platform/lines';
import { useLocalReminders } from '@/features/notify';
import { NotificationCenterBell } from '@/features/common/NotificationCenterBell';
import { useChildName } from '@/data/local/who';
import { useSpokenLine } from '@/platform/speech/useSpokenLine';
import { ContinueCard } from '@/game/continue-card';
import { DailyGoalRing } from '@/game/daily-goal-ring';
import { MascotBubble } from '@/game/mascot-bubble';
import { useAdminCopy } from '@/features/common/useAdminCopy';
import { MenuTile } from '@/game/menu-tile';
import { QuestCard } from '@/game/quest-card';
import { StoryCard, photosFor } from '@/game/story-card';
import { StreakBadge } from '@/game/streak-badge';
import dynamic from 'next/dynamic';
import { WorldTile } from '@/game/world-tile';
import { capCards, capMenu, pickHomeWorlds } from './homeLayout';
import { GuidedTour } from '@/ui/guided-tour';
import { ScreenState } from '@/game/screen-state';
import { Reveal } from '@/ui/reveal';
import { Skeleton } from '@/ui/skeleton';
import { ThemeToggle } from '@/ui/theme-toggle';
import { Icon } from '@/ui/icon';

// The gift dialog (Radix Dialog, confetti) is only needed when a gift is waiting: not part of the first load
const WelcomeGift = dynamic(() => import('@/game/welcome-gift').then((m) => m.WelcomeGift));
const onboardingKey = (id: string) => `nx:onboarding:${id}`;

/** The child's home: one normal page scroll, a clear primary action, and a menu with more to do. */
export function HomeFeed() {
  const t = useTranslations('screens.play.home');
  const router = useRouter();
  const lang = useLocale().startsWith('en') ? 'en' : 'fr';
  const pick = usePickLine();
  const status = useSessionStatus();
  const childId = status.data?.childId ?? null;
  const home = useHome(childId);
  const claim = useClaimGift(childId);
  const d = home.data;
  const cards = useMemo(() => capCards(d?.recent_cards ?? []), [d?.recent_cards]);
  const homeWorlds = useMemo(() => pickHomeWorlds(d?.worlds ?? [], d?.suggested.world), [d]);
  const recentPhotos = useMemo(() => photosFor(cards), [cards]);
  const openChallenges = d?.active_challenges ?? 0;
  const { begin, dialog } = useStartChapter(childId);
  const [tourDone, setTourDone] = useState(false);
  const kidName = useChildName(childId);
  const settings = useChildSettings(childId ?? '');
  const reminders = useLocalReminders({
    childName: kidName ?? '',
    minutesToday: d?.engagement.minutes_today ?? 0,
    dailyLimit: settings.data?.daily_time_limit_minutes ?? 0,
    lastPlayedAt: d?.engagement.last_played_at ?? null,
  });
  const [greeting, setGreeting] = useState('');
  const [firstVisit, setFirstVisit] = useState(false);
  // Chosen after mount (random, and storage is client only). Never the same line twice in a session;
  // only the first visit of the session is read aloud.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (kidName === undefined) return;
    let seen: string[] = [];
    try {
      seen = JSON.parse(sessionStorage.getItem('nx:greet:seen') ?? '[]') as string[];
    } catch {
      seen = [];
    }
    let line = pick('mascot.welcome', { name: kidName });
    for (let i = 0; i < 20 && seen.includes(line); i++) line = pick('mascot.welcome', { name: kidName });
    if (seen.includes(line)) {
      // every line was shown: start a new round, but never open it with the line the child just saw
      const previous = seen.at(-1);
      seen = [];
      for (let i = 0; i < 20 && line === previous; i++) line = pick('mascot.welcome', { name: kidName });
    }
    try {
      sessionStorage.setItem('nx:greet:seen', JSON.stringify([...seen, line]));
      setFirstVisit(!sessionStorage.getItem('nx:greet:spoken'));
      sessionStorage.setItem('nx:greet:spoken', '1');
    } catch {
      setFirstVisit(true);
    }
    setGreeting(line);
  }, [kidName, pick]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useSpokenLine(firstVisit && greeting ? greeting : null, { lang });
  // Data loads on the client only, so reading storage here cannot mismatch the server render
  const tour = Boolean(childId && home.data && !tourDone && !localStorage.getItem(onboardingKey(childId)));
  const [giftLater, setGiftLater] = useState(false);
  const tip = useAdminCopy('home_tip');
  const cfg = usePublicConfig().data;
  const giftOn = cfg?.welcome_gift ?? true; // the admin can turn the gift off
  // The admin turns each home block on; missing means off. The child nav bar is not affected.
  const sections = cfg?.feed.home_sections;
  const giftOpen = appConfig.features.welcomeGift && giftOn && !giftLater && Boolean(d?.gift_available && !tour);

  function endTour() {
    setTourDone(true);
    if (childId) localStorage.setItem(onboardingKey(childId), 'done');
  }


  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6 pt-3 lg:max-w-4xl">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-brand">{t('title')}</h1>
        <div className="flex items-center gap-1">
          <NotificationCenterBell reminders={reminders} enabled={false} />
          <ThemeToggle variant="icon" />
        </div>
      </header>
      {(home.isLoading || status.isLoading || home.error || status.error) && (
        <ScreenState
          isLoading={home.isLoading || status.isLoading}
          error={status.error ?? home.error}
          onRetry={() => void (status.error ? status.refetch() : home.refetch())}
          area="play"
          skeleton={
            <div className="flex flex-col gap-4">
              <Skeleton height={160} />
              <Skeleton height={120} />
              <Skeleton height={120} />
            </div>
          }
        >
          {null}
        </ScreenState>
      )}
      {d && (
        <div className="flex flex-col gap-5">
          <Reveal>
            <MascotBubble pose="greet">{greeting || ' '}</MascotBubble>
            {tip && <p className="mt-2 text-center text-muted">{tip}</p>}
          </Reveal>
          <div id="tour-continue">
            <ContinueCard
              label={d.suggested.label}
              world={d.suggested.world}
              hasOpenSession={Boolean(d.suggested.open_session)}
              onContinue={() =>
                d.suggested.open_session
                  ? router.push(`/play/session/${d.suggested.open_session!.id}`)
                  : begin(d.suggested.world, { skillId: d.suggested.skill_id })
              }
            />
          </div>

          <section id="tour-worlds" aria-labelledby="home-worlds" className="flex flex-col gap-2">
            <h2 id="home-worlds" className="font-display text-2xl font-bold">{t('worlds')}</h2>
            <ul className="-mx-4 m-0 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
              {homeWorlds.map((w) => (
                <li key={w.id} className="w-28 shrink-0 snap-start">
                  <WorldTile world={w} onSelect={(world) => router.push(`/play/journey/${world.id}`)} />
                </li>
              ))}
              <li className="w-28 shrink-0 snap-start">
                <button
                  type="button"
                  aria-label={t('allWorlds')}
                  onClick={() => router.push('/play/worlds')}
                  className="lift flex aspect-square min-h-12 w-full flex-col items-center justify-center gap-1 rounded-lg bg-elevated p-2 text-center font-display text-base font-bold text-fg shadow-1"
                >
                  <Icon name="map" size={32} />
                  {t('allWorlds')}
                  <Icon name="chevron-right" size={20} />
                </button>
              </li>
            </ul>
          </section>

          <nav aria-label={t('menu.label')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 [&>*:only-child]:col-span-full">
            {capMenu([
              sections?.challenges === true && <MenuTile key="ch" icon="trophy" label={t('menu.challenges')} hint={t('menu.challengesHint')} badge={openChallenges || undefined} tone="warning" onSelect={() => router.push('/play/challenges')} />,
              sections?.discover === true && <MenuTile key="di" icon="sparkles" label={t('menu.discover')} hint={t('menu.discoverHint')} tone="brand" onSelect={() => router.push('/play/feed')} />,
              <MenuTile key="pr" icon="flame" label={t('menu.progress')} hint={t('menu.progressHint')} tone="world" onSelect={() => router.push('/play/me')} />,
              sections?.daily_quest === true && <MenuTile key="qu" icon="book" label={t('menu.quest')} hint={t('menu.questHint')} badge={d.quest.completed ? undefined : '!'} tone="brand" onSelect={() => router.push('/play/quest')} />,
            ].filter(Boolean))}
          </nav>

          {sections?.daily_quest === true && <QuestCard quest={d.quest} onPlay={() => begin(d.suggested.world, { kind: 'daily_quest' })} />}
          <div id="tour-streak" className="flex flex-wrap items-center justify-between gap-4 rounded-lg border-2 border-line bg-elevated p-4">
            <StreakBadge days={d.engagement.streak.current_days} />
            <DailyGoalRing done={d.engagement.daily_goal.done_chapters} target={d.engagement.daily_goal.target_chapters} />
          </div>
          {cards.length > 0 && (
            <section aria-labelledby="home-cards" className="flex flex-col gap-2">
              <h2 id="home-cards" className="font-display text-2xl font-bold">{t('recentCards')}</h2>
              <ul className="-mx-4 m-0 flex list-none snap-x gap-3 overflow-x-auto px-4 pb-2">
                {cards.map((c) => (
                  <li key={c.id} className="w-40 shrink-0 snap-start">
                    <StoryCard card={c} photo={recentPhotos.get(c.id)} variant="tile" onOpen={() => router.push('/play/collection')} />
                  </li>
                ))}
                <li className="w-28 shrink-0 snap-start">
                  <button
                    type="button"
                    aria-label={t('allCards')}
                    onClick={() => router.push('/play/collection')}
                    className="lift flex h-full min-h-12 w-full flex-col items-center justify-center gap-1 rounded-lg bg-elevated p-2 text-center font-display text-base font-bold text-fg shadow-1"
                  >
                    <Icon name="star" size={32} />
                    {t('allCards')}
                  </button>
                </li>
              </ul>
            </section>
          )}
        </div>
      )}
      {dialog}
      <GuidedTour
        open={tour}
        onClose={endTour}
        onFinish={endTour}
        steps={[
          { title: t('tour.welcomeTitle'), description: t('tour.welcome') },
          { target: '#tour-continue', title: t('tour.continueTitle'), description: t('tour.continue') },
          { target: '#tour-worlds', title: t('tour.worldsTitle'), description: t('tour.worlds') },
          { target: '#tour-streak', title: t('tour.streakTitle'), description: t('tour.streak') },
        ]}
      />
      {giftOpen && <WelcomeGift open card={{ id: 'welcome', world: 'nature', title: t('giftCard') }} onClaim={() => claim.mutate()} onLater={() => setGiftLater(true)} />}
    </main>
  );
}
