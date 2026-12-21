'use client';

/**
 * @file AgentRunTimeline.tsx
 * @input Uses React, Icon, Spinner, VisuallyHidden, useAnnounce, the i18n translator and theme tokens
 * @output Exports AgentRunTimeline, AgentRunTimelineProps, AgentRunEvent, AgentRunEventKind, AgentRunEventStatus
 * @position Agent component — the activity history of a (background) agent run
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentRunTimeline.doc.mjs
 * - /packages/core/src/Agent/AgentRunTimeline.test.tsx
 * - /packages/core/src/Agent/_kitB.ts (exports if types change)
 * - /apps/storybook/stories/AgentRunTimeline.stories.tsx
 */

import {useEffect, useId, useRef, useState, type ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {useAnnounce} from '../hooks/useAnnounce';
import {Icon} from '../Icon';
import {Spinner} from '../Spinner';
import {VisuallyHidden} from '../VisuallyHidden';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {focusOutlineStyles} from '../utils/focusOutline.styles';
import {themeProps} from '../utils/themeProps';

export type AgentRunEventKind =
  | 'message'
  | 'tool'
  | 'step'
  | 'approval'
  | 'checkpoint'
  | 'handoff'
  | 'error';

export type AgentRunEventStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed';

/** One thing that happened (or is happening) in an agent run. */
export interface AgentRunEvent {
  /** Stable id of the event. */
  key: string;
  /** What happened ("Searched 3 suppliers"). */
  title: ReactNode;
  /** The kind of event; picks the glyph. @default 'step' */
  kind?: AgentRunEventKind;
  /** @default 'done' */
  status?: AgentRunEventStatus;
  /** One line of extra context. */
  description?: ReactNode;
  /** When it happened, already formatted ("10:42"). */
  time?: ReactNode;
  /** Who did it, when it was not the agent itself ("Sara", "Billing agent"). */
  actor?: ReactNode;
  /** Expandable content: output, a diff, the message sent. */
  detail?: ReactNode;
}

export interface AgentRunTimelineProps extends BaseProps<HTMLOListElement> {
  ref?: React.Ref<HTMLOListElement>;
  /** The events, oldest first. */
  events: AgentRunEvent[];
  /** Accessible name of the list. Defaults to the translated "Run activity". */
  label?: string;
  /** Shown when there are no events. Defaults to the translated "No activity yet". */
  emptyState?: ReactNode;
  /**
   * Announces each new event's title (when it is a string) to screen
   * readers. Use it for the run on screen, not for archived runs.
   * @default false
   */
  isLive?: boolean;
  /** Events whose detail starts expanded. */
  defaultExpandedKeys?: string[];
}

const STATUS_KEYS: Record<AgentRunEventStatus, string> = {
  pending: '@solo.agentPlan.step.pending',
  running: '@solo.agentPlan.step.running',
  waiting: '@solo.agentPlan.step.waiting',
  done: '@solo.agentPlan.step.done',
  failed: '@solo.agentPlan.step.failed',
};

const svg = {
  width: 12,
  height: 12,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

function KindGlyph({kind}: {kind: AgentRunEventKind}) {
  switch (kind) {
    case 'message':
      return (
        <svg {...svg}>
          <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" />
        </svg>
      );
    case 'tool':
      return <Icon icon="wrench" size="xsm" color="inherit" />;
    case 'approval':
      return (
        <svg {...svg}>
          <path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.3-5 6.5-2.9-1.2-5-3.5-5-6.5V3.6z" />
          <path d="m5.8 8 1.5 1.5 3-3" />
        </svg>
      );
    case 'checkpoint':
      return (
        <svg {...svg}>
          <path d="M4 14V2.5" />
          <path d="M4 3h8l-1.6 2.6L12 8.2H4" />
        </svg>
      );
    case 'handoff':
      return (
        <svg {...svg} className="rtl:-scale-x-100">
          <path d="M2.5 8h10" />
          <path d="m9 4.5 3.5 3.5L9 11.5" />
        </svg>
      );
    case 'error':
      return <Icon icon="error" size="xsm" color="inherit" />;
    default:
      return (
        <svg {...svg}>
          <circle cx="8" cy="8" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

const text = {
  supporting:
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
  body: 'font-(family-name:--font-family-body) text-(length:--text-body-size) leading-(--text-body-leading)',
};

const styles = {
  root: 'flex flex-col m-0 p-0 list-none',
  item: cn(
    'relative flex gap-(--spacing-2) pbe-(--spacing-3) last:pbe-0',
    '[&:last-child>[data-agent-run-rail]]:hidden',
  ),
  rail: 'absolute start-[9.5px] top-[22px] bottom-[2px] w-px bg-(--color-border)',
  mark: cn(
    'relative z-[1] inline-flex items-center justify-center shrink-0 w-[20px] h-[20px] mbs-[1px]',
    'rounded-(--radius-full) border border-solid bg-(--color-background-card)',
  ),
  markByStatus: {
    pending: 'border-(--color-border) text-(--color-icon-disabled)',
    running: 'border-(--color-accent) text-(--color-accent)',
    waiting: 'border-(--color-warning) text-(--color-warning) bg-(--color-warning-muted)',
    done: 'border-(--color-border) text-(--color-icon-secondary)',
    failed: 'border-(--color-error) text-(--color-error) bg-(--color-error-muted)',
  },
  body: 'flex flex-col gap-(--spacing-0-5) min-w-0 flex-1',
  row: 'flex items-baseline gap-(--spacing-2) min-w-0',
  title: cn('flex-1 min-w-0', text.body, 'text-(--color-text-primary)'),
  titlePending: 'text-(--color-text-secondary)',
  titleFailed: 'text-(--color-error)',
  time: cn('shrink-0 tabular-nums text-(--color-text-secondary)', text.supporting),
  meta: cn('flex flex-wrap items-center gap-x-(--spacing-1) min-w-0 text-(--color-text-secondary)', text.supporting),
  actor: 'font-(number:--font-weight-medium) text-(--color-text-primary)',
  toggle: cn(
    'inline-flex items-center gap-(--spacing-1) self-start p-0 mbs-(--spacing-0-5) border-0 bg-transparent cursor-pointer',
    'rounded-(--radius-element) text-(--color-text-accent) font-(number:--font-weight-medium)',
    text.supporting,
    focusOutlineStyles.focusVisible,
  ),
  chevron:
    'inline-flex [transition:transform_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]',
  chevronOpen: '[transform:rotate(180deg)]',
  detail: cn(
    'mbs-(--spacing-1) p-(--spacing-2) rounded-(--radius-element) bg-(--color-background-muted)',
    'text-(--color-text-primary) min-w-0 overflow-auto',
    text.supporting,
  ),
  empty: cn('py-(--spacing-2) text-(--color-text-secondary)', text.supporting),
} as const;

/**
 * The activity history of an agent run, oldest first: messages, tool calls,
 * steps, approvals, checkpoints, handoffs and errors on a vertical rail,
 * each with its status, time, actor and an expandable detail.
 *
 * @agentGuidance
 * The activity history of an agent run, oldest first: messages, tool calls,
 * steps, approvals, checkpoints, handoffs and errors on a vertical rail, each
 * with status, time, actor and an expandable detail. It stands on its own,
 * outside a chat: run detail pages, side panels and activity feeds.
 *
 * Don't:
 * - Use it inside an assistant message for the tools that reply used; use
 *   ChatToolCalls.
 * - Use it for steps the agent has not taken yet; use AgentPlan.
 *
 * @example
 * ```
 * <AgentRunTimeline
 *   events={[
 *     {key: '1', kind: 'message', title: 'Asked to refund order #4821', time: '10:02'},
 *     {key: '2', kind: 'tool', title: 'Looked up the order', time: '10:02'},
 *     {key: '3', kind: 'approval', title: 'Waiting for approval', status: 'waiting'},
 *   ]}
 * />
 * ```
 */
export function AgentRunTimeline({
  events,
  label,
  emptyState,
  isLive = false,
  defaultExpandedKeys,
  className,
  style,
  ref,
  ...props
}: AgentRunTimelineProps) {
  const t = useTranslator();
  const id = useId();
  const announce = useAnnounce();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(defaultExpandedKeys ?? []),
  );

  const last = events[events.length - 1];
  const lastKey = last?.key;
  const lastAnnounced = useRef(lastKey);
  useEffect(() => {
    if (!isLive || lastKey == null || lastAnnounced.current === lastKey) return;
    lastAnnounced.current = lastKey;
    if (typeof last?.title === 'string') announce(last.title);
  }, [isLive, lastKey, last, announce]);

  const toggle = (key: string) =>
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const rootProps = mergeProps(
    themeProps('agent-run-timeline'),
    {className: styles.root},
    className,
    style,
  );

  if (events.length === 0) {
    return (
      <ol ref={ref} aria-label={label ?? t('@solo.agentRunTimeline.label')} {...rootProps} {...props}>
        <li className={styles.empty}>{emptyState ?? t('@solo.agentRunTimeline.empty')}</li>
      </ol>
    );
  }

  return (
    <ol ref={ref} aria-label={label ?? t('@solo.agentRunTimeline.label')} {...rootProps} {...props}>
      {events.map(event => {
        const kind = event.kind ?? 'step';
        const status = event.status ?? (kind === 'error' ? 'failed' : 'done');
        const isOpen = expanded.has(event.key);
        const detailId = `${id}-${event.key}-detail`;
        return (
          <li
            key={event.key}
            className={styles.item}
            data-kind={kind}
            data-status={status}
            aria-current={status === 'running' ? 'step' : undefined}>
            <span aria-hidden="true" data-agent-run-rail="" className={styles.rail} />
            <span aria-hidden="true" className={cn(styles.mark, styles.markByStatus[status])}>
              {status === 'running' ? (
                <Spinner size="sm" shade="subtle" aria-hidden="true" />
              ) : (
                <KindGlyph kind={kind} />
              )}
            </span>
            <div className={styles.body}>
              <div className={styles.row}>
                <span
                  className={cn(
                    styles.title,
                    status === 'pending' && styles.titlePending,
                    status === 'failed' && styles.titleFailed,
                  )}>
                  {event.title}
                  {status !== 'done' && <VisuallyHidden>{` (${t(STATUS_KEYS[status])})`}</VisuallyHidden>}
                </span>
                {event.time != null && <span className={styles.time}>{event.time}</span>}
              </div>
              {(event.actor != null || event.description != null) && (
                <div className={styles.meta}>
                  {event.actor != null && <span className={styles.actor}>{event.actor}</span>}
                  {event.actor != null && event.description != null && <span aria-hidden="true">·</span>}
                  {event.description != null && <span>{event.description}</span>}
                </div>
              )}
              {event.detail != null && (
                <>
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={isOpen}
                    aria-controls={detailId}
                    onClick={() => toggle(event.key)}>
                    {isOpen ? t('@solo.agentRunTimeline.hideDetails') : t('@solo.agentRunTimeline.showDetails')}
                    <span className={cn(styles.chevron, isOpen && styles.chevronOpen)}>
                      <Icon icon="chevronDown" size="xsm" color="inherit" />
                    </span>
                  </button>
                  <div id={detailId} hidden={!isOpen} className={styles.detail}>
                    {event.detail}
                  </div>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

AgentRunTimeline.displayName = 'AgentRunTimeline';
