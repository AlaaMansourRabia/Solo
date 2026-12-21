import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AgentHandoff} from './AgentHandoff';

const to = {name: 'Huda Saleh', role: 'Billing specialist'};
const from = {name: 'Rafiq', role: 'Support assistant'};

describe('AgentHandoff', () => {
  it('names the group with the person heading', () => {
    render(<AgentHandoff to={to} />);
    expect(screen.getByRole('group', {name: 'Handing over to Huda Saleh'})).toBeInTheDocument();
    expect(screen.getByText('Billing specialist')).toBeInTheDocument();
  });

  it('uses the agent heading for kind="agent"', () => {
    render(<AgentHandoff to={{name: 'Billing agent'}} kind="agent" />);
    expect(screen.getByRole('heading', {name: 'Passing to Billing agent'})).toBeInTheDocument();
  });

  it('shows both parties', () => {
    render(<AgentHandoff to={to} from={from} />);
    const group = screen.getByRole('group');
    expect(group).toHaveTextContent('Rafiq');
    expect(group).toHaveTextContent('Support assistant');
    expect(group).toHaveTextContent('Huda Saleh');
  });

  it('shows each status', () => {
    const labels = {requested: 'Requested', connecting: 'Connecting', connected: 'Connected', declined: 'Not available'} as const;
    for (const [status, text] of Object.entries(labels)) {
      const {unmount} = render(<AgentHandoff to={to} status={status as keyof typeof labels} />);
      expect(screen.getByRole('status')).toHaveTextContent(text);
      unmount();
    }
  });

  it('renders reason and summary', () => {
    render(<AgentHandoff to={to} reason="Refunds need a person." summary="Double charge on order 4821." />);
    expect(screen.getByText('Refunds need a person.')).toBeInTheDocument();
    expect(screen.getByText('What they will see')).toBeInTheDocument();
    expect(screen.getByText('Double charge on order 4821.')).toBeInTheDocument();
  });

  it('offers Cancel only while requested or connecting', async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();
    const {rerender} = render(<AgentHandoff to={to} status="connecting" onCancel={onCancel} />);
    await user.click(screen.getByRole('button', {name: 'Cancel handoff'}));
    expect(onCancel).toHaveBeenCalledTimes(1);
    rerender(<AgentHandoff to={to} status="connected" onCancel={onCancel} />);
    expect(screen.queryByRole('button', {name: 'Cancel handoff'})).toBeNull();
  });

  it('renders custom actions and theming attributes', () => {
    const {container} = render(<AgentHandoff to={to} kind="agent" status="connected" actions={<button type="button">Stay</button>} />);
    expect(screen.getByRole('button', {name: 'Stay'})).toBeInTheDocument();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('solo-agent-handoff');
    expect(root).toHaveAttribute('data-kind', 'agent');
    expect(root).toHaveAttribute('data-status', 'connected');
  });
});
