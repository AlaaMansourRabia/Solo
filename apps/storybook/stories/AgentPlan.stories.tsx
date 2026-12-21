import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {expect, userEvent, within} from 'storybook/test';
import {AgentApproval, AgentPlan, type AgentPlanStepItem, type AgentPlanStepStatus} from '@solo/core/Agent';
import {Button} from '@solo/core/Button';

const BOOKING: AgentPlanStepItem[] = [
  {key: 'find', title: 'Find 2 seats together under SAR 400 each', status: 'done', duration: '2.1s'},
  {key: 'compare', title: 'Compare the view from the 3 best options', status: 'done', duration: '4.8s'},
  {key: 'hold', title: 'Hold seats B14 and B15 for 10 minutes', status: 'running', description: 'Talking to the box office'},
  {key: 'pay', title: 'Pay with Visa •• 4821'},
  {key: 'send', title: 'Send the tickets to your email'},
];

const meta: Meta<typeof AgentPlan> = {
  title: 'Agent/AgentPlan',
  component: AgentPlan,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  decorators: [
    Story => (
      <div style={{width: 440}}>
        <Story />
      </div>
    ),
  ],
  args: {title: "Book 2 seats for Saturday's concert", steps: BOOKING},
};

export default meta;
type Story = StoryObj<typeof AgentPlan>;

/** A plan part-way through: done, running and pending steps with progress. */
export const Playground: Story = {};

/** Every step status has its own mark: number, spinner, warning, check, dashed circle, cross. */
export const AllStatuses: Story = {
  args: {
    title: 'Step statuses',
    steps: (['pending', 'running', 'waiting', 'done', 'skipped', 'failed'] as AgentPlanStepStatus[]).map((status, i) => ({
      key: status,
      title: `Step ${i + 1}`,
      description: status,
      status,
    })),
  },
};

/** Before the run, people can reorder and drop steps; then run the plan. */
export const EditableBeforeRun: Story = {
  render: function Editable() {
    const [steps, setSteps] = useState<AgentPlanStepItem[]>([
      {key: 'pull', title: 'Pull this week’s inspection records for 42 buses'},
      {key: 'flag', title: 'Flag buses with failed brake or tyre checks'},
      {key: 'drivers', title: 'Match each flagged bus to its driver'},
      {key: 'draft', title: 'Draft the weekly fleet report'},
      {key: 'email', title: 'Email the report to the operations team'},
    ]);
    return (
      <AgentPlan
        title="Weekly fleet report"
        steps={steps}
        isEditable
        onStepsChange={setSteps}
        actions={<Button size="sm" variant="primary" label="Run plan" />}
      />
    );
  },
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {name: 'Remove step: Match each flagged bus to its driver'}));
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  },
};

/** A step blocked on a person carries the approval in its detail. */
export const WaitingForApproval: Story = {
  render: function Waiting() {
    const [decision, setDecision] = useState<'pending' | 'allowed' | 'denied'>('pending');
    return (
      <AgentPlan
        title="Refund order #4821"
        steps={[
          {key: 'order', title: 'Look up the order and delivery', status: 'done', duration: '0.8s'},
          {key: 'policy', title: 'Check the return policy', status: 'done', duration: '1.1s'},
          {
            key: 'refund',
            title: 'Refund SAR 120 to the original card',
            status: decision === 'pending' ? 'waiting' : decision === 'allowed' ? 'done' : 'skipped',
            detail: (
              <AgentApproval
                title="Refund SAR 120 to Visa •• 4821"
                details={[{label: 'Reason', value: 'Arrived damaged'}]}
                risk="medium"
                status={decision}
                onAllow={() => setDecision('allowed')}
                onDeny={() => setDecision('denied')}
              />
            ),
          },
          {key: 'notify', title: 'Tell the customer', status: decision === 'allowed' ? 'running' : 'pending'},
        ]}
      />
    );
  },
};

/** A failed step stays visible and explains the outcome. */
export const WithFailure: Story = {
  args: {
    title: 'Reschedule tomorrow’s routes',
    steps: [
      {key: 'a', title: 'Read the road closure notice', status: 'done', duration: '0.4s'},
      {key: 'b', title: 'Re-plan 6 affected routes', status: 'done', duration: '6.2s'},
      {key: 'c', title: 'Notify 6 drivers by SMS', status: 'failed', description: 'SMS gateway rejected 2 numbers'},
      {key: 'd', title: 'Notify parents in the app', status: 'skipped'},
    ],
  },
};

/** Collapsed to its header and progress, for side panels. */
export const Collapsible: Story = {
  args: {isCollapsible: true, defaultIsExpanded: false},
};

const ORDER = ['find', 'compare', 'hold', 'pay', 'send'];

/** The plan advancing on its own, as an agent would drive it. */
export const LiveProgress: Story = {
  render: function Live() {
    const [at, setAt] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setAt(n => (n + 1) % (ORDER.length + 2)), 1400);
      return () => clearInterval(id);
    }, []);
    const steps = BOOKING.map((s, i) => ({
      ...s,
      description: undefined,
      duration: i < at ? s.duration ?? '1.0s' : undefined,
      status: (i < at ? 'done' : i === at ? 'running' : 'pending') as AgentPlanStepStatus,
    }));
    return <AgentPlan title="Book 2 seats for Saturday's concert" steps={steps} />;
  },
};
