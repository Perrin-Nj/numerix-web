import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SceneStage } from '../../SceneStage';
import type { PilotScene } from '../../fixtures/pilot';
import type { StagePhase } from '../../registry';
import { ECHECS_SAMPLES } from './samples.generated';

const BY_ID: Record<string, PilotScene> = Object.fromEntries(ECHECS_SAMPLES.map((p) => [p.id, p]));

function Box({ p, phase, lang = 'fr', tier }: { p: PilotScene; phase: StagePhase; lang?: 'fr' | 'en'; tier?: 'full' | 'lite' }) {
  return (
    <div className="h-[260px] w-full max-w-xl overflow-hidden rounded-lg shadow-2 sm:h-[320px]" data-testid={`${p.id}-${phase}`}>
      <SceneStage spec={p.spec} source={p[lang]} phase={phase} tier={tier} />
    </div>
  );
}

const meta = { title: 'game/EchecsScenes', component: SceneStage, parameters: { layout: 'padded' } } satisfies Meta<typeof SceneStage>;
export default meta;
type Story = StoryObj<typeof meta>;
const first = ECHECS_SAMPLES[0]!;
const one = (id: string, phase: StagePhase, extra: Partial<Story> = {}): Story => ({ args: { spec: first.spec, source: first.fr }, render: () => <Box p={BY_ID[`echecs.${id}`] ?? first} phase={phase} />, ...extra });

export const KnightPath: Story = one('parcours.007', 'ok');
export const KnightPathMiss: Story = one('parcours.007', 'ko');
export const KnightQuestion: Story = one('parcours.007', 'question');
export const RookSlides: Story = one('parcours.003', 'ok');
export const CornerRemoved: Story = one('aire.008', 'ok');
export const KnightPattern: Story = one('motifs.015', 'ok');
export const RoundRobinTwice: Story = one('combinaisons.008', 'ok');
export const RoomsOrder: Story = one('partie.012', 'ok');
export const RoomsMatch: Story = one('partie.013', 'ok');
export const RookSets: Story = one('partie.017', 'ok');
export const StairsFilled: Story = one('motifs.006', 'ok');
export const ColumnQuestion: Story = one('cases.001', 'ok');
export const PerimeterRibbon: Story = one('contour.001', 'question');
export const PerimeterRibbonRight: Story = one('contour.001', 'ok');
export const PerimeterRibbonGentleMiss: Story = one('contour.001', 'ko');
export const PerimeterRopeDoor: Story = one('contour.007', 'question');
export const AreaFrame: Story = one('aire.005', 'ok');
export const ChairsInRows: Story = one('partie.004', 'question');
export const ChairsEmpty: Story = one('partie.009', 'ok');
export const TeamsOfPlayers: Story = one('partie.010', 'ko');
export const TrophyTrays: Story = one('partie.023', 'ok');
export const ChairsDivide: Story = one('tournoi.002', 'question');
export const ChairsDivideRight: Story = one('tournoi.002', 'ok');
export const VansDivide: Story = one('tournoi.003', 'question');
export const VansDivideGentleMiss: Story = one('tournoi.003', 'ko');
export const PointsSum: Story = one('valeurs.004', 'ok');
export const PointsMore: Story = one('valeurs.010', 'ok');
export const DieFaces: Story = one('combinaisons.001', 'ok');
export const BadgeGrid: Story = one('combinaisons.003', 'ok');
export const RoundRobin: Story = one('combinaisons.004', 'ok');
export const OrderCards: Story = one('cases.011', 'question');
export const OrderCardsRight: Story = one('cases.011', 'ok');
export const Stairs: Story = one('motifs.018', 'question');
export const English: Story = { ...one('tournoi.003', 'question'), globals: { locale: 'en-CA' } };
export const Dark: Story = { ...one('partie.004', 'question'), globals: { theme: 'dark' } };
export const ReducedMotion: Story = { ...one('contour.001', 'ok'), globals: { motion: 'reduced' } };
export const LiteTier: Story = { args: { spec: first.spec, source: first.fr }, render: () => <Box p={BY_ID['echecs.partie.004'] ?? first} phase="question" tier="lite" /> };

/** Review harness for the evidence run (scripts/echecs-evidence.mjs): any echecs sample by id, with the three phases as buttons. */
export const Review: Story = {
  args: { spec: first.spec, source: first.fr, sceneId: 'echecs_contour_001', lang: 'fr', tier: 'full' } as never,
  render: (args) => {
    const a = args as unknown as { sceneId?: string; lang?: 'fr' | 'en'; tier?: 'full' | 'lite' };
    return <Review2 p={BY_ID[(a.sceneId ?? 'echecs_contour_001').replace(/_/g, '.')] ?? first} lang={a.lang ?? 'fr'} tier={a.tier ?? 'full'} />;
  },
};
function Review2({ p, lang, tier }: { p: PilotScene; lang: 'fr' | 'en'; tier: 'full' | 'lite' }) {
  const [phase, setPhase] = useState<StagePhase>('question');
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="w-full overflow-hidden rounded-lg shadow-2" style={{ height: 'clamp(120px, 34svh, 420px)' }} data-testid="stage-box">
        <SceneStage spec={p.spec} source={p[lang]} phase={phase} tier={tier} />
      </div>
      <div className="flex gap-2">
        {(['question', 'ok', 'ko'] as const).map((ph) => (
          <button key={ph} type="button" data-phase-btn={ph} onClick={() => setPhase(ph)} className="min-h-11 rounded-md border border-line-strong px-3">
            {ph}
          </button>
        ))}
      </div>
    </div>
  );
}
