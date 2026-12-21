"use client";

/**
 * Agent Workspace: a person and an AI agent plan a team offsite together.
 *
 * The agent proposes a plan the person can edit, then runs it (scripted with
 * timers, no network): it searches, recommends a venue with a confidence
 * level, saves a checkpoint, asks before paying the deposit, and hands the
 * budget question to a person in finance. The side panel shows the run's
 * activity and plan progress. Restore the checkpoint to go back to the moment
 * before payment and decide again.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  AgentApproval,
  AgentCheckpoint,
  AgentHandoff,
  AgentPlan,
  AgentRunTimeline,
  AgentStatus,
  Confidence,
  useAgentRun,
  type AgentApprovalStatus,
  type AgentHandoffStatus,
  type AgentPlanStepItem,
  type UseAgentRunReturn,
} from "@solo/core/Agent";
import {
  ChatComposer,
  ChatComposerInput,
  ChatLayout,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageList,
  ChatSystemMessage,
  ChatToolCalls,
  type ChatToolCallItem,
} from "@solo/core/Chat";
import { Avatar } from "@solo/core/Avatar";
import { Badge } from "@solo/core/Badge";
import { Button } from "@solo/core/Button";
import { Icon } from "@solo/core/Icon";

import {
  ArrowPathIcon,
  ChevronLeftIcon,
  QueueListIcon,
  ShareIcon,
  SparklesIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

// Below this width the activity panel becomes a full-width sheet over the chat.
const MOBILE_MAX_WIDTH = 860;

// =============================================================================
// Content
// =============================================================================

const PLAN: AgentPlanStepItem[] = [
  {
    key: "brief",
    title: "Confirm dates and headcount",
    titleText: "Confirm dates and headcount",
  },
  {
    key: "venues",
    title: "Shortlist venues in Riyadh for 12 people",
    titleText: "Shortlist venues in Riyadh for 12 people",
  },
  {
    key: "compare",
    title: "Compare price, capacity and reviews",
    titleText: "Compare price, capacity and reviews",
  },
  {
    key: "hold",
    title: "Hold the best venue for 24 hours",
    titleText: "Hold the best venue for 24 hours",
  },
  {
    key: "deposit",
    title: "Pay the venue deposit",
    titleText: "Pay the venue deposit",
    description: "Needs your approval",
  },
  {
    key: "catering",
    title: "Book catering and transport",
    titleText: "Book catering and transport",
  },
  {
    key: "invites",
    title: "Send calendar invites to the team",
    titleText: "Send calendar invites to the team",
  },
];

const FINANCE = { name: "Noura Al-Harbi", role: "Finance partner" };
const AGENT = { name: "Offsite agent", role: "AI agent" };

const TIMES = [
  "9:41 AM",
  "9:42 AM",
  "9:43 AM",
  "9:44 AM",
  "9:45 AM",
  "9:46 AM",
  "9:47 AM",
  "9:48 AM",
];

type Entry =
  | { key: string; kind: "user"; text: string }
  | { key: string; kind: "assistant"; text: string }
  | { key: string; kind: "plan" }
  | { key: string; kind: "tools"; calls: ChatToolCallItem[] }
  | { key: string; kind: "recommendation" }
  | { key: string; kind: "checkpoint"; checkpointKey: string }
  | {
      key: string;
      kind: "approval";
      outcome?: AgentApprovalStatus;
      expiresAt?: number;
    }
  | { key: string; kind: "alternatives" }
  | { key: string; kind: "handoff" }
  | { key: string; kind: "finance" };

const INTRO: Entry[] = [
  {
    key: "u0",
    kind: "user",
    text: "Plan a two-day team offsite in Riyadh for 12 people in mid-January. Keep it under SAR 40,000.",
  },
  {
    key: "a0",
    kind: "assistant",
    text: "Here is my plan. Edit, reorder or remove steps, then run it. I will ask you before paying anything.",
  },
  { key: "plan", kind: "plan" },
];

class Cancelled extends Error {}

// =============================================================================
// Styles
// =============================================================================

const root: CSSProperties = {
  height: "100dvh",
  width: "100%",
  display: "flex",
  flexDirection: "column",
  containerType: "inline-size",
  containerName: "workspace",
  background: "var(--color-background-body)",
  color: "var(--color-text-primary)",
  fontFamily: "var(--font-family-body)",
};
const topBar: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "var(--spacing-3)",
  minHeight: 52,
  paddingInline: "var(--spacing-4)",
  borderBlockEnd: "1px solid var(--color-border)",
  background: "var(--color-background-surface)",
  flexShrink: 0,
};
const titleBlock: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  marginInlineEnd: "auto",
};
const projectName: CSSProperties = {
  margin: 0,
  fontSize: "var(--text-label-size)",
  lineHeight: "var(--text-label-leading)",
  fontWeight: "var(--font-weight-semibold)" as CSSProperties["fontWeight"],
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};
const body: CSSProperties = {
  flex: 1,
  minHeight: 0,
  display: "flex",
  position: "relative",
};
const chatColumn: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
};
const chatInner: CSSProperties = { flex: 1, minHeight: 0 };
const panelHeader: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "var(--spacing-2)",
  paddingInline: "var(--spacing-4)",
  paddingBlock: "var(--spacing-3)",
  borderBlockEnd: "1px solid var(--color-border)",
};
const panelTitle: CSSProperties = {
  margin: 0,
  marginInlineEnd: "auto",
  fontSize: "var(--text-label-size)",
  fontWeight: "var(--font-weight-semibold)" as CSSProperties["fontWeight"],
};
const panelScroll: CSSProperties = {
  flex: 1,
  overflowY: "auto",
  padding: "var(--spacing-4)",
  display: "flex",
  flexDirection: "column",
  gap: "var(--spacing-4)",
};
const sectionLabel: CSSProperties = {
  margin: 0,
  fontSize: "var(--text-supporting-size)",
  lineHeight: "var(--text-supporting-leading)",
  fontWeight: "var(--font-weight-semibold)" as CSSProperties["fontWeight"],
  color: "var(--color-text-secondary)",
};
const card: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "var(--spacing-2)",
  padding: "var(--spacing-3)",
  borderRadius: "var(--radius-container)",
  border: "1px solid var(--color-border)",
  background: "var(--color-background-card)",
};
const recTitle: CSSProperties = {
  margin: 0,
  fontSize: "var(--text-body-size)",
  fontWeight: "var(--font-weight-semibold)" as CSSProperties["fontWeight"],
};
const muted: CSSProperties = {
  margin: 0,
  fontSize: "var(--text-supporting-size)",
  lineHeight: "var(--text-supporting-leading)",
  color: "var(--color-text-secondary)",
};
const factRow: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "var(--spacing-1-5)",
};
const buttonRow: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "var(--spacing-2)",
};
const altList: CSSProperties = {
  margin: 0,
  paddingInlineStart: "var(--spacing-4)",
  display: "grid",
  gap: "var(--spacing-1)",
};
const wide: CSSProperties = { width: "100%", maxWidth: 560 };

const CSS = `
.agent-ws-panel {
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-inline-start: 1px solid var(--color-border);
  background: var(--color-background-surface);
  min-height: 0;
}
.agent-ws-panel[data-open="false"] { display: none; }
.agent-ws-panel-close { display: none; }
@container workspace (max-width: ${MOBILE_MAX_WIDTH}px) {
  .agent-ws-panel {
    position: absolute;
    inset: 0;
    width: 100%;
    z-index: 2;
    border-inline-start: none;
  }
  .agent-ws-panel-close { display: inline-flex; }
  .agent-ws-panel-x { display: none; }
  .agent-ws-budget { display: none; }
}
`;

// =============================================================================
// Script
// =============================================================================

interface ScriptApi {
  run: UseAgentRunReturn;
  sleep: (ms: number) => Promise<void>;
  push: (entry: Entry) => void;
  patchTools: (key: string, calls: ChatToolCallItem[]) => void;
  has: (key: string) => boolean;
  time: () => string;
  setHandoff: (status: AgentHandoffStatus) => void;
}

async function runOffsite(
  { run, sleep, push, patchTools, has, time, setHandoff }: ScriptApi,
  from: "start" | "deposit",
) {
  const step = async (
    key: string,
    title: string,
    done: string,
    ms: number,
    duration: string,
    work?: () => Promise<void>,
  ) => {
    if (!has(key)) return;
    run.updateStep(key, { status: "running" });
    run.addEvent({
      key: `${key}-ev`,
      kind: "step",
      title,
      status: "running",
      time: time(),
    });
    await (work ? work() : sleep(ms));
    run.updateStep(key, { status: "done", duration });
    run.updateEvent(`${key}-ev`, { title: done, status: "done" });
  };

  if (from === "start") {
    run.addEvent({
      key: "ask",
      kind: "message",
      actor: "You",
      title: "Asked for a team offsite under SAR 40,000",
      time: time(),
    });
    run.setStatus("thinking");
    push({
      key: "a1",
      kind: "assistant",
      text: "Starting now. You can follow every step in Activity.",
    });
    await sleep(900);
    run.setStatus("working");
    await step(
      "brief",
      "Checking the team calendar",
      "Wed 14 – Thu 15 Jan works for all 12 people",
      900,
      "0.9s",
    );
    await step(
      "venues",
      "Searching venues in Riyadh",
      "Found 9 venues that fit 12 people",
      0,
      "2.6s",
      async () => {
        push({
          key: "tools",
          kind: "tools",
          calls: [
            {
              key: "v1",
              name: "search_venues",
              target: "Riyadh · 12 guests · 14–15 Jan",
              status: "running",
            },
          ],
        });
        await sleep(1300);
        patchTools("tools", [
          {
            key: "v1",
            name: "search_venues",
            target: "Riyadh · 12 guests · 14–15 Jan",
            status: "complete",
            duration: "1.3s",
          },
          {
            key: "v2",
            name: "read_reviews",
            target: "9 venues · 1,240 reviews",
            status: "running",
          },
        ]);
        await sleep(1300);
        patchTools("tools", [
          {
            key: "v1",
            name: "search_venues",
            target: "Riyadh · 12 guests · 14–15 Jan",
            status: "complete",
            duration: "1.3s",
          },
          {
            key: "v2",
            name: "read_reviews",
            target: "9 venues · 1,240 reviews",
            status: "complete",
            duration: "1.3s",
          },
        ]);
      },
    );
    await step(
      "compare",
      "Comparing price, capacity and reviews",
      "Wadi Hanifa Retreat ranks first",
      1200,
      "1.2s",
    );
    push({ key: "rec", kind: "recommendation" });
    await step(
      "hold",
      "Holding Wadi Hanifa Retreat",
      "Held until tomorrow, 9:45 AM",
      900,
      "0.9s",
    );
    const checkpointKey = run.createCheckpoint("Before paying the deposit");
    run.addEvent({
      key: "cp",
      kind: "checkpoint",
      title: "Checkpoint: before paying the deposit",
      time: time(),
    });
    push({ key: "cp", kind: "checkpoint", checkpointKey });
    await sleep(500);
  }

  run.updateStep("deposit", { status: "waiting" });
  run.addEvent({
    key: "approval",
    kind: "approval",
    title: "Waiting for your approval to pay SAR 9,540",
    status: "waiting",
    time: time(),
  });
  // The person has 10 minutes before the venue releases the hold.
  push({
    key: `approval-${from}`,
    kind: "approval",
    expiresAt: Date.now() + 10 * 60 * 1000,
  });
  const decision = await run.requestApproval({
    agentName: "Offsite agent",
    title: "Pay SAR 9,540 deposit to Wadi Hanifa Retreat",
    description: "30% of the venue price. Refundable until 7 January.",
    details: [
      { label: "Dates", value: "Wed 14 – Thu 15 Jan" },
      { label: "Guests", value: "12 people, 2 nights" },
      { label: "Card", value: "Company Visa •• 2207" },
    ],
    risk: "high",
  });
  await sleep(0);

  if (decision === "denied") {
    run.updateEvent("approval", {
      title: "You denied the deposit",
      status: "done",
      actor: "You",
    });
    run.updateStep("deposit", { status: "skipped" });
    run.addEvent({
      key: "alts",
      kind: "step",
      title: "Paused and found 2 cheaper venues",
      time: time(),
    });
    push({ key: "alts", kind: "alternatives" });
    run.setStatus("paused");
    return;
  }

  run.updateEvent("approval", {
    title: "You allowed the deposit",
    status: "done",
    actor: "You",
  });
  await step(
    "deposit",
    "Paying SAR 9,540 deposit",
    "Paid deposit · booking WH-4471",
    1200,
    "1.2s",
  );
  await step(
    "catering",
    "Getting catering and transport quotes",
    "Catering and bus booked",
    0,
    "3.1s",
    async () => {
      await sleep(1100);
      run.setStatus("waiting");
      run.addEvent({
        key: "over",
        kind: "error",
        title: "Quotes total SAR 41,250, SAR 1,250 over budget",
        status: "failed",
        time: time(),
      });
      push({
        key: "a-over",
        kind: "assistant",
        text: "Catering and transport bring the total to SAR 41,250. That is SAR 1,250 over your budget, so I am asking Finance.",
      });
      run.addEvent({
        key: "handoff",
        kind: "handoff",
        title: "Handed the budget question to Noura Al-Harbi",
        status: "waiting",
        time: time(),
      });
      setHandoff("requested");
      push({ key: "handoff", kind: "handoff" });
      await sleep(1400);
      setHandoff("connecting");
      await sleep(1400);
      setHandoff("connected");
      run.updateEvent("handoff", { status: "done" });
      await sleep(700);
      push({ key: "finance", kind: "finance" });
      run.addEvent({
        key: "fin",
        kind: "message",
        actor: "Noura Al-Harbi",
        title: "Approved SAR 1,250 from the Q1 team budget",
        time: time(),
      });
      run.setStatus("working");
      await sleep(800);
    },
  );
  await step(
    "invites",
    "Sending calendar invites",
    "Sent invites to 12 people",
    900,
    "0.9s",
  );
  push({
    key: "a-done",
    kind: "assistant",
    text: "All set. The offsite is booked for 14–15 January and everyone has an invite.",
  });
  run.setStatus("done");
}

// =============================================================================
// Template
// =============================================================================

export default function AgentWorkspaceTemplate() {
  const run = useAgentRun({ initialSteps: PLAN });
  const [entries, setEntries] = useState<Entry[]>(INTRO);
  const [hasStarted, setHasStarted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [restoredKey, setRestoredKey] = useState<string | null>(null);
  const [handoffStatus, setHandoffStatus] =
    useState<AgentHandoffStatus>("requested");
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const runId = useRef(0);
  const tick = useRef(0);
  const latestSteps = useRef(run.steps);
  latestSteps.current = run.steps;
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  // On narrow screens the panel starts closed, as a sheet you open from the top bar.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const width = rootRef.current?.getBoundingClientRect().width ?? 0;
    if (width > 0 && width <= MOBILE_MAX_WIDTH) setIsPanelOpen(false);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      runId.current++;
      for (const id of pending) clearTimeout(id);
    };
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  const push = useCallback(
    (entry: Entry) =>
      setEntries((prev) => [...prev.filter((e) => e.key !== entry.key), entry]),
    [],
  );

  const start = useCallback(
    (from: "start" | "deposit") => {
      const id = ++runId.current;
      const sleep = (ms: number) =>
        new Promise<void>((resolve, reject) =>
          later(
            () => (runId.current === id ? resolve() : reject(new Cancelled())),
            ms,
          ),
        );
      setIsRunning(true);
      runOffsite(
        {
          run,
          sleep,
          push,
          patchTools: (key, calls) =>
            setEntries((prev) =>
              prev.map((e) =>
                e.key === key && e.kind === "tools" ? { ...e, calls } : e,
              ),
            ),
          has: (key) => latestSteps.current.some((s) => s.key === key),
          time: () => TIMES[Math.min(tick.current++, TIMES.length - 1)],
          setHandoff: setHandoffStatus,
        },
        from,
      )
        .catch((e) => {
          if (!(e instanceof Cancelled)) throw e;
        })
        .finally(() => {
          if (runId.current === id) setIsRunning(false);
        });
    },
    [later, push, run],
  );

  const runPlan = () => {
    setHasStarted(true);
    start("start");
  };

  const decide = (outcome: "allowed" | "denied" | "expired") => {
    // The latest approval card keeps its own outcome; earlier ones stay as they were.
    setEntries((prev) => {
      const i = prev
        .map((e) => e.kind === "approval" && !e.outcome)
        .lastIndexOf(true);
      return prev.map((e, k) =>
        k === i && e.kind === "approval" ? { ...e, outcome } : e,
      );
    });
    run.resolveApproval(outcome === "allowed" ? "allowed" : "denied");
  };

  const restore = (checkpointKey: string, entryKey: string) => {
    runId.current++;
    setIsRunning(false);
    run.restoreCheckpoint(checkpointKey);
    setRestoredKey(entryKey);
    setHandoffStatus("requested");
    setEntries((prev) => {
      const i = prev.findIndex((e) => e.key === entryKey);
      return [
        ...prev.slice(0, i + 1),
        {
          key: `restored-${Date.now()}`,
          kind: "assistant",
          text: "Back to before the deposit. Nothing was paid, and the venue is still held for you.",
        },
      ];
    });
  };

  const resume = () => {
    setRestoredKey(null);
    start("deposit");
  };

  const sendMessage = (value: string) => {
    push({ key: `u-${Date.now()}`, kind: "user", text: value });
    later(
      () =>
        push({
          key: `a-${Date.now()}`,
          kind: "assistant",
          text: hasStarted
            ? "Noted. I will take that into account for the next steps."
            : "Got it. Adjust the plan if you need to, then press Run plan.",
        }),
      700,
    );
  };

  const isPaused = run.status === "paused";
  const handoffDone = handoffStatus === "connected";

  const renderEntry = (entry: Entry): ReactNode => {
    switch (entry.kind) {
      case "user":
        return (
          <ChatMessage key={entry.key} sender="user">
            <ChatMessageBubble>{entry.text}</ChatMessageBubble>
          </ChatMessage>
        );
      case "assistant":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <ChatMessageBubble variant="ghost">{entry.text}</ChatMessageBubble>
          </ChatMessage>
        );
      case "plan":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <div style={wide}>
              <AgentPlan
                title="Team offsite plan"
                steps={run.steps}
                isEditable={!hasStarted}
                onStepsChange={run.setSteps}
                actions={
                  !hasStarted ? (
                    <Button
                      label="Run plan"
                      variant="primary"
                      size="sm"
                      icon={<Icon icon={SparklesIcon} size="sm" />}
                      onClick={runPlan}
                    />
                  ) : undefined
                }
              />
            </div>
          </ChatMessage>
        );
      case "tools":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <ChatToolCalls calls={entry.calls} defaultIsExpanded />
          </ChatMessage>
        );
      case "recommendation":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <ChatMessageBubble variant="ghost">
              I recommend Wadi Hanifa Retreat.
            </ChatMessageBubble>
            <div style={{ ...card, ...wide }}>
              <p style={recTitle}>Wadi Hanifa Retreat</p>
              <div style={factRow}>
                <Badge label="SAR 31,800 for 2 days" variant="neutral" />
                <Badge label="Fits 16" variant="neutral" />
                <Badge label="Rated 4.7" variant="neutral" />
              </div>
              <p style={muted}>
                Private meeting hall, rooms for 12, a 25-minute drive from the
                office.
              </p>
              <Confidence
                level="high"
                value={0.86}
                reason="Prices are confirmed by the venue for these dates. Reviews from the last 6 months average 4.7. One risk: the hall is shared on Thursday evening."
              />
            </div>
          </ChatMessage>
        );
      case "checkpoint":
        return (
          <AgentCheckpoint
            key={entry.key}
            description="Before paying the deposit"
            time="9:45 AM"
            isRestored={restoredKey === entry.key}
            onRestore={() => restore(entry.checkpointKey, entry.key)}
          />
        );
      case "approval":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <div style={wide}>
              {run.pendingApproval && !entry.outcome ? (
                <AgentApproval
                  {...run.pendingApproval}
                  expiresAt={entry.expiresAt}
                  allowLabel="Pay deposit"
                  onAllow={() => decide("allowed")}
                  onDeny={() => decide("denied")}
                  onExpire={() => decide("expired")}
                />
              ) : (
                <AgentApproval
                  title="Pay SAR 9,540 deposit to Wadi Hanifa Retreat"
                  status={entry.outcome ?? "denied"}
                />
              )}
            </div>
          </ChatMessage>
        );
      case "alternatives":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <ChatMessageBubble variant="ghost">
              No problem, I paused the run. Two cheaper options that still fit
              12 people:
            </ChatMessageBubble>
            <div style={{ ...card, ...wide }}>
              <ul style={altList}>
                <li>Al Diriyah Courtyard: SAR 26,400 for 2 days, rated 4.5</li>
                <li>Najd Garden House: SAR 24,900 for 2 days, rated 4.3</li>
              </ul>
              <div style={buttonRow}>
                <Button label="Compare them" variant="secondary" size="sm" />
                <Button label="Ask Finance" variant="ghost" size="sm" />
              </div>
            </div>
          </ChatMessage>
        );
      case "handoff":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Offsite agent" size="md" />}
          >
            <div style={wide}>
              <AgentHandoff
                from={AGENT}
                to={FINANCE}
                status={handoffStatus}
                reason="The quotes are SAR 1,250 over the budget you set."
                summary="Venue deposit paid (SAR 9,540). Catering SAR 6,850 and transport SAR 2,600 are quoted and held until Friday. Total SAR 41,250 against a budget of SAR 40,000."
                onCancel={
                  handoffDone ? undefined : () => setHandoffStatus("declined")
                }
              />
            </div>
          </ChatMessage>
        );
      case "finance":
        return (
          <ChatMessage
            key={entry.key}
            sender="assistant"
            avatar={<Avatar name="Noura Al-Harbi" size="md" />}
          >
            <ChatMessageBubble name="Noura Al-Harbi">
              Approved. Take the extra SAR 1,250 from the Q1 team budget.
            </ChatMessageBubble>
          </ChatMessage>
        );
    }
  };

  const panelPlan = run.steps.map(({ detail: _detail, ...s }) => s);

  return (
    <div ref={rootRef} style={root}>
      <style>{CSS}</style>
      <header style={topBar}>
        <div style={titleBlock}>
          <p style={projectName}>Team offsite · Riyadh</p>
          <AgentStatus status={run.status} size="sm" isLive />
        </div>
        <span className="agent-ws-budget">
          <Badge label="Budget SAR 40,000" variant="neutral" />
        </span>
        {(isPaused || restoredKey) &&
        !isRunning &&
        hasStarted &&
        run.status !== "done" ? (
          <Button
            label="Continue"
            variant="secondary"
            size="sm"
            icon={<Icon icon={ArrowPathIcon} size="sm" />}
            onClick={resume}
          />
        ) : null}
        <Button
          label="Activity"
          variant={isPanelOpen ? "secondary" : "ghost"}
          size="sm"
          icon={<Icon icon={QueueListIcon} size="sm" />}
          onClick={() => setIsPanelOpen((o) => !o)}
        />
        <Button
          label="Share"
          variant="ghost"
          size="sm"
          isIconOnly
          icon={<Icon icon={ShareIcon} size="sm" />}
        />
      </header>

      <div style={body}>
        <div style={chatColumn}>
          <ChatLayout
            density="spacious"
            style={chatInner}
            composer={
              <ChatComposer
                onSubmit={sendMessage}
                placeholder="Message the offsite agent…"
                input={<ChatComposerInput />}
              />
            }
          >
            <ChatMessageList>
              <ChatSystemMessage variant="divider">Today</ChatSystemMessage>
              {entries.map(renderEntry)}
            </ChatMessageList>
          </ChatLayout>
        </div>

        <aside
          className="agent-ws-panel"
          data-open={isPanelOpen ? "true" : "false"}
          aria-label="Activity"
        >
          <div style={panelHeader}>
            <span className="agent-ws-panel-close">
              <Button
                label="Back to chat"
                variant="ghost"
                size="sm"
                isIconOnly
                icon={
                  <Icon
                    icon={ChevronLeftIcon}
                    size="sm"
                    className="rtl:-scale-x-100"
                  />
                }
                onClick={() => setIsPanelOpen(false)}
              />
            </span>
            <h2 style={panelTitle}>Activity</h2>
            <AgentStatus status={run.status} size="sm" />
            <span className="agent-ws-panel-x">
              <Button
                label="Close activity"
                variant="ghost"
                size="sm"
                isIconOnly
                icon={<Icon icon={XMarkIcon} size="sm" />}
                onClick={() => setIsPanelOpen(false)}
              />
            </span>
          </div>
          <div style={panelScroll}>
            <AgentPlan
              title="Plan"
              steps={panelPlan}
              isCollapsible
              defaultIsExpanded={false}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--spacing-2)",
              }}
            >
              <h3 style={sectionLabel}>Run activity</h3>
              <AgentRunTimeline
                events={run.events}
                label="Run activity"
                emptyState="Nothing yet. Press Run plan to start."
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
