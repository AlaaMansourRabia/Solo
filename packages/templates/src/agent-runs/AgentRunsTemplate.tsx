'use client';

/**
 * Agent Runs — mission control for a team's background AI agents at a
 * school-transport operator. The ops lead keeps it open all day to see what
 * every agent is doing, which runs need a person, and how each run went.
 *
 * What picks this template over the other dashboards: the rows are not
 * metrics, they are *work in progress* done by agents. The page is built
 * around one question, "what needs me?": the Needs-you queue (approvals and a
 * handoff) sits above the runs table, and its count is a KPI. `dashboard`
 * covers broad analytics, `dashboard-alert-rail` service health with a triage
 * rail, `agent-workspace` one conversation with one agent.
 *
 * Frame (AppShell):
 *   side nav  product, sections, Needs-you count on "Approvals"
 *   top nav   search (filters the runs table), notifications, account
 *   header    title + live stamp
 *   content   KPI tiles (runs today with an hourly bar chart, needs you,
 *             success rate, average run time)
 *             Needs you: AgentApproval cards + an AgentHandoff
 *             Runs table (AgentStatus per row) — selecting a row opens
 *   end       run detail panel (≥ 1180px) or a full-screen Dialog (narrower):
 *             AgentStatus, Confidence, AgentPlan, AgentRunTimeline
 *
 * Everything is scripted: allowing or denying an approval updates its run row
 * and the Needs-you count; the handoff connects on its own; one run (the
 * weekly inspection report) advances step by step on a timer. Every timer is
 * cleared on unmount.
 *
 * ## Extending this template
 *
 * **One source of truth per run.** The table row, the detail panel and the
 * queue all read the same `RunState` map keyed by run id. Wire it to your
 * agent backend by replacing `useScriptedRuns` with a subscription that
 * patches that map; the KPI tiles are derived from it, so they can never
 * disagree with the table.
 *
 * **Approvals resolve, they don't disappear.** A resolved AgentApproval
 * collapses to a one-line outcome and stays in the queue until the next
 * refresh, so the person sees what they just decided.
 *
 * **Only the run in focus is live.** `AgentStatus isLive` and
 * `AgentRunTimeline isLive` are set in the detail panel only; a table of live
 * regions would talk over itself.
 */

