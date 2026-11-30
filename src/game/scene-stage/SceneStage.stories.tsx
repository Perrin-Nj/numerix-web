import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SceneStage } from './SceneStage';
import { echecsCases004 } from './bind-samples';
import type { StagePhase } from './registry';

function Frame({ phase, fallback }: { phase: StagePhase; fallback?: React.ReactNode }) {
  const p = echecsCases004;
  return (
    <div className="h-[260px] w-full max-w-xl overflow-hidden rounded-lg shadow-2 sm:h-[320px]" data-testid={`scene-${phase}`}>
      <SceneStage spec={p.spec} source={p.fr} phase={phase} fallback={fallback} />
    </div>
  );
}

const meta = {
  title: 'game/SceneStage',
  component: SceneStage,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SceneStage>;
export default meta;
type Story = StoryObj<typeof meta>;
const one = (phase: StagePhase): Story => ({ args: { spec: echecsCases004.spec, source: echecsCases004.fr }, render: () => <Frame phase={phase} /> });

/** The real 3D scene draws when WebGL is there; otherwise the stage shows its fallback (here a plain note) and never a broken frame. */
export const Question: Story = one('question');
export const Right: Story = one('ok');
export const GentleMiss: Story = one('ko');
export const NoWebGlFallback: Story = {
  args: { spec: echecsCases004.spec, source: echecsCases004.fr },
  render: () => <Frame phase="question" fallback={<p className="p-4 text-sm">Plain fallback: the question own diagram, or nothing.</p>} />,
};
