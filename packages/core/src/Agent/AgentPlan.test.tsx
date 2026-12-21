import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AgentPlan} from './AgentPlan';
import {AgentPlanStep, type AgentPlanStepItem} from './AgentPlanStep';

const STEPS: AgentPlanStepItem[] = [
  {key: 'find', title: 'Find 2 seats together', status: 'done', duration: '1.2s'},
  {key: 'hold', title: 'Hold the seats', status: 'running'},
  {key: 'pay', title: 'Pay with the saved card', status: 'pending'},
];

describe('AgentPlan', () => {
  it('renders a labelled section with an ordered list of steps', () => {
    render(<AgentPlan title="Booking plan" steps={STEPS} />);
    expect(screen.getByRole('region', {name: 'Booking plan'})).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('defaults the title to the translated "Plan"', () => {
    render(<AgentPlan steps={STEPS} />);
    expect(screen.getByRole('heading', {name: 'Plan'})).toBeInTheDocument();
  });

  it('shows progress counting done and skipped steps', () => {
    render(<AgentPlan steps={[...STEPS, {key: 'x', title: 'Email', status: 'skipped'}]} />);
    expect(screen.getAllByText('2 of 4 steps done').length).toBeGreaterThan(0);
  });

  it('marks the running step as current and exposes statuses to screen readers', () => {
    render(<AgentPlan steps={STEPS} />);
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(items[0]).toHaveTextContent('(Done)');
    expect(items[1]).toHaveTextContent('(In progress)');
    expect(items[2]).toHaveTextContent('3');
  });

  it('renders step detail and duration', () => {
    render(<AgentPlan steps={[{key: 'a', title: 'Pay', status: 'waiting', detail: <p>Approve?</p>, duration: '3s'}]} />);
    expect(screen.getByText('Approve?')).toBeInTheDocument();
    expect(screen.getByText('3s')).toBeInTheDocument();
  });

  it('reorders and removes steps when editable', async () => {
    const onStepsChange = vi.fn();
    render(<AgentPlan steps={STEPS} isEditable onStepsChange={onStepsChange} />);
    expect(screen.getByRole('button', {name: 'Move up: Find 2 seats together'})).toBeDisabled();
    expect(screen.getByRole('button', {name: 'Move down: Pay with the saved card'})).toBeDisabled();

    await userEvent.click(screen.getByRole('button', {name: 'Move down: Find 2 seats together'}));
    expect(onStepsChange.mock.lastCall?.[0].map((s: AgentPlanStepItem) => s.key)).toEqual(['hold', 'find', 'pay']);

    await userEvent.click(screen.getByRole('button', {name: 'Remove step: Hold the seats'}));
    expect(onStepsChange.mock.lastCall?.[0].map((s: AgentPlanStepItem) => s.key)).toEqual(['find', 'pay']);
  });

  it('uses titleText for edit button names when the title is not text', () => {
    render(
      <AgentPlan
        isEditable
        onStepsChange={() => {}}
        steps={[{key: 'a', title: <strong>Refund</strong>, titleText: 'Refund order'}]}
      />,
    );
    expect(screen.getByRole('button', {name: 'Remove step: Refund order'})).toBeInTheDocument();
  });

  it('shows no edit buttons when not editable', () => {
    render(<AgentPlan steps={STEPS} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('collapses and expands when collapsible', async () => {
    render(<AgentPlan steps={STEPS} isCollapsible defaultIsExpanded={false} actions={<button>Run</button>} />);
    const toggle = screen.getByRole('button', {name: 'Plan'});
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('button', {name: 'Run'})).toBeInTheDocument();
  });

  it('emits theming classes', () => {
    const {container} = render(<AgentPlan steps={STEPS} className="extra" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('solo-agent-plan');
    expect(root.className).toContain('extra');
    expect(container.querySelector('.solo-agent-plan-step')).toHaveAttribute('data-status', 'done');
  });
});

describe('AgentPlanStep', () => {
  it('renders on its own inside an ordered list', () => {
    render(
      <ol>
        <AgentPlanStep index={0} title="Check stock" status="failed" description="Supplier API timed out" />
      </ol>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('Check stock');
    expect(screen.getByText('Supplier API timed out')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('(Failed)');
  });

  it('shows disabled edit buttons for missing callbacks', () => {
    render(
      <ol>
        <AgentPlanStep index={0} title="Check stock" onRemove={() => {}} />
      </ol>,
    );
    expect(screen.getByRole('button', {name: 'Move up: Check stock'})).toBeDisabled();
    expect(screen.getByRole('button', {name: 'Remove step: Check stock'})).toBeEnabled();
  });
});
