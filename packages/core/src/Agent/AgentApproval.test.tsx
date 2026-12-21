import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AgentApproval} from './AgentApproval';

describe('AgentApproval', () => {
  it('is a group named by its title, with the eyebrow and details', () => {
    render(
      <AgentApproval
        title="Book 2 seats for SAR 640"
        details={[{label: 'Seats', value: 'Row B, 14–15'}]}
        agentName="Booking agent"
      />,
    );
    expect(screen.getByRole('group', {name: 'Book 2 seats for SAR 640'})).toBeInTheDocument();
    expect(screen.getByText('Approval needed')).toBeInTheDocument();
    expect(screen.getByText('Seats')).toBeInTheDocument();
    expect(screen.getByText('Row B, 14–15')).toBeInTheDocument();
    expect(screen.getByText('Booking agent')).toBeInTheDocument();
  });

  it('calls onAllow with the always-allow choice and onDeny', async () => {
    const onAllow = vi.fn();
    const onDeny = vi.fn();
    render(<AgentApproval title="Send email" canAlwaysAllow onAllow={onAllow} onDeny={onDeny} />);
    await userEvent.click(screen.getByRole('button', {name: 'Allow'}));
    expect(onAllow).toHaveBeenLastCalledWith({always: false});
    await userEvent.click(screen.getByRole('checkbox', {name: 'Always allow this action'}));
    await userEvent.click(screen.getByRole('button', {name: 'Allow'}));
    expect(onAllow).toHaveBeenLastCalledWith({always: true});
    await userEvent.click(screen.getByRole('button', {name: 'Deny'}));
    expect(onDeny).toHaveBeenCalledTimes(1);
  });

  it('shows Edit only when onEdit is given, and custom labels', async () => {
    const onEdit = vi.fn();
    const {rerender} = render(<AgentApproval title="Refund" />);
    expect(screen.queryByRole('button', {name: 'Edit'})).toBeNull();
    rerender(<AgentApproval title="Refund" onEdit={onEdit} allowLabel="Refund SAR 120" denyLabel="Not now" />);
    await userEvent.click(screen.getByRole('button', {name: 'Edit'}));
    expect(onEdit).toHaveBeenCalled();
    expect(screen.getByRole('button', {name: 'Refund SAR 120'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Not now'})).toBeInTheDocument();
  });

  it('shows the translated risk badge', () => {
    render(<AgentApproval title="Delete 40 files" risk="high" />);
    expect(screen.getByText('High risk')).toBeInTheDocument();
  });

  it('shows a countdown when expiresAt is set', () => {
    render(<AgentApproval title="Hold seats" expiresAt={Date.now() + 120_000} />);
    expect(screen.getByText('Expires in')).toBeInTheDocument();
  });

  it.each([
    ['allowed', 'Allowed'],
    ['denied', 'Denied'],
    ['expired', 'Expired, nothing was done'],
  ] as const)('collapses to an outcome line when %s', (status, text) => {
    render(<AgentApproval title="Book seats" status={status} onAllow={() => {}} />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('group', {name: 'Book seats'})).toHaveAttribute('data-status', status);
  });

  it('emits the theming class', () => {
    render(<AgentApproval title="X" risk="low" className="extra" />);
    const root = screen.getByRole('group');
    expect(root.className).toContain('solo-agent-approval');
    expect(root.className).toContain('extra');
    expect(root).toHaveAttribute('data-risk', 'low');
  });
});