import {useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {AppShell} from '@solo/core/AppShell';
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from '@solo/core/SideNav';
import {TopNav} from '@solo/core/TopNav';
import {NavIcon} from '@solo/core/NavIcon';
import {
  VStack,
  HStack,
  StackItem,
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutPanel,
} from '@solo/core/Layout';
import {Grid} from '@solo/core/Grid';
import {useMediaQuery} from '@solo/core/hooks';
import {Text, Heading} from '@solo/core/Text';
import {Card} from '@solo/core/Card';
import {Badge} from '@solo/core/Badge';
import {Button} from '@solo/core/Button';
import {Avatar} from '@solo/core/Avatar';
import {Icon} from '@solo/core/Icon';
import {Divider} from '@solo/core/Divider';
import {ProgressBar} from '@solo/core/ProgressBar';
import {StatusDot} from '@solo/core/StatusDot';
import {TextInput} from '@solo/core/TextInput';
import {Dialog, DialogHeader} from '@solo/core/Dialog';
import {Table, proportional, pixel} from '@solo/core/Table';
import type {TableColumn, TablePlugin} from '@solo/core/Table';
import {
  AgentApproval,
  AgentHandoff,
  AgentPlan,
  AgentRunTimeline,
  AgentStatus,
  Confidence,
  type AgentApprovalStatus,
  type AgentHandoffStatus,
  type AgentPlanStepItem,
  type AgentRunEvent,
  type AgentStatusValue,
  type ConfidenceLevel,
} from '@solo/core/Agent';
import {Chart, ChartAxis, bar} from '@solo/charts';
import {
  BellIcon,
  BoltIcon,
  CheckBadgeIcon,
  ClockIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  DocumentTextIcon,
  HandRaisedIcon,
  MagnifyingGlassIcon,
  QueueListIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline';

// ============= TYPES =============

interface Run {
  [key: string]: unknown;
  id: string;
  agent: string;
  task: string;
  trigger: string;
  started: string;
  duration: string;
  owner: string;
}

interface RunState {
  status: AgentStatusValue;
  /** Row-level phrase shown next to the status mark ("Waiting for approval"). */
  label?: string;
}

interface Approval {
  id: string;
  runId: string;
  title: string;
  description: string;
  risk: 'low' | 'medium' | 'high';
  agentName: string;
  details: {label: string; value: string}[];
  /** Minutes until the request expires, from mount. */
  expiresInMin: number;
  canAlwaysAllow?: boolean;
  allowed: RunState;
  denied: RunState;
}

interface RunDetail {
  steps: AgentPlanStepItem[];
  events: AgentRunEvent[];
  confidence?: {level: ConfidenceLevel; value: number; reason: string};
}

// ============= DATA =============

const ORG = 'Masar Ops';

const RUNS: Run[] = [
  {id: 'R-2041', agent: 'Route planner', task: 'Re-plan Route 14 around the Olaya road closure', trigger: 'Traffic alert', started: '07:12', duration: '2m 40s', owner: 'Dana Saleh'},
  {id: 'R-2040', agent: 'Fleet inspector', task: 'Compile the weekly inspection report for 38 buses', trigger: 'Schedule · Sun 06:00', started: '07:05', duration: '6m 05s', owner: 'Omar Haddad'},
  {id: 'R-2039', agent: 'Parent notifier', task: 'Tell parents on Route 14 about the delay', trigger: 'Route planner', started: '07:04', duration: '1m 10s', owner: 'Dana Saleh'},
  {id: 'R-2037', agent: 'Incident triage', task: 'Triage harsh braking on bus 27', trigger: 'Telematics event', started: '06:58', duration: '3m 22s', owner: 'Rana Habib'},
  {id: 'R-2038', agent: 'Invoice reconciler', task: 'Reconcile October fuel invoices', trigger: 'Manual', started: '06:40', duration: '11m 48s', owner: 'Layla Nasser'},
  {id: 'R-2036', agent: 'Invoice reconciler', task: 'Match 14 contractor invoices to trips', trigger: 'Schedule · Daily 06:30', started: '06:30', duration: '4m 02s', owner: 'Layla Nasser'},
  {id: 'R-2035', agent: 'Route planner', task: 'Build morning routes for 6 schools', trigger: 'Schedule · Daily 05:30', started: '05:30', duration: '3m 51s', owner: 'Dana Saleh'},
  {id: 'R-2034', agent: 'Fleet inspector', task: 'Tyre wear check at Depot North', trigger: 'Manual', started: '05:12', duration: '2m 18s', owner: 'Omar Haddad'},
  {id: 'R-2033', agent: 'Parent notifier', task: 'Send the weekly attendance summary', trigger: 'Schedule · Sun 05:00', started: '05:00', duration: '0m 44s', owner: 'Karim Mansour'},
];

const INITIAL_STATE: Record<string, RunState> = {
  'R-2041': {status: 'waiting', label: 'Waiting for approval'},
  'R-2040': {status: 'working', label: 'Checking inspection photos'},
  'R-2039': {status: 'waiting', label: 'Waiting for approval'},
  'R-2037': {status: 'waiting', label: 'Handing over to dispatch'},
  'R-2038': {status: 'done'},
  'R-2036': {status: 'error', label: '3 invoices had no matching trip'},
  'R-2035': {status: 'done'},
  'R-2034': {status: 'done'},
  'R-2033': {status: 'paused', label: 'Paused by Karim'},
};

const APPROVALS: Approval[] = [
  {
    id: 'A-118',
    runId: 'R-2039',
    title: 'Send a delay message to 212 parents',
    description: 'SMS and app notification: Route 14 is running about 12 minutes late this morning.',
    risk: 'high',
    agentName: 'Parent notifier',
    details: [
      {label: 'Recipients', value: '212 parents'},
      {label: 'Channels', value: 'SMS and app'},
      {label: 'Cost', value: 'SAR 31.80'},
    ],
    expiresInMin: 4,
    allowed: {status: 'done', label: 'Sent to 212 parents'},
    denied: {status: 'paused', label: 'Message not sent'},
  },
  {
    id: 'A-117',
    runId: 'R-2041',
    title: 'Switch Route 14 to the Al Nakheel detour',
    description: 'Adds 6 minutes and moves 3 stops by less than 200 m.',
    risk: 'medium',
    agentName: 'Route planner',
    details: [
      {label: 'Students affected', value: '41'},
      {label: 'Extra time', value: '6 min'},
      {label: 'Stops moved', value: '3'},
    ],
    expiresInMin: 9,
    canAlwaysAllow: true,
    allowed: {status: 'done', label: 'Detour applied'},
    denied: {status: 'paused', label: 'Detour rejected'},
  },
];

// Runs per hour today, for the KPI tile chart.
const RUNS_BY_HOUR = [
  {hour: '00', runs: 2},
  {hour: '02', runs: 1},
  {hour: '04', runs: 3},
  {hour: '05', runs: 9},
  {hour: '06', runs: 14},
  {hour: '07', runs: 17},
];
const RUNS_TODAY = RUNS_BY_HOUR.reduce((sum, h) => sum + h.runs, 0);

// The live run: the weekly inspection report advances one tick at a time.
const LIVE_RUN = 'R-2040';
const LIVE_STEPS: {key: string; title: string; working: string; event: string; detail?: string}[] = [
  {key: 'collect', title: 'Collect inspection forms', working: 'Collecting inspection forms', event: 'Collected 38 inspection forms'},
  {key: 'photos', title: 'Check inspection photos', working: 'Checking inspection photos', event: 'Checked 412 photos', detail: '2 photos were blurry and were matched to the inspector notes instead.'},
  {key: 'defects', title: 'Group defects by bus', working: 'Grouping defects by bus', event: 'Found 9 defects on 6 buses', detail: 'Bus 12: worn brake pads. Bus 27: cracked mirror. Bus 31: seat belt latch. 3 more minor defects.'},
  {key: 'draft', title: 'Draft the report', working: 'Drafting the report', event: 'Drafted a 4-page report'},
  {key: 'share', title: 'Share with the fleet manager', working: 'Sharing with the fleet manager', event: 'Shared with Omar Haddad'},
];
const LIVE_START_STEP = 1; // the first step is already done when the page opens
const LIVE_TICK_MS = 4000;

const DETAILS: Record<string, RunDetail> = {
  'R-2041': {
    steps: [
      {key: 'read', title: 'Read the traffic alert', status: 'done', duration: '4s'},
      {key: 'options', title: 'Compare 3 detours', status: 'done', duration: '1m 12s'},
      {key: 'approve', title: 'Get approval for the detour', status: 'waiting'},
      {key: 'apply', title: 'Update the route and driver app', status: 'pending'},
    ],
    events: [
      {key: 'e1', kind: 'message', title: 'Traffic alert: Olaya Street closed until 10:00', time: '07:12', actor: 'City feed'},
      {key: 'e2', kind: 'tool', title: 'Compared 3 detours', time: '07:13', detail: 'Al Nakheel: +6 min, 3 stops moved. King Fahd: +11 min. Takhassusi: +9 min, 5 stops moved.'},
      {key: 'e3', kind: 'checkpoint', title: 'Checkpoint before changing the route', time: '07:14'},
      {key: 'e4', kind: 'approval', status: 'waiting', title: 'Asked to switch to the Al Nakheel detour', time: '07:14'},
    ],
    confidence: {level: 'high', value: 0.88, reason: 'Two of the three detours were checked against today’s live traffic, and the chosen one keeps every stop within 200 m.'},
  },
  'R-2039': {
    steps: [
      {key: 'list', title: 'Find parents on Route 14', status: 'done', duration: '6s'},
      {key: 'draft', title: 'Write the message in Arabic and English', status: 'done', duration: '9s'},
      {key: 'approve', title: 'Get approval to send', status: 'waiting'},
      {key: 'send', title: 'Send by SMS and app', status: 'pending'},
    ],
    events: [
      {key: 'e1', kind: 'handoff', title: 'Started by the route planner', time: '07:04', actor: 'Route planner'},
      {key: 'e2', kind: 'tool', title: 'Found 212 parents', time: '07:04'},
      {key: 'e3', kind: 'step', title: 'Wrote the message', time: '07:05', detail: 'Route 14 is running about 12 minutes late this morning because of a road closure. We will update you if this changes.'},
      {key: 'e4', kind: 'approval', status: 'waiting', title: 'Asked to send to 212 parents', time: '07:05'},
    ],
    confidence: {level: 'medium', value: 0.71, reason: 'The 12-minute estimate depends on the detour being approved.'},
  },
  'R-2037': {
    steps: [
      {key: 'read', title: 'Read the telematics event', status: 'done', duration: '3s'},
      {key: 'video', title: 'Review the dash camera clip', status: 'done', duration: '58s'},
      {key: 'hand', title: 'Hand over to a dispatcher', status: 'waiting'},
    ],
    events: [
      {key: 'e1', kind: 'message', title: 'Harsh braking on bus 27 at 38 km/h', time: '06:58', actor: 'Telematics'},
      {key: 'e2', kind: 'tool', title: 'Reviewed the dash camera clip', time: '06:59', detail: 'A car cut in front of the bus at the Tahlia junction. No students were standing.'},
      {key: 'e3', kind: 'handoff', status: 'waiting', title: 'Handing over to Rana Habib', time: '07:01'},
    ],
    confidence: {level: 'low', value: 0.42, reason: 'The camera clip is partly blocked by glare, so the agent could not confirm the driver’s distance to the car.'},
  },
  'R-2038': {
    steps: [
      {key: 'fetch', title: 'Fetch 186 fuel invoices', status: 'done', duration: '22s'},
      {key: 'match', title: 'Match invoices to fuel cards', status: 'done', duration: '9m 40s'},
      {key: 'report', title: 'Post the reconciliation', status: 'done', duration: '1m 46s'},
    ],
    events: [
      {key: 'e1', kind: 'tool', title: 'Fetched 186 invoices', time: '06:40'},
      {key: 'e2', kind: 'tool', title: 'Matched 186 of 186 invoices', time: '06:50'},
      {key: 'e3', kind: 'step', title: 'Posted the reconciliation to finance', time: '06:52'},
    ],
    confidence: {level: 'high', value: 0.97, reason: 'Every invoice matched a fuel card transaction to the halala.'},
  },
  'R-2036': {
    steps: [
      {key: 'fetch', title: 'Fetch 14 contractor invoices', status: 'done', duration: '8s'},
      {key: 'match', title: 'Match invoices to trips', status: 'failed', duration: '3m 54s'},
      {key: 'post', title: 'Post to finance', status: 'skipped'},
    ],
    events: [
      {key: 'e1', kind: 'tool', title: 'Fetched 14 invoices', time: '06:30'},
      {key: 'e2', kind: 'error', status: 'failed', title: '3 invoices had no matching trip', time: '06:34', detail: 'INV-5521, INV-5524 and INV-5530 list trips on 3 October, a school holiday.'},
    ],
  },
  'R-2035': {
    steps: [
      {key: 'load', title: 'Load attendance and addresses', status: 'done', duration: '14s'},
      {key: 'plan', title: 'Plan routes for 6 schools', status: 'done', duration: '3m 20s'},
      {key: 'publish', title: 'Publish to the driver app', status: 'done', duration: '17s'},
    ],
    events: [
      {key: 'e1', kind: 'tool', title: 'Loaded 1,240 students', time: '05:30'},
      {key: 'e2', kind: 'step', title: 'Planned 31 routes', time: '05:33'},
      {key: 'e3', kind: 'step', title: 'Published to 31 drivers', time: '05:34'},
    ],
    confidence: {level: 'high', value: 0.93, reason: 'All routes are within the 45-minute ride limit.'},
  },
  'R-2034': {
    steps: [
      {key: 'photos', title: 'Read tyre photos', status: 'done', duration: '1m 40s'},
      {key: 'flag', title: 'Flag tyres below 3 mm', status: 'done', duration: '38s'},
    ],
    events: [
      {key: 'e1', kind: 'tool', title: 'Read 96 tyre photos', time: '05:12'},
      {key: 'e2', kind: 'step', title: 'Flagged 2 tyres on bus 8', time: '05:14'},
    ],
    confidence: {level: 'medium', value: 0.76, reason: 'Tread depth is estimated from photos; a gauge check is recommended for bus 8.'},
  },
  'R-2033': {
    steps: [
      {key: 'collect', title: 'Collect attendance', status: 'done', duration: '20s'},
      {key: 'send', title: 'Send the weekly summary', status: 'pending'},
    ],
    events: [
      {key: 'e1', kind: 'tool', title: 'Collected attendance for 1,240 students', time: '05:00'},
      {key: 'e2', kind: 'step', status: 'waiting', title: 'Paused by Karim Mansour', time: '05:01', actor: 'Karim Mansour'},
    ],
  },
};

const pageStyle: CSSProperties = {height: '100dvh'};

// ============= SCRIPTED STATE =============

function liveDetail(tick: number): RunDetail {
  const steps: AgentPlanStepItem[] = LIVE_STEPS.map((s, i) => ({
    key: s.key,
    title: s.title,
    status: i < tick ? 'done' : i === tick ? 'running' : 'pending',
  }));
  const events: AgentRunEvent[] = [
    {key: 'start', kind: 'message', title: 'Scheduled run started', time: '07:05', actor: 'Schedule'},
  ];
  LIVE_STEPS.forEach((s, i) => {
    if (i < tick) {
      events.push({key: s.key, kind: 'tool', title: s.event, detail: s.detail});
      if (s.key === 'defects') {
        events.push({key: 'cp', kind: 'checkpoint', title: 'Checkpoint before drafting'});
      }
    } else if (i === tick) {
      events.push({key: s.key, kind: 'tool', status: 'running', title: s.working});
    }
  });
  const isDone = tick >= LIVE_STEPS.length;
  return {
    steps,
    events,
    confidence: isDone
      ? {level: 'high', value: 0.91, reason: 'Every bus had a complete inspection form; two blurry photos were covered by inspector notes.'}
      : undefined,
  };
}

/** The live run and the handoff advance on timers; everything else is static. */
function useScriptedRuns() {
  const [runState, setRunState] = useState<Record<string, RunState>>(INITIAL_STATE);
  const [tick, setTick] = useState(LIVE_START_STEP);
  const [handoff, setHandoff] = useState<AgentHandoffStatus>('requested');

  useEffect(() => {
    if (tick >= LIVE_STEPS.length) return;
    const id = setTimeout(() => setTick(t => t + 1), LIVE_TICK_MS);
    return () => clearTimeout(id);
  }, [tick]);

  useEffect(() => {
    const done = tick >= LIVE_STEPS.length;
    setRunState(prev => ({
      ...prev,
      [LIVE_RUN]: done
        ? {status: 'done', label: 'Report shared'}
        : {status: 'working', label: LIVE_STEPS[tick].working},
    }));
  }, [tick]);

  useEffect(() => {
    if (handoff === 'requested') {
      const id = setTimeout(() => setHandoff('connecting'), 6000);
      return () => clearTimeout(id);
    }
    if (handoff === 'connecting') {
      const id = setTimeout(() => {
        setHandoff('connected');
        setRunState(prev => ({...prev, 'R-2037': {status: 'paused', label: 'With Rana Habib'}}));
      }, 3000);
      return () => clearTimeout(id);
    }
  }, [handoff]);

  return {runState, setRunState, tick, handoff, setHandoff};
}

// ============= KPI TILES =============

function KpiTile({
  icon,
  label,
  value,
  detail,
  children,
  badge,
}: {
  icon: typeof BoltIcon;
  label: string;
  value: string;
  detail?: string;
  children?: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <Card padding={4} height="100%">
      <VStack gap={2}>
        <HStack gap={2} vAlign="center">
          <Icon icon={icon} size="sm" color="secondary" />
          <StackItem size="fill">
            <Text type="label" color="secondary">
              {label}
            </Text>
          </StackItem>
          {badge}
        </HStack>
        <Text type="display-3" display="block" hasTabularNumbers>
          {value}
        </Text>
        {children}
        {detail && (
          <Text type="supporting" color="secondary">
            {detail}
          </Text>
        )}
      </VStack>
    </Card>
  );
}

function RunsByHourChart() {
  // Fresh mark definitions per render — they are single-use per Chart.
  const series = [bar('runs', {label: 'Runs'})];
  return (
    <Chart
      data={RUNS_BY_HOUR}
      xKey="hour"
      series={series}
      height={72}
      yDomain={[0, 20]}
      axes={<ChartAxis position="bottom" />}
      tooltip
    />
  );
}

// ============= RUN DETAIL =============

function RunDetailBody({run, state, detail}: {run: Run; state: RunState; detail: RunDetail}) {
  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Badge label={run.agent} variant="neutral" />
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {run.id}
          </Text>
        </HStack>
        <Heading level={3}>{run.task}</Heading>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <AgentStatus status={state.status} label={state.label} isLive />
          {detail.confidence && (
            <Confidence
              level={detail.confidence.level}
              value={detail.confidence.value}
              reason={detail.confidence.reason}
            />
          )}
        </HStack>
        <HStack gap={4} wrap="wrap">
          <Text type="supporting" color="secondary">
            {run.trigger}
          </Text>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {run.started}
          </Text>
          <Text type="supporting" color="secondary">
            {run.owner}
          </Text>
        </HStack>
      </VStack>
      <Divider />
      <AgentPlan steps={detail.steps} />
      <Divider />
      <VStack gap={3}>
        <Heading level={4}>Activity</Heading>
        <AgentRunTimeline
          events={detail.events}
          isLive={run.id === LIVE_RUN}
          defaultExpandedKeys={['photos', 'e2']}
        />
      </VStack>
    </VStack>
  );
}

// ============= RUNS TABLE =============

function runColumns(
  runState: Record<string, RunState>,
  selectedId: string | undefined,
  onSelect: (id: string) => void,
): TableColumn<Run>[] {
  return [
    {
      key: 'status',
      header: 'Status',
      width: proportional(1.6, {minWidth: 180}),
      renderCell: run => {
        const state = runState[run.id];
        return <AgentStatus status={state.status} label={state.label} size="sm" />;
      },
    },
    {
      key: 'task',
      header: 'Run',
      width: proportional(2.6, {minWidth: 240}),
      renderCell: run => (
        <VStack gap={0}>
          <button
            type="button"
            className="text-start cursor-pointer rounded-(--radius-element) text-(--color-text-primary) font-(number:--font-weight-medium) can-hover:hover:underline focus-visible:[outline:var(--focus-outline-width)_solid_var(--color-accent)] focus-visible:[outline-offset:2px]"
            aria-current={run.id === selectedId ? 'true' : undefined}
            onClick={event => {
              event.stopPropagation();
              onSelect(run.id);
            }}>
            {run.task}
          </button>
          <Text type="supporting" color="secondary">
            {run.agent}
          </Text>
        </VStack>
      ),
    },
    {key: 'trigger', header: 'Trigger', width: proportional(1.3, {minWidth: 150})},
    {
      key: 'started',
      header: 'Started',
      width: pixel(90),
      renderCell: run => (
        <Text type="body" hasTabularNumbers>
          {run.started}
        </Text>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      width: pixel(100),
      renderCell: run => (
        <Text type="body" hasTabularNumbers>
          {run.duration}
        </Text>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      width: proportional(1.2, {minWidth: 150}),
      renderCell: run => (
        <HStack gap={2} vAlign="center">
          <Avatar name={run.owner} size="xsm" />
          <Text type="body">{run.owner}</Text>
        </HStack>
      ),
    },
  ];
}

/** Highlights the selected row and lets the whole row open the detail. */
function useRowSelectPlugin(
  selectedId: string | undefined,
  onSelect: (id: string) => void,
): TablePlugin<Run> {
  return useMemo(
    () => ({
      transformBodyRow: (props, run) => ({
        ...props,
        className: [
          ...props.className,
          'cursor-pointer can-hover:hover:bg-(--color-overlay-hover)',
          run.id === selectedId && 'bg-(--color-overlay-hover)',
        ],
        htmlProps: {...props.htmlProps, onClick: () => onSelect(run.id)},
      }),
    }),
    [selectedId, onSelect],
  );
}

// ============= MAIN =============

export default function AgentRunsTemplate() {
  const isWide = useMediaQuery('(min-width: 1180px)');
  const {runState, setRunState, tick, handoff, setHandoff} = useScriptedRuns();
  const [mountedAt] = useState(() => Date.now());
  const [decisions, setDecisions] = useState<Record<string, AgentApprovalStatus>>({});
  const [query, setQuery] = useState('');
  // Desktop opens on the live run; narrow screens start with the table.
  const [selectedId, setSelectedId] = useState<string | undefined>(LIVE_RUN);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const selectRef = useRef<(id: string) => void>(() => {});
  selectRef.current = (id: string) => {
    setSelectedId(id);
    if (!isWide) setIsDialogOpen(true);
  };
  const [onSelect] = useState(() => (id: string) => selectRef.current(id));

  const pending = APPROVALS.filter(a => (decisions[a.id] ?? 'pending') === 'pending');
  const needsYou = pending.length + (handoff === 'requested' ? 1 : 0);
  const finished = Object.values(runState).filter(s => s.status === 'done' || s.status === 'error');
  const succeeded = finished.filter(s => s.status === 'done').length;
  const successRate = finished.length === 0 ? 0 : Math.round((succeeded / finished.length) * 100);

  const resolve = (approval: Approval, decision: 'allowed' | 'denied') => {
    setDecisions(prev => ({...prev, [approval.id]: decision}));
    setRunState(prev => ({
      ...prev,
      [approval.runId]: decision === 'allowed' ? approval.allowed : approval.denied,
    }));
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RUNS;
    return RUNS.filter(r =>
      [r.id, r.agent, r.task, r.trigger, r.owner].some(v => v.toLowerCase().includes(q)),
    );
  }, [query]);
  const columns = useMemo(
    () => runColumns(runState, selectedId, onSelect),
    [runState, selectedId, onSelect],
  );
  const selectPlugin = useRowSelectPlugin(selectedId, onSelect);
  const plugins = useMemo(() => ({rowSelect: selectPlugin}), [selectPlugin]);

  const selectedRun = RUNS.find(r => r.id === selectedId);
  const selectedDetail = selectedId === LIVE_RUN ? liveDetail(tick) : selectedId ? DETAILS[selectedId] : undefined;

  const detail =
    selectedRun && selectedDetail ? (
      <RunDetailBody run={selectedRun} state={runState[selectedRun.id]} detail={selectedDetail} />
    ) : null;

  return (
    <AppShell
      contentPadding={0}
      sideNav={
        <SideNav
          collapsible
          header={
            <SideNavHeading
              heading={ORG}
              subheading="Riyadh depot"
              icon={<NavIcon icon={<Icon icon={CpuChipIcon} size="sm" />} />}
              headingHref="#"
            />
          }
          footer={
            <SideNavSection title="Account" isHeaderHidden>
              <SideNavItem label="Settings" icon={Cog6ToothIcon} href="#" />
            </SideNavSection>
          }>
          <SideNavSection title="Menu" isHeaderHidden>
            <SideNavItem label="Overview" icon={Squares2X2Icon} href="#" />
            <SideNavItem label="Agent runs" icon={QueueListIcon} href="#" isSelected />
            <SideNavItem
              label="Approvals"
              icon={HandRaisedIcon}
              href="#"
              endContent={needsYou > 0 ? <Badge label={needsYou} variant="warning" /> : undefined}
            />
            <SideNavItem label="Agents" icon={CpuChipIcon} href="#" />
            <SideNavItem label="Audit log" icon={DocumentTextIcon} href="#" />
          </SideNavSection>
        </SideNav>
      }
      topNav={
        <TopNav
          label={`${ORG} top bar`}
          startContent={
            <TextInput
              label="Search runs"
              isLabelHidden
              placeholder="Search runs, agents, owners"
              startIcon={MagnifyingGlassIcon}
              value={query}
              onChange={setQuery}
              hasClear
              width={isWide ? 320 : 200}
              size="sm"
            />
          }
          endContent={
            <HStack gap={2} vAlign="center">
              <Button label="Notifications" icon={<Icon icon={BellIcon} size="sm" />} isIconOnly variant="ghost" size="sm" />
              <Avatar name="Dana Saleh" size="sm" tooltip />
            </HStack>
          }
        />
      }>
      <Layout
        height="fill"
        style={pageStyle}
        header={
          <LayoutHeader padding={5} hasDivider>
            <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
              <VStack gap={1}>
                <Heading level={1}>Agent runs</Heading>
                <HStack gap={2} vAlign="center">
                  <StatusDot variant="success" label="Live" isPulsing />
                  <Text type="supporting" color="secondary">
                    Live · today
                  </Text>
                </HStack>
              </VStack>
              <Button label="New run" variant="primary" icon={<Icon icon={BoltIcon} size="sm" />} />
            </HStack>
          </LayoutHeader>
        }
        content={
          <LayoutContent padding={5}>
            <VStack gap={5}>
              <Grid columns={{minWidth: 160, repeat: 'fit'}} gap={3}>
                <KpiTile icon={BoltIcon} label="Runs today" value={`${RUNS_TODAY}`}>
                  <RunsByHourChart />
                </KpiTile>
                <KpiTile
                  icon={HandRaisedIcon}
                  label="Needs you"
                  value={`${needsYou}`}
                  detail={needsYou === 0 ? 'Nothing waiting on you' : 'Approvals and handoffs'}
                />
                <KpiTile icon={CheckBadgeIcon} label="Success rate" value={`${successRate}%`} detail="Finished runs today">
                  <ProgressBar label="Success rate" isLabelHidden value={successRate} max={100} variant="neutral" />
                </KpiTile>
                <KpiTile icon={ClockIcon} label="Average run time" value="3m 12s" detail="18s faster than last week" />
              </Grid>

              <VStack gap={3}>
                <HStack gap={2} vAlign="center">
                  <Heading level={2}>Needs you</Heading>
                  {needsYou > 0 && <Badge label={needsYou} variant="warning" />}
                </HStack>
                <Grid columns={{minWidth: 300, repeat: 'fit'}} gap={3}>
                  {APPROVALS.map(approval => (
                    <AgentApproval
                      key={approval.id}
                      title={approval.title}
                      description={approval.description}
                      risk={approval.risk}
                      agentName={approval.agentName}
                      details={approval.details}
                      canAlwaysAllow={approval.canAlwaysAllow}
                      expiresAt={mountedAt + approval.expiresInMin * 60_000}
                      status={decisions[approval.id] ?? 'pending'}
                      onAllow={() => resolve(approval, 'allowed')}
                      onDeny={() => resolve(approval, 'denied')}
                      onExpire={() => setDecisions(prev => ({...prev, [approval.id]: 'expired'}))}
                    />
                  ))}
                  <AgentHandoff
                    kind="person"
                    from={{name: 'Incident triage', role: 'Agent'}}
                    to={{name: 'Rana Habib', role: 'Dispatcher on duty'}}
                    status={handoff}
                    reason="The camera clip is partly blocked by glare, so a person should call the driver of bus 27."
                    summary="Harsh braking at 38 km/h at the Tahlia junction, 06:58. A car cut in. No students standing. Clip and telematics attached."
                    onCancel={() => {
                      setHandoff('declined');
                      setRunState(prev => ({...prev, 'R-2037': {status: 'paused', label: 'Handoff cancelled'}}));
                    }}
                  />
                </Grid>
              </VStack>

              <Card padding={0}>
                <VStack gap={0}>
                  <HStack padding={4} gap={2} vAlign="center" hAlign="between" wrap="wrap">
                    <VStack gap={0.5}>
                      <Heading level={2}>All runs</Heading>
                      <Text type="supporting" color="secondary">
                        Select a run to see its plan and activity
                      </Text>
                    </VStack>
                  </HStack>
                  {/* Scrolls sideways on narrow screens instead of widening the page */}
                  <div className="w-0 min-w-full overflow-x-auto">
                    <Table<Run>
                      data={rows}
                      columns={columns}
                      idKey="id"
                      plugins={plugins}
                      rowCount={rows.length}
                    />
                  </div>
                  {rows.length === 0 && (
                    <HStack padding={5} hAlign="center">
                      <Text type="body" color="secondary">
                        No runs match your search
                      </Text>
                    </HStack>
                  )}
                </VStack>
              </Card>
            </VStack>
          </LayoutContent>
        }
        end={
          isWide && detail ? (
            <LayoutPanel
              width={420}
              padding={5}
              hasDivider
              role="complementary"
              label="Run detail"
              isScrollable>
              {detail}
            </LayoutPanel>
          ) : undefined
        }
      />
      {!isWide && (
        <Dialog isOpen={isDialogOpen && detail != null} onOpenChange={setIsDialogOpen} purpose="info" variant="fullscreen">
          <Layout
            header={
              <DialogHeader
                title={selectedRun?.agent ?? 'Run detail'}
                subtitle={selectedRun?.id}
                hasDivider
                onOpenChange={setIsDialogOpen}
              />
            }
            content={<LayoutContent padding={5}>{detail}</LayoutContent>}
          />
        </Dialog>
      )}
    </AppShell>
  );
}
