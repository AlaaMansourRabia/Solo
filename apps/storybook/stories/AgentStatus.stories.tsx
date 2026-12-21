import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {AgentStatus, type AgentStatusValue} from '@solo/core/Agent';

const meta: Meta<typeof AgentStatus> = {
  title: 'Agent/AgentStatus',
  component: AgentStatus,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  args: {status: 'working'},
  argTypes: {
    status: {control: 'select', options: ['idle', 'thinking', 'working', 'waiting', 'paused', 'done', 'error']},
    size: {control: 'inline-radio', options: ['sm', 'md']},
  },
};

export default meta;
type Story = StoryObj<typeof AgentStatus>;

/** Use the controls to try every status. */
export const Playground: Story = {};

/** Each status has its own mark, so it never depends on colour alone. */
export const AllStatuses: Story = {
  render: () => (
    <div style={{display: 'grid', gap: 12}}>
      {(['idle', 'thinking', 'working', 'waiting', 'paused', 'done', 'error'] as const).map(s => (
        <AgentStatus key={s} status={s} />
      ))}
    </div>
  ),
};

/** A specific phrase is more useful than the generic status name. */
export const CustomLabel: Story = {
  render: () => (
    <div style={{display: 'grid', gap: 12}}>
      <AgentStatus status="working" label="Comparing 3 seats" />
      <AgentStatus status="waiting" label="Needs your approval" />
      <AgentStatus status="error" label="Payment was declined" />
    </div>
  ),
};

/** Mark only, for dense tables and navigation. The name is still read out. */
export const MarkOnly: Story = {
  render: () => (
    <div style={{display: 'flex', gap: 16}}>
      {(['thinking', 'working', 'waiting', 'done', 'error'] as const).map(s => (
        <AgentStatus key={s} status={s} size="sm" isLabelHidden />
      ))}
    </div>
  ),
};

const RUN: AgentStatusValue[] = ['thinking', 'working', 'waiting', 'working', 'done'];

/** A live run: the status announces each change to screen readers. */
export const LiveRun: Story = {
  render: function LiveRun() {
    const [i, setI] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setI(n => (n + 1) % RUN.length), 1600);
      return () => clearInterval(id);
    }, []);
    return <AgentStatus status={RUN[i]} isLive />;
  },
};
