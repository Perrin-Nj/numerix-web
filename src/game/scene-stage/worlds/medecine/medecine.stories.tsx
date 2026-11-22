import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SceneStage } from '../../SceneStage';
import type { PilotScene } from '../../fixtures/pilot';
import type { StagePhase } from '../../registry';
import { MEDECINE_SAMPLES } from './samples';

/** One story per medecine archetype, each in the question, right and gentle-miss phases, on a phone-sized and a wide stage (a real seed question each). */
function Frame({ p, phase, wide }: { p: PilotScene; phase: StagePhase; wide?: boolean }) {
  return (
    <div className={wide ? 'h-[360px] w-full max-w-3xl overflow-hidden rounded-lg shadow-2' : 'h-[300px] w-[360px] max-w-full overflow-hidden rounded-lg shadow-2'} data-testid={`${p.id}-${phase}`}>
      <SceneStage spec={p.spec} source={p.fr} phase={phase} />
    </div>
  );
}
const meta = { title: 'game/SceneStage/Medecine', component: SceneStage, parameters: { layout: 'padded' } } satisfies Meta<typeof SceneStage>;
export default meta;
type Story = StoryObj<typeof meta>;
const sample = (id: string, phase: StagePhase, wide?: boolean): Story => {
  const p = MEDECINE_SAMPLES[id]!;
  return { args: { spec: p.spec, source: p.fr }, render: () => <Frame p={p} phase={phase} wide={wide} /> };
};

export const WaitingRoomClock: Story = sample('medecine.salle.002', 'question');
export const WaitingRoomClockRight: Story = sample('medecine.salle.002', 'ok');
export const WaitingRoomClockGentleMiss: Story = sample('medecine.salle.002', 'ko');
export const WaitingRoomClockWide: Story = sample('medecine.horaire.013', 'question', true);
export const ScaleOnePet: Story = sample('medecine.poids.001', 'question');
export const ScaleFourPets: Story = sample('medecine.poids.006', 'question', true);
export const ScaleRight: Story = sample('medecine.poids.006', 'ok');
export const Thermometers: Story = sample('medecine.courbes.001', 'question');
export const ThermometersGentleMiss: Story = sample('medecine.courbes.001', 'ko');
export const RulerCounting: Story = sample('medecine.bonds.002', 'question');
export const RulerRight: Story = sample('medecine.horaire.008', 'ok');
export const RulerGloves: Story = sample('medecine.bonds.004', 'question');
export const DoseVial40: Story = sample('medecine.doses.004', 'ok');
export const DoseVial70: Story = sample('medecine.doses.007', 'question');
export const TreatBoxCat: Story = sample('medecine.doses.002', 'ok');
export const TensGroups: Story = sample('medecine.rations.005', 'question');
export const TensGroupsRight: Story = sample('medecine.rations.005', 'ok');
export const TileRoom: Story = sample('medecine.tapis.006', 'question');
export const GlovesFiveFingers: Story = sample('medecine.bonds.008', 'question');
export const CupboardBandages: Story = sample('medecine.pansements.001', 'question');
export const ReceptionRegister: Story = sample('medecine.registre.002', 'question');
export const WardPlush: Story = sample('medecine.peluches.001', 'ko');
export const FloorRugKo: Story = sample('medecine.tapis.005', 'ko');
export const FloorBlueOk: Story = sample('medecine.tapis.007', 'ok');
export const DropsVialKo: Story = sample('medecine.doses.012', 'ko');
export const GiraffeBandages: Story = sample('medecine.peluches.007', 'ok');
export const ClockEndsOk: Story = sample('medecine.horaire.004', 'ok');
export const ClockEndsTv: Story = sample('medecine.horaire.009', 'ok', true);
export const CardsOrderOk: Story = sample('medecine.horaire.011', 'ok');
export const CardsMatchOk: Story = sample('medecine.horaire.012', 'ok');
export const ScaleHamsters: Story = sample('medecine.poids.003', 'question');
export const ScaleWinnerKo: Story = sample('medecine.poids.006', 'ko');
export const TensTotalOk: Story = sample('medecine.rations.007', 'ok');
