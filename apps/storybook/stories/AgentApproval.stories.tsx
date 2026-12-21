import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {expect, userEvent, within} from 'storybook/test';
import {AgentApproval, type AgentApprovalStatus} from '@solo/core/Agent';

const meta: Meta<typeof AgentApproval> = {
  title: 'Agent/AgentApproval',
  component: AgentApproval,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  decorators: [
    Story => (
      <div style={{width: 460}}>
        <Story />
      </div>
    ),
  ],
  args: {
    agentName: 'Booking agent',
    title: 'Book 2 seats for SAR 640',
    description: 'Seats B14 and B15 are held for you until the timer runs out.',
    details: [
      {label: 'Event', value: 'Harbour Strings · Sat 9 Jan, 8:00 PM'},
      {label: 'Seats', value: 'Row B, 14–15 · centre view'},
      {label: 'Card', value: 'Visa •• 4821'},
    ],
    risk: 'medium',
    allowLabel: 'Book seats',
  },
  argTypes: {
    risk: {control: 'inline-radio', options: ['low', 'medium', 'high']},
    status: {control: 'inline-radio', options: ['pending', 'allowed', 'denied', 'expired']},
  },
};

export default meta;
type Story = StoryObj<typeof AgentApproval>;

/** Use the controls to change the risk and the outcome. */
export const Playground: Story = {};

/** Decide, and the card collapses to a one-line record. */
export const Interactive: Story = {
  render: function Interactive(args) {
    const [status, setStatus] = useState<AgentApprovalStatus>('pending');
    return (
      <div style={{display: 'grid', gap: 12}}>
        <AgentApproval
          {...args}
          status={status}
          onAllow={() => setStatus('allowed')}
          onDeny={() => setStatus('denied')}
        />
        {status !== 'pending' && (
          <button type="button" onClick={() => setStatus('pending')} style={{justifySelf: 'start'}}>
            Ask again
          </button>
        )}
      </div>
    );
  },
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {name: 'Book seats'}));
    await expect(canvas.getByText('Allowed')).toBeInTheDocument();
  },
};

/** An action that can't be undone: red edge, Edit, Always allow and a time limit. */
export const HighRiskWithTimeLimit: Story = {
  render: function HighRisk() {
    const [status, setStatus] = useState<AgentApprovalStatus>('pending');
    const [expiresAt] = useState(() => Date.now() + 2 * 60 * 1000);
    return (
      <AgentApproval
        agentName="Support agent"
        title="Refund SAR 1,450 and cancel the subscription"
        description="This can’t be undone. The customer loses access today."
        details={[
          {label: 'Customer', value: 'Omar Haddad · Pro plan'},
          {label: 'Refund to', value: 'Mada •• 0193'},
        ]}
        risk="high"
        canAlwaysAllow
        expiresAt={expiresAt}
        onExpire={() => setStatus('expired')}
        status={status}
        onEdit={() => {}}
        onAllow={() => setStatus('allowed')}
        onDeny={() => setStatus('denied')}
      />
    );
  },
};

/** Low risk and easy to undo: a good place to offer Always allow. */
export const LowRisk: Story = {
  args: {
    agentName: 'Fleet agent',
    title: 'Add 3 buses to tomorrow’s inspection list',
    description: undefined,
    details: [{label: 'Buses', value: '17, 23, 31'}],
    risk: 'low',
    allowLabel: undefined,
    canAlwaysAllow: true,
  },
};

/** Resolved requests stay as one-line records in a transcript or timeline. */
export const Outcomes: Story = {
  render: () => (
    <div style={{display: 'grid'}}>
      <AgentApproval status="allowed" title="Book 2 seats for SAR 640" />
      <AgentApproval status="denied" title="Email the report to 12 contractors" />
      <AgentApproval status="expired" title="Reschedule the 7:30 AM route" />
    </div>
  ),
};
