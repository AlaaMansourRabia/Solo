import type {Meta, StoryObj} from '@storybook/react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AgentApproval,
  AgentPlan,
  AgentRunTimeline,
  AgentStatus,
  useAgentRun,
  type AgentApprovalStatus,
  type AgentPlanStepItem,
  type UseAgentRunReturn,
} from '@solo/core/Agent';
import {Button} from '@solo/core/Button';

const meta: Meta = {
  title: 'Agent/useAgentRun',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'useAgentRun keeps the state of one agent run: the plan, the activity, the overall status, the approval it waits on and checkpoints. This story scripts a whole run with it and wires every Agent component to it.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const PLAN: AgentPlanStepItem[] = [
  {key: 'find', title: 'Find 2 seats together under SAR 400 each'},
  {key: 'compare', title: 'Compare the view from the 3 best pairs'},
  {key: 'hold', title: 'Hold the best pair for 10 minutes'},
  {key: 'pay', title: 'Pay with Visa •• 4821'},
  {key: 'send', title: 'Send the tickets to your email'},
];

class Cancelled extends Error {}

const clock = () =>
  new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', second: '2-digit'});

/**
 * The agent: an async script that drives the run through the hook, exactly
 * as a real agent loop would (steps, events, an awaited approval).
 */
async function bookSeats(
  run: UseAgentRunReturn,
  sleep: (ms: number) => Promise<void>,
  from: 'start' | 'pay',
  has: (key: string) => boolean,
) {
  const step = async (key: string, eventTitle: string, ms: number, done: string, duration: string, kind: 'tool' | 'step' = 'tool') => {
    // Steps a person removed from the plan are not run.
    if (!has(key)) return;
    run.updateStep(key, {status: 'running'});
    run.addEvent({key: `${key}-ev`, kind, title: eventTitle, status: 'running', time: clock()});
    await sleep(ms);
    run.updateStep(key, {status: 'done', duration});
    run.updateEvent(`${key}-ev`, {title: done, status: 'done'});
  };

  if (from === 'start') {
    run.setStatus('thinking');
    run.addEvent({key: 'ask', kind: 'message', actor: 'You', title: 'Book 2 seats together for Saturday, under SAR 400 each', time: clock()});
    await sleep(1100);
    run.setStatus('working');
    await step('find', 'Searching the Harbour Hall seat map', 1500, 'Found 38 pairs under SAR 400', '1.5s');
    await step('compare', 'Comparing the view from the 3 best pairs', 1700, 'Row B, 14–15 has the most centred view', '1.7s');
    await step('hold', 'Holding B14 and B15', 1000, 'Held B14 and B15 until 8:10 PM', '1.0s', 'step');
    run.addEvent({key: 'cp', kind: 'checkpoint', title: 'Checkpoint: before payment', time: clock()});
    run.createCheckpoint('Before payment');
    await sleep(500);
  }

  run.updateStep('pay', {status: 'waiting'});
  run.addEvent({key: 'approval', kind: 'approval', title: 'Waiting for your approval to pay SAR 640', status: 'waiting', time: clock()});
  const decision = await run.requestApproval({
    agentName: 'Booking agent',
    title: 'Book 2 seats for SAR 640',
    description: 'Seats B14 and B15 are held for you for 10 minutes.',
    details: [
      {label: 'Event', value: 'Harbour Strings · Sat 9 Jan, 8:00 PM'},
      {label: 'Seats', value: 'Row B, 14–15 · centre view'},
      {label: 'Card', value: 'Visa •• 4821'},
    ],
    risk: 'medium',
  });
  await sleep(0); // lets a restore that settled the request cancel us first

  if (decision === 'denied') {
    run.updateEvent('approval', {title: 'You denied the payment', status: 'done', actor: 'You'});
    run.updateStep('pay', {status: 'skipped'});
    run.updateStep('send', {status: 'skipped'});
    run.addEvent({key: 'release', kind: 'step', title: 'Released seats B14 and B15', time: clock()});
    return;
  }
  run.updateEvent('approval', {title: 'You allowed the payment', status: 'done', actor: 'You'});
  await step('pay', 'Paying SAR 640 with Visa •• 4821', 1400, 'Paid SAR 640 · booking HS-20931', '1.4s');
  await step('send', 'Sending the tickets', 900, 'Sent 2 tickets to sara@example.com', '0.9s', 'step');
  run.setStatus('done');
}

