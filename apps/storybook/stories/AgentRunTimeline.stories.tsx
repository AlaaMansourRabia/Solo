import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {expect, userEvent, within} from 'storybook/test';
import {AgentRunTimeline, type AgentRunEvent} from '@solo/core/Agent';
import {CodeBlock} from '@solo/core/CodeBlock';

const FLEET: AgentRunEvent[] = [
  {key: '1', kind: 'message', title: 'Asked for this week’s fleet report', actor: 'Layla', time: '08:00'},
  {key: '2', kind: 'tool', title: 'Pulled 42 inspection records', time: '08:01', detail: <CodeBlock language="bash" code="inspections list --week 2 --fleet north" />},
  {key: '3', kind: 'step', title: 'Flagged 3 buses with failed brake checks', time: '08:02'},
  {key: '4', kind: 'checkpoint', title: 'Checkpoint before emailing', time: '08:03'},
  {key: '5', kind: 'approval', title: 'Waiting for approval to email 12 contractors', status: 'waiting', time: '08:03'},
  {key: '6', kind: 'handoff', title: 'Bus 17 passed to the maintenance agent', status: 'running', description: 'Booking a brake inspection'},
  {key: '7', kind: 'error', title: 'Couldn’t reach the driver of bus 23', description: 'Phone switched off; will retry at 09:00', time: '08:04'},
];

const meta: Meta<typeof AgentRunTimeline> = {
  title: 'Agent/AgentRunTimeline',
  component: AgentRunTimeline,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  decorators: [
    Story => (
      <div style={{width: 460}}>
        <Story />
      </div>
    ),
  ],
  args: {events: FLEET, label: 'Fleet report run'},
};

export default meta;
type Story = StoryObj<typeof AgentRunTimeline>;

/** Every kind of event, with statuses, actors and an expandable detail. */
export const Playground: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', {name: /Show details/});
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  },
};

/** Raw output and the message sent sit behind Show details. */
export const WithDetails: Story = {
  args: {
    label: 'Refund run',
    defaultExpandedKeys: ['2'],
    events: [
      {key: '1', kind: 'message', title: 'Customer asked to refund order #4821', actor: 'Noura', time: '10:02'},
      {
        key: '2',
        kind: 'tool',
        title: 'Looked up the order',
        time: '10:02',
        detail: <CodeBlock language="json" code={'{\n  "order": "4821",\n  "status": "delivered",\n  "total": 120\n}'} />,
      },
      {
        key: '3',
        kind: 'message',
        title: 'Sent the customer a refund confirmation',
        time: '10:05',
        detail: 'Hi Noura, your refund of SAR 120 is on its way and will reach your card in 3–5 days.',
      },
    ],
  },
};

/** No events yet. */
export const Empty: Story = {args: {events: []}};

const LIVE: AgentRunEvent[] = [
  {key: 'a', kind: 'message', title: 'Asked to reschedule tomorrow’s routes', actor: 'Layla'},
  {key: 'b', kind: 'tool', title: 'Read the road closure notice'},
  {key: 'c', kind: 'step', title: 'Re-planned 6 affected routes'},
  {key: 'd', kind: 'tool', title: 'Sent SMS to 6 drivers'},
  {key: 'e', kind: 'step', title: 'Updated the parents’ app'},
];

/** Events arriving one by one; each new title is announced to screen readers. */
export const LiveRun: Story = {
  render: function Live() {
    const [n, setN] = useState(1);
    useEffect(() => {
      const id = setInterval(() => setN(v => (v >= LIVE.length + 1 ? 1 : v + 1)), 1300);
      return () => clearInterval(id);
    }, []);
    const events = LIVE.slice(0, Math.min(n, LIVE.length)).map((e, i, all) => ({
      ...e,
      time: `07:${String(10 + i * 2).padStart(2, '0')}`,
      status: i === all.length - 1 && n <= LIVE.length ? ('running' as const) : ('done' as const),
    }));
    return <AgentRunTimeline label="Route update run" events={events} isLive />;
  },
};
