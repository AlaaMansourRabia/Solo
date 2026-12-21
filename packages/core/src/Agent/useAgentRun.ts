'use client';

/**
 * @file useAgentRun.ts
 * @input Uses React state and refs; types from AgentPlanStep, AgentRunTimeline, AgentApproval, AgentStatus
 * @output Exports useAgentRun and its option, return, approval and checkpoint types
 * @position Agent hook — state container that wires a real or scripted agent to the Agent components
 *
 * SYNC: When modified, update /packages/core/src/Agent/useAgentRun.doc.mjs and useAgentRun.test.tsx
 */

import {useCallback, useMemo, useRef, useState} from 'react';
import type {AgentApprovalProps} from './AgentApproval';
import type {AgentPlanStepItem} from './AgentPlanStep';
import type {AgentRunEvent} from './AgentRunTimeline';
import type {AgentStatusValue} from './AgentStatus';

/** What the agent asks permission for; spread it into AgentApproval. */
export type AgentApprovalRequest = Pick<
  AgentApprovalProps,
  'title' | 'description' | 'details' | 'risk' | 'agentName'
> & {
  /** Stable id; generated when omitted. */
  key?: string;
};

export type AgentApprovalDecision = 'allowed' | 'denied';

/** A restore point: the plan and the activity as they were. */
export interface AgentRunCheckpoint {
  key: string;
  label: string;
  /** Epoch milliseconds. */
  createdAt: number;
}

export interface UseAgentRunOptions {
  /** The plan to start from. */
  initialSteps?: AgentPlanStepItem[];
  /** Activity to start from. */
  initialEvents?: AgentRunEvent[];
}

export interface UseAgentRunReturn {
  steps: AgentPlanStepItem[];
  events: AgentRunEvent[];
  status: AgentStatusValue;
  setStatus: (status: AgentStatusValue) => void;
  setSteps: (steps: AgentPlanStepItem[]) => void;
  updateStep: (key: string, patch: Partial<Omit<AgentPlanStepItem, 'key'>>) => void;
  addEvent: (event: AgentRunEvent) => void;
  updateEvent: (key: string, patch: Partial<Omit<AgentRunEvent, 'key'>>) => void;
  pendingApproval: (AgentApprovalRequest & {key: string}) | null;
  requestApproval: (request: AgentApprovalRequest) => Promise<AgentApprovalDecision>;
  resolveApproval: (decision: AgentApprovalDecision) => void;
  checkpoints: AgentRunCheckpoint[];
  createCheckpoint: (label: string) => string;
  restoreCheckpoint: (key: string) => void;
  reset: () => void;
}

let counter = 0;
const nextKey = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

/**
 * State for one agent run: the plan, the activity, the overall status, the
 * approval the agent is waiting on, and checkpoints to restore. Feed its
 * values to AgentPlan, AgentRunTimeline, AgentApproval and AgentStatus; call
 * its setters from your agent loop (or a script, for prototypes).
 *
 * requestApproval returns a promise that settles when a person decides, so
 * an async agent loop can simply `await` it. While a request is pending the
 * status is `waiting`; allowing it sets `working`, denying it sets `paused`.
 */
