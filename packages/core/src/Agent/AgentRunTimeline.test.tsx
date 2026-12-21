import {describe, it, expect} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AgentRunTimeline, type AgentRunEvent} from './AgentRunTimeline';

const EVENTS: AgentRunEvent[] = [
  {key: '1', kind: 'message', title: 'Asked to refund order #4821', actor: 'Sara', time: '10:02'},
  {key: '2', kind: 'tool', title: 'Looked up the order', time: '10:02', detail: <pre>status: delivered</pre>},
  {key: '3', kind: 'approval', title: 'Waiting for approval', status: 'waiting'},
  {key: '4', kind: 'step', title: 'Refund the card', status: 'running'},
];

describe('AgentRunTimeline', () => {
  it('renders a labelled ordered list with one item per event', () => {
    render(<AgentRunTimeline events={EVENTS} />);
    const list = screen.getByRole('list', {name: 'Run activity'});
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  it('shows time, actor and non-done statuses', () => {
    render(<AgentRunTimeline events={EVENTS} />);
    expect(screen.getAllByText('10:02')).toHaveLength(2);
    expect(screen.getByText('Sara')).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[2]).toHaveTextContent('(Waiting for you)');
    expect(items[3]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).toHaveAttribute('data-kind', 'message');
  });

  it('toggles an event detail', async () => {
    render(<AgentRunTimeline events={EVENTS} />);
    const button = screen.getByRole('button', {name: /Show details/});
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('status: delivered')).not.toBeVisible();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveTextContent('Hide details');
    expect(screen.getByText('status: delivered')).toBeVisible();
  });

  it('starts expanded for defaultExpandedKeys', () => {
    render(<AgentRunTimeline events={EVENTS} defaultExpandedKeys={['2']} />);
    expect(screen.getByText('status: delivered')).toBeVisible();
  });

  it('shows the empty state', () => {
    const {rerender} = render(<AgentRunTimeline events={[]} />);
    expect(screen.getByText('No activity yet')).toBeInTheDocument();
    rerender(<AgentRunTimeline events={[]} emptyState="Nothing ran today" />);
    expect(screen.getByText('Nothing ran today')).toBeInTheDocument();
  });

  it('treats error events as failed', () => {
    render(<AgentRunTimeline events={[{key: 'e', kind: 'error', title: 'Card declined'}]} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-status', 'failed');
  });

  it('accepts a custom label and theming class', () => {
    render(<AgentRunTimeline events={EVENTS} label="Refund run" className="extra" />);
    const list = screen.getByRole('list', {name: 'Refund run'});
    expect(list.className).toContain('solo-agent-run-timeline');
    expect(list.className).toContain('extra');
  });

  it('announces a new event when live', async () => {
    const {rerender} = render(<AgentRunTimeline events={EVENTS} isLive />);
    rerender(<AgentRunTimeline events={[...EVENTS, {key: '5', title: 'Refund sent'}]} isLive />);
    await waitFor(() =>
      expect(document.querySelector('[data-solo-live-region="polite"]')?.textContent ?? '').toContain('Refund sent'),
    );
  });
});
