import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AgentCheckpoint} from './AgentCheckpoint';

describe('AgentCheckpoint', () => {
  it('is a group named by its label', () => {
    render(<AgentCheckpoint description="Before booking seats" />);
    expect(screen.getByRole('group', {name: 'Checkpoint'})).toBeInTheDocument();
    expect(screen.getByText('Before booking seats')).toBeInTheDocument();
  });

  it('uses a custom label and time', () => {
    render(<AgentCheckpoint label="Draft saved" time="10:42" />);
    expect(screen.getByRole('group', {name: 'Draft saved'})).toBeInTheDocument();
    expect(screen.getByText('10:42')).toBeInTheDocument();
  });

  it('has no Restore button without onRestore', () => {
    render(<AgentCheckpoint />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('calls onRestore', async () => {
    const onRestore = vi.fn();
    const user = userEvent.setup();
    render(<AgentCheckpoint onRestore={onRestore} />);
    await user.click(screen.getByRole('button', {name: 'Restore'}));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });

  it('shows the restored confirmation instead of the button', () => {
    render(<AgentCheckpoint onRestore={() => {}} isRestored />);
    expect(screen.queryByRole('button', {name: 'Restore'})).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Restored to this point');
  });

  it('emits the theming class', () => {
    const {container} = render(<AgentCheckpoint isRestored />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('solo-agent-checkpoint');
    expect(root).toHaveAttribute('data-restored', 'true');
  });
});
