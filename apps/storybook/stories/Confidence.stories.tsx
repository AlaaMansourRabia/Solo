import type {Meta, StoryObj} from '@storybook/react';
import {Confidence} from '@solo/core/Agent';

const meta: Meta<typeof Confidence> = {
  title: 'Agent/Confidence',
  component: Confidence,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  args: {level: 'medium', value: 0.72},
  argTypes: {
    level: {control: 'inline-radio', options: ['high', 'medium', 'low']},
    variant: {control: 'inline-radio', options: ['meter', 'badge']},
    value: {control: {type: 'range', min: 0, max: 1, step: 0.01}},
  },
};

export default meta;
type Story = StoryObj<typeof Confidence>;

/** Use the controls to try each level, variant and score. */
export const Playground: Story = {};

/** Three, two or one filled bars: the level never relies on colour alone. */
export const Levels: Story = {
  render: () => (
    <div style={{display: 'grid', gap: 12}}>
      <Confidence level="high" value={0.96} />
      <Confidence level="medium" value={0.71} />
      <Confidence level="low" value={0.38} />
    </div>
  ),
};

/** Compact pills for lists and cards. */
export const Badges: Story = {
  render: () => (
    <div style={{display: 'flex', gap: 12}}>
      <Confidence level="high" variant="badge" />
      <Confidence level="medium" variant="badge" />
      <Confidence level="low" variant="badge" value={0.41} />
    </div>
  ),
};

/** Low confidence explains itself: "Why?" opens the reason. */
export const WithReason: Story = {
  render: () => (
    <Confidence
      level="low"
      value={0.38}
      reason="Only one photo of the tyre, and it is blurry. Take a closer photo to confirm."
    />
  ),
};

/** An AI inspection checklist: the uncertain item is the one that stands out. */
export const InspectionChecklist: Story = {
  render: () => (
    <div style={{display: 'grid', gap: 10, width: 420}}>
      {[
        {item: 'Fire extinguisher present', level: 'high', value: 0.97},
        {item: 'First aid kit sealed', level: 'high', value: 0.91},
        {item: 'Seat belts in every row', level: 'medium', value: 0.71},
        {item: 'Front tyre tread depth', level: 'low', value: 0.38},
      ].map(r => (
        <div key={r.item} style={{display: 'flex', justifyContent: 'space-between', gap: 16}}>
          <span>{r.item}</span>
          <Confidence
            level={r.level as 'high' | 'medium' | 'low'}
            value={r.value}
            reason={r.level === 'low' ? 'Only one blurry photo of the tyre.' : undefined}
          />
        </div>
      ))}
    </div>
  ),
};
