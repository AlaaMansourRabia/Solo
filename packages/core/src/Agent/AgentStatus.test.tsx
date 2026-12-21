import {describe, it, expect} from 'vitest';
import {render, screen} from '@testing-library/react';
import {AgentStatus, type AgentStatusValue} from './AgentStatus';

const ALL: AgentStatusValue[] = ['idle', 'thinking', 'working', 'waiting', 'paused', 'done', 'error'];

describe('AgentStatus', () => {
  it('shows the translated status name by default', () => {
    render(<AgentStatus status="waiting" />);
    expect(screen.getByText('Needs you')).toBeInTheDocument();
  });

  it('renders every status with a mark and a label', () => {
    for (const status of ALL) {
      const {container, unmount} = render(<AgentStatus status={status} />);
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute('data-status', status);
      expect(root.querySelector('[data-agent-status-mark]')).not.toBeNull();
      unmount();
    }
  });

  it('uses a custom label', () => {
    render(<AgentStatus status="working" label="Booking seats" />);
    expect(screen.getByText('Booking seats')).toBeInTheDocument();
  });

  it('keeps the text for screen readers when the label is hidden', () => {
    render(<AgentStatus status="done" isLabelHidden />);
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('is a live region only when isLive is set', () => {
    const {rerender} = render(<AgentStatus status="working" />);
    expect(screen.queryByRole('status')).toBeNull();
    rerender(<AgentStatus status="working" isLive />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('emits the theming class', () => {
    const {container} = render(<AgentStatus status="idle" className="extra" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('solo-agent-status');
    expect(root.className).toContain('extra');
  });
});