export function useAgentRun(options: UseAgentRunOptions = {}): UseAgentRunReturn {
  const initial = useRef(options);
  const [steps, setStepsState] = useState<AgentPlanStepItem[]>(() => options.initialSteps ?? []);
  const [events, setEvents] = useState<AgentRunEvent[]>(() => options.initialEvents ?? []);
  const [status, setStatus] = useState<AgentStatusValue>('idle');
  const [pendingApproval, setPendingApproval] = useState<(AgentApprovalRequest & {key: string}) | null>(null);
  const [checkpoints, setCheckpoints] = useState<AgentRunCheckpoint[]>([]);

  const resolver = useRef<((d: AgentApprovalDecision) => void) | null>(null);
  const snapshots = useRef(new Map<string, {steps: AgentPlanStepItem[]; events: AgentRunEvent[]}>());
  // Mirrors of the latest state, so createCheckpoint can snapshot synchronously.
  const latest = useRef({steps, events});

  // Every change is computed from `latest` synchronously (not in a setState
  // updater, which React may run later), so a checkpoint taken right after a
  // change includes it.
  const commitSteps = useCallback((next: AgentPlanStepItem[]) => {
    latest.current = {...latest.current, steps: next};
    setStepsState(next);
  }, []);

  const commitEvents = useCallback((next: AgentRunEvent[]) => {
    latest.current = {...latest.current, events: next};
    setEvents(next);
  }, []);

  const setSteps = commitSteps;

  const updateStep = useCallback(
    (key: string, patch: Partial<Omit<AgentPlanStepItem, 'key'>>) =>
      commitSteps(latest.current.steps.map(s => (s.key === key ? {...s, ...patch} : s))),
    [commitSteps],
  );

  const addEvent = useCallback(
    (event: AgentRunEvent) => commitEvents([...latest.current.events, event]),
    [commitEvents],
  );

  const updateEvent = useCallback(
    (key: string, patch: Partial<Omit<AgentRunEvent, 'key'>>) =>
      commitEvents(latest.current.events.map(e => (e.key === key ? {...e, ...patch} : e))),
    [commitEvents],
  );

  const settle = useCallback((decision: AgentApprovalDecision) => {
    const resolve = resolver.current;
    resolver.current = null;
    setPendingApproval(null);
    setStatus(decision === 'allowed' ? 'working' : 'paused');
    resolve?.(decision);
  }, []);

  const requestApproval = useCallback(
    (request: AgentApprovalRequest) => {
      // A new request supersedes an unanswered one, which counts as denied.
      resolver.current?.('denied');
      return new Promise<AgentApprovalDecision>(resolve => {
        resolver.current = resolve;
        setPendingApproval({...request, key: request.key ?? nextKey('approval')});
        setStatus('waiting');
      });
    },
    [],
  );

  const createCheckpoint = useCallback((label: string) => {
    const key = nextKey('checkpoint');
    snapshots.current.set(key, {steps: latest.current.steps, events: latest.current.events});
    setCheckpoints(prev => [...prev, {key, label, createdAt: Date.now()}]);
    return key;
  }, []);

  const restoreCheckpoint = useCallback((key: string) => {
    const snap = snapshots.current.get(key);
    if (!snap) return;
    resolver.current?.('denied');
    resolver.current = null;
    setPendingApproval(null);
    latest.current = {steps: snap.steps, events: snap.events};
    setStepsState(snap.steps);
    setEvents(snap.events);
    setStatus('paused');
    // Checkpoints made after this one no longer describe reachable states.
    setCheckpoints(prev => {
      const i = prev.findIndex(c => c.key === key);
      const kept = i === -1 ? prev : prev.slice(0, i + 1);
      for (const c of prev.slice(i + 1)) snapshots.current.delete(c.key);
      return kept;
    });
  }, []);

  const reset = useCallback(() => {
    resolver.current?.('denied');
    resolver.current = null;
    snapshots.current.clear();
    const s = initial.current.initialSteps ?? [];
    const e = initial.current.initialEvents ?? [];
    latest.current = {steps: s, events: e};
    setStepsState(s);
    setEvents(e);
    setStatus('idle');
    setPendingApproval(null);
    setCheckpoints([]);
  }, []);

  return useMemo(
    () => ({
      steps,
      events,
      status,
      setStatus,
      setSteps,
      updateStep,
      addEvent,
      updateEvent,
      pendingApproval,
      requestApproval,
      resolveApproval: settle,
      checkpoints,
      createCheckpoint,
      restoreCheckpoint,
      reset,
    }),
    [steps, events, status, setSteps, updateStep, addEvent, updateEvent, pendingApproval, requestApproval, settle, checkpoints, createCheckpoint, restoreCheckpoint, reset],
  );
}
