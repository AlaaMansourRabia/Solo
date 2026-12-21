import {describe, it, expect} from 'vitest';
import {act, renderHook} from '@testing-library/react';
import {useAgentRun} from './useAgentRun';

const steps = [
  {key: 'a', title: 'Find seats'},
  {key: 'b', title: 'Pay'},
];

describe('useAgentRun', () => {
  it('starts idle with the initial plan and activity', () => {
    const {result} = renderHook(() => useAgentRun({initialSteps: steps, initialEvents: [{key: 'e', title: 'Asked'}]}));
    expect(result.current.status).toBe('idle');
    expect(result.current.steps).toHaveLength(2);
    expect(result.current.events).toHaveLength(1);
    expect(result.current.pendingApproval).toBeNull();
  });

  it('updates steps and events', () => {
    const {result} = renderHook(() => useAgentRun({initialSteps: steps}));
    act(() => {
      result.current.updateStep('a', {status: 'done'});
      result.current.addEvent({key: 'x', title: 'Searching', status: 'running'});
      result.current.updateEvent('x', {status: 'done'});
      result.current.setStatus('working');
    });
    expect(result.current.steps[0].status).toBe('done');
    expect(result.current.events[0].status).toBe('done');
    expect(result.current.status).toBe('working');
    act(() => result.current.setSteps([steps[1]]));
    expect(result.current.steps.map(s => s.key)).toEqual(['b']);
  });

  it('awaits an approval decision', async () => {
    const {result} = renderHook(() => useAgentRun());
    let decision: Promise<string> | undefined;
    act(() => {
      decision = result.current.requestApproval({title: 'Pay SAR 640', risk: 'medium'});
    });
    expect(result.current.status).toBe('waiting');
    expect(result.current.pendingApproval?.title).toBe('Pay SAR 640');
    expect(result.current.pendingApproval?.key).toBeTruthy();
    act(() => result.current.resolveApproval('allowed'));
    await expect(decision).resolves.toBe('allowed');
    expect(result.current.pendingApproval).toBeNull();
    expect(result.current.status).toBe('working');
  });

  it('pauses when an approval is denied', async () => {
    const {result} = renderHook(() => useAgentRun());
    let decision: Promise<string> | undefined;
    act(() => {
      decision = result.current.requestApproval({title: 'Send'});
    });
    act(() => result.current.resolveApproval('denied'));
    await expect(decision).resolves.toBe('denied');
    expect(result.current.status).toBe('paused');
  });

  it('restores a checkpoint and drops later ones', () => {
    const {result} = renderHook(() => useAgentRun({initialSteps: steps}));
    let first = '';
    act(() => {
      result.current.updateStep('a', {status: 'done'});
    });
    act(() => {
      first = result.current.createCheckpoint('Before payment');
    });
    act(() => {
      result.current.updateStep('b', {status: 'failed'});
      result.current.addEvent({key: 'err', kind: 'error', title: 'Declined'});
    });
    act(() => {
      result.current.createCheckpoint('After failure');
    });
    expect(result.current.checkpoints).toHaveLength(2);
    act(() => result.current.restoreCheckpoint(first));
    expect(result.current.steps.map(s => s.status)).toEqual(['done', undefined]);
    expect(result.current.events).toHaveLength(0);
    expect(result.current.checkpoints.map(c => c.label)).toEqual(['Before payment']);
    expect(result.current.status).toBe('paused');
  });

  it('denies a pending approval on restore and reset', async () => {
    const {result} = renderHook(() => useAgentRun({initialSteps: steps}));
    let decision: Promise<string> | undefined;
    act(() => {
      decision = result.current.requestApproval({title: 'Pay'});
    });
    act(() => result.current.reset());
    await expect(decision).resolves.toBe('denied');
    expect(result.current.status).toBe('idle');
    expect(result.current.pendingApproval).toBeNull();
    expect(result.current.steps).toHaveLength(2);
  });

  it('includes a change made in the same tick in a checkpoint', () => {
    const {result} = renderHook(() => useAgentRun());
    let key = '';
    act(() => {
      result.current.addEvent({key: 'cp', kind: 'checkpoint', title: 'Before payment'});
      key = result.current.createCheckpoint('Before payment');
      result.current.addEvent({key: 'after', title: 'Paid'});
    });
    expect(result.current.events).toHaveLength(2);
    act(() => result.current.restoreCheckpoint(key));
    expect(result.current.events.map(e => e.key)).toEqual(['cp']);
  });
});
