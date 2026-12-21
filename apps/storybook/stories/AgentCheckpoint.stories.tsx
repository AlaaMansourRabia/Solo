import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {AgentCheckpoint} from '@solo/core/Agent';

const meta: Meta<typeof AgentCheckpoint> = {
  title: 'Agent/AgentCheckpoint',
  component: AgentCheckpoint,
  tags: ['autodocs'],
  parameters: {layout: 'padded'},
  args: {description: 'Before booking seats', time: '10:42', onRestore: () => {}},
  decorators: [
    Story => (
      <div style={{maxWidth: 560}}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AgentCheckpoint>;

/** Use the controls to change the text and the restored state. */
export const Playground: Story = {};

/** The three states: can restore, restored, and no undo possible. */
export const States: Story = {
  render: () => (
    <div style={{display: 'grid', gap: 8}}>
      <AgentCheckpoint description="Before editing 12 files" time="09:15" onRestore={() => {}} />
      <AgentCheckpoint description="Before sending the reply" time="09:31" isRestored />
      <AgentCheckpoint description="Payment sent, cannot be undone" time="09:40" />
    </div>
  ),
};

/** In a transcript: restoring marks the later work as undone. */
export const InTranscript: Story = {
  render: function InTranscript() {
    const [restored, setRestored] = useState(false);
    const undone = restored ? {opacity: 0.5, textDecoration: 'line-through'} : undefined;
    return (
      <div style={{display: 'grid', gap: 12}}>
        <p style={{margin: 0}}>You: Two seats together near the aisle, under 400 riyals.</p>
        <p style={{margin: 0}}>Assistant: I found 3 pairs in Section 112. Shall I book the best view?</p>
        <AgentCheckpoint
          description="Before booking seats"
          time="10:42"
          isRestored={restored}
          onRestore={() => setRestored(true)}
        />
        <p style={{margin: 0, ...undone}}>Assistant: Booked seats 14 and 15, Row F. SAR 760 charged.</p>
      </div>
    );
  },
};