function useScript(run: UseAgentRunReturn) {
  const runId = useRef(0);
  const latestSteps = useRef(run.steps);
  latestSteps.current = run.steps;
  const [isRunning, setIsRunning] = useState(false);

  const cancel = useCallback(() => {
    runId.current++;
    setIsRunning(false);
  }, []);

  const start = useCallback(
    (from: 'start' | 'pay') => {
      const id = ++runId.current;
      const sleep = (ms: number) =>
        new Promise<void>((resolve, reject) =>
          setTimeout(() => (runId.current === id ? resolve() : reject(new Cancelled())), ms),
        );
      setIsRunning(true);
      bookSeats(run, sleep, from, key => latestSteps.current.some(s => s.key === key))
        .catch(e => {
          if (!(e instanceof Cancelled)) throw e;
        })
        .finally(() => {
          if (runId.current === id) setIsRunning(false);
        });
    },
    [run],
  );

  useEffect(() => cancel, [cancel]);
  return {start, cancel, isRunning};
}

const panel: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  padding: 16,
  borderRadius: 'var(--radius-container)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-background-card)',
};

const heading: React.CSSProperties = {
  margin: 0,
  font: 'inherit',
  fontWeight: 600,
  fontSize: 'var(--text-label-size)',
  color: 'var(--color-text-primary)',
};

/**
 * A whole run, scripted: the agent plans, works, stops for your approval,
 * and finishes or releases the seats. Restore the checkpoint to go back to
 * the moment before payment and decide again.
 */
export const BookingRun: Story = {
  render: function BookingRun() {
    const run = useAgentRun({initialSteps: PLAN});
    const {start, cancel, isRunning} = useScript(run);
    const [lastDecision, setLastDecision] = useState<{title: string; status: AgentApprovalStatus} | null>(null);
    const checkpoint = run.checkpoints[run.checkpoints.length - 1];
    const hasStarted = run.events.length > 0;

    const decide = (status: 'allowed' | 'denied') => {
      setLastDecision({title: 'Book 2 seats for SAR 640', status});
      run.resolveApproval(status);
    };

    const steps = run.steps.map(s =>
      s.key === 'pay' && (run.pendingApproval || lastDecision)
        ? {
            ...s,
            detail: run.pendingApproval ? (
              <AgentApproval
                {...run.pendingApproval}
                allowLabel="Book seats"
                onAllow={() => decide('allowed')}
                onDeny={() => decide('denied')}
              />
            ) : lastDecision ? (
              <AgentApproval title={lastDecision.title} status={lastDecision.status} />
            ) : undefined,
          }
        : s,
    );

    return (
      <div style={{padding: 24, display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)', alignItems: 'start', maxWidth: 1040, margin: '0 auto'}}>
        <div style={{gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 4, marginInlineEnd: 'auto'}}>
            <h2 style={{...heading, fontSize: 'var(--text-large-size)'}}>Booking agent</h2>
            <AgentStatus status={run.status} isLive />
          </div>
          {checkpoint && (
            <Button
              size="sm"
              variant="secondary"
              label={`Restore “${checkpoint.label}”`}
              onClick={() => {
                cancel();
                setLastDecision(null);
                run.restoreCheckpoint(checkpoint.key);
              }}
            />
          )}
          {run.status === 'paused' && checkpoint && !isRunning && !lastDecision && (
            <Button size="sm" variant="secondary" label="Resume from checkpoint" onClick={() => start('pay')} />
          )}
          <Button
            size="sm"
            variant="ghost"
            label="Reset"
            onClick={() => {
              cancel();
              setLastDecision(null);
              run.reset();
            }}
          />
          <Button
            size="sm"
            variant="primary"
            label={hasStarted ? 'Run again' : 'Start run'}
            isDisabled={isRunning}
            onClick={() => {
              setLastDecision(null);
              // Keep a person's edits on the first run; start over after that.
              if (hasStarted) run.reset();
              start('start');
            }}
          />
        </div>
        <AgentPlan
          title="Book 2 seats for Saturday's concert"
          steps={steps}
          isEditable={!hasStarted}
          onStepsChange={run.setSteps}
        />
        <div style={panel}>
          <h3 style={heading}>Activity</h3>
          <AgentRunTimeline
            events={run.events}
            isLive
            emptyState="Start the run to see what the agent does."
          />
        </div>
      </div>
    );
  },
};
