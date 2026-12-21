import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {Button} from '@solo/core/Button';
import {AgentHandoff, type AgentHandoffStatus} from '@solo/core/Agent';

const meta: Meta<typeof AgentHandoff> = {
  title: 'Agent/AgentHandoff',
  component: AgentHandoff,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  args: {
    from: {name: 'Rafiq', role: 'Support assistant'},
    to: {name: 'Huda Saleh', role: 'Billing specialist'},
    status: 'requested',
    reason: 'Refunds above SAR 500 need a person to approve them.',
    summary: 'Customer was charged twice for order 4821 (SAR 1,240). Wants the refund on the same card.',
    onCancel: () => {},
  },
  argTypes: {
    status: {control: 'inline-radio', options: ['requested', 'connecting', 'connected', 'declined']},
    kind: {control: 'inline-radio', options: ['person', 'agent']},
  },
  decorators: [
    Story => (
      <div style={{width: 480}}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AgentHandoff>;

/** Use the controls to try each status and kind. */
export const Playground: Story = {};

const STEPS: AgentHandoffStatus[] = ['requested', 'connecting', 'connected'];

/** A live handoff: requested, connecting, then connected. */
export const LiveHandoff: Story = {
  render: function LiveHandoff(args) {
    const [i, setI] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setI(n => (n + 1) % STEPS.length), 1800);
      return () => clearInterval(id);
    }, []);
    return (
      <AgentHandoff
        {...args}
        status={STEPS[i]}
        actions={STEPS[i] !== 'connected' ? <Button label="Keep chatting" variant="secondary" size="sm" /> : undefined}
      />
    );
  },
};

/** Passing work to another agent: the receiver keeps a square avatar. */
export const ToAnotherAgent: Story = {
  args: {
    kind: 'agent',
    from: {name: 'Trip planner', role: 'Travel agent'},
    to: {name: 'Visa checker', role: 'Documents agent'},
    status: 'connected',
    reason: undefined,
    summary: 'Two travellers, Saudi passports, Lisbon 3–9 March.',
  },
};

/** Nobody could take it: the reason says what happens next. */
export const NotAvailable: Story = {
  args: {
    from: undefined,
    to: {name: 'Site supervisor', role: 'Zone B'},
    status: 'declined',
    reason: 'Nobody is on shift in Zone B. The request stays open for the morning team.',
    summary: undefined,
  },
};
