'use client';

/**
 * @file AgentStatus.tsx
 * @input Uses React, Icon, Spinner, the i18n translator and theme tokens
 * @output Exports AgentStatus, AgentStatusProps, AgentStatusValue
 * @position Agent component — compact status of an AI agent or agent run
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentStatus.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/AgentStatus.test.tsx
 * - /packages/core/src/Agent/index.ts (exports if types change)
 * - /apps/storybook/stories/AgentStatus.stories.tsx
 */

import type {ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Icon, type IconName} from '../Icon';
import {Spinner} from '../Spinner';
import {VisuallyHidden} from '../VisuallyHidden';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

/** What an agent is doing right now. */
export type AgentStatusValue =
  | 'idle'
  | 'thinking'
  | 'working'
  | 'waiting'
  | 'paused'
  | 'done'
  | 'error';

export type AgentStatusSize = 'sm' | 'md';

export interface AgentStatusProps extends BaseProps<HTMLSpanElement> {
  ref?: React.Ref<HTMLSpanElement>;
  /** What the agent is doing. `waiting` means it is blocked on a person. */
  status: AgentStatusValue;
  /**
   * Visible text. Defaults to the translated status name ("Working",
   * "Needs you", …). Pass a more specific phrase when you have one
   * ("Booking seats").
   */
  label?: ReactNode;
  /**
   * Hides the text and keeps only the mark. The status name stays available
   * to screen readers and as a tooltip-free accessible name.
   * @default false
   */
  isLabelHidden?: boolean;
  /** @default 'md' */
  size?: AgentStatusSize;
  /**
   * Announces status changes through a polite live region. Turn it on for
   * the one status that represents the current run, never for every row of
   * a list.
   * @default false
   */
  isLive?: boolean;
}

const STATUS_KEYS: Record<AgentStatusValue, string> = {
  idle: '@solo.agentStatus.idle',
  thinking: '@solo.agentStatus.thinking',
  working: '@solo.agentStatus.working',
  waiting: '@solo.agentStatus.waiting',
  paused: '@solo.agentStatus.paused',
  done: '@solo.agentStatus.done',
  error: '@solo.agentStatus.error',
};

const ICONS: Partial<Record<AgentStatusValue, IconName>> = {
  waiting: 'warning',
  paused: 'stop',
  done: 'success',
  error: 'error',
};

const styles = {
  root: cn(
    'inline-flex items-center gap-(--spacing-1-5) min-w-0 align-middle',
    'font-(family-name:--font-family-body) font-(number:--font-weight-medium)',
  ),
  sm: 'text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
  md: 'text-(length:--text-body-size) leading-(--text-body-leading)',
  mark: 'relative inline-flex items-center justify-center shrink-0 w-[16px] h-[16px]',
  label: 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap',
  idleDot:
    'w-[8px] h-[8px] rounded-(--radius-full) border-[1.5px] border-solid border-(--color-icon-secondary)',
  thinkingDots: 'inline-flex items-center gap-[2px]',
  thinkingDot: cn(
    'w-[4px] h-[4px] rounded-(--radius-full) bg-current',
    '[animation:solo-agent-thinking_1.2s_ease-in-out_infinite] motion-reduce:[animation:none]',
  ),
  // Text colours: secondary for calm states, semantic ink for the rest.
  idle: 'text-(--color-text-secondary)',
  thinking: 'text-(--color-accent)',
  working: 'text-(--color-accent)',
  waiting: 'text-(--color-text-primary) [&_[data-agent-status-mark]]:text-(--color-warning)',
  paused: 'text-(--color-text-secondary)',
  done: 'text-(--color-text-primary) [&_[data-agent-status-mark]]:text-(--color-success)',
  error: 'text-(--color-error)',
} as const;

function Mark({status}: {status: AgentStatusValue}) {
  if (status === 'idle') return <span className={styles.idleDot} />;
  if (status === 'working') return <Spinner size="sm" shade="subtle" aria-hidden="true" />;
  if (status === 'thinking') {
    return (
      <span className={styles.thinkingDots}>
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className={styles.thinkingDot}
            style={{animationDelay: `${i * 0.15}s`}}
          />
        ))}
      </span>
    );
  }
  return <Icon icon={ICONS[status] ?? 'info'} size="xsm" color="inherit" />;
}

/**
 * A compact, labelled status for an AI agent or one run of it: idle,
 * thinking, working, needs you, paused, done or failed.
 *
 * Every status has its own mark (dots, spinner, warning, stop, check,
 * cross), so it never relies on colour alone.
 *
 * @agentGuidance
 * A compact, labelled status for an AI agent or one run of it. Use it wherever
 * people scan many agents (navigation, tables, tabs, headers) and need to see
 * which ones need them. Every status has its own mark, so it never relies on
 * colour alone.
 *
 * Don't:
 * - Use it for system health or presence; use StatusDot or Badge.
 * - Show per-step progress with it; AgentPlan already marks each step.
 *
 * @example
 * ```
 * <AgentStatus status="working" />
 * <AgentStatus status="waiting" label="Needs your approval" />
 * <AgentStatus status="done" isLabelHidden />
 * ```
 */
export function AgentStatus({
  status,
  label,
  isLabelHidden = false,
  size = 'md',
  isLive = false,
  className,
  style,
  ref,
  ...props
}: AgentStatusProps) {
  const t = useTranslator();
  const text = label ?? t(STATUS_KEYS[status]);
  return (
    <span
      ref={ref}
      {...(isLive ? {role: 'status', 'aria-live': 'polite' as const} : {})}
      {...mergeProps(
        themeProps('agent-status', {status, size}),
        {className: cn(styles.root, styles[size], styles[status])},
        className,
        style,
      )}
      {...props}>
      <span className={styles.mark} aria-hidden="true" data-agent-status-mark="">
        <Mark status={status} />
      </span>
      {isLabelHidden ? (
        <VisuallyHidden>{text}</VisuallyHidden>
      ) : (
        <span className={styles.label}>{text}</span>
      )}
    </span>
  );
}

AgentStatus.displayName = 'AgentStatus';
