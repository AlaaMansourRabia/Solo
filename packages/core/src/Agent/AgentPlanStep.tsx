'use client';

/**
 * @file AgentPlanStep.tsx
 * @input Uses React, Icon, IconButton, Spinner, VisuallyHidden, the i18n translator and theme tokens
 * @output Exports AgentPlanStep, AgentPlanStepProps, AgentPlanStepItem, AgentPlanStepStatus
 * @position Agent component — one step row of an AgentPlan
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentPlanStep.doc.mjs
 * - /packages/core/src/Agent/AgentPlan.test.tsx
 * - /packages/core/src/Agent/_kitB.ts (exports if types change)
 * - /apps/storybook/stories/AgentPlan.stories.tsx
 */

import type {ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Icon} from '../Icon';
import {IconButton} from '../IconButton';
import {Spinner} from '../Spinner';
import {VisuallyHidden} from '../VisuallyHidden';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

/** Where a plan step stands. `waiting` means it is blocked on a person. */
export type AgentPlanStepStatus =
  | 'pending'
  | 'running'
  | 'waiting'
  | 'done'
  | 'skipped'
  | 'failed';

/** One step of an agent plan, as an agent framework would return it. */
export interface AgentPlanStepItem {
  /** Stable id of the step. */
  key: string;
  /** What the step does ("Check seat availability"). */
  title: ReactNode;
  /**
   * Plain-text title used in the edit buttons' accessible names. Needed only
   * when `title` is not a string.
   */
  titleText?: string;
  /** One line of extra context under the title. */
  description?: ReactNode;
  /** @default 'pending' */
  status?: AgentPlanStepStatus;
  /** Content shown under the step, such as an AgentApproval while it waits. */
  detail?: ReactNode;
  /** How long the step took ("1.2s"), shown on the end side. */
  duration?: ReactNode;
}

export interface AgentPlanStepProps
  extends Omit<BaseProps<HTMLLIElement>, 'title'> {
  ref?: React.Ref<HTMLLIElement>;
  /** Zero-based position in the plan; the pending mark shows index + 1. */
  index: number;
  /** What the step does. */
  title: ReactNode;
  /** Plain-text title for the edit buttons' accessible names when title is not a string. */
  titleText?: string;
  /** One line of extra context under the title. */
  description?: ReactNode;
  /** @default 'pending' */
  status?: AgentPlanStepStatus;
  /** Content shown under the step, such as an AgentApproval. */
  detail?: ReactNode;
  /** How long the step took, shown on the end side. */
  duration?: ReactNode;
  /**
   * Moves the step earlier. Passing any of the three edit callbacks shows the
   * edit buttons; a missing one is shown disabled.
   */
  onMoveUp?: () => void;
  /** Moves the step later. */
  onMoveDown?: () => void;
  /** Removes the step from the plan. */
  onRemove?: () => void;
}

const STATUS_KEYS: Record<AgentPlanStepStatus, string> = {
  pending: '@solo.agentPlan.step.pending',
  running: '@solo.agentPlan.step.running',
  waiting: '@solo.agentPlan.step.waiting',
  done: '@solo.agentPlan.step.done',
  skipped: '@solo.agentPlan.step.skipped',
  failed: '@solo.agentPlan.step.failed',
};

const styles = {
  root: cn(
    'relative flex gap-(--spacing-2) pbe-(--spacing-3) last:pbe-0',
    // No connector after the last step.
    '[&:last-child>[data-agent-plan-connector]]:hidden',
  ),
  connector:
    'absolute start-[7.5px] top-[20px] bottom-[2px] w-px bg-(--color-border)',
  connectorDone: 'bg-(--color-success)',
  markColumn: 'relative z-[1] flex items-start pbs-[2px] shrink-0',
  mark: 'inline-flex items-center justify-center shrink-0 w-[16px] h-[16px] rounded-(--radius-full) bg-(--color-background-card)',
  pendingMark: cn(
    'border border-solid border-(--color-border-emphasized)',
    'text-[10px] leading-none font-(number:--font-weight-semibold) text-(--color-text-secondary)',
  ),
  skippedMark: 'border border-dashed border-(--color-icon-secondary)',
  body: 'flex flex-col gap-(--spacing-0-5) min-w-0 flex-1',
  row: 'flex items-start gap-(--spacing-2) min-w-0',
  titleBase: cn(
    'flex-1 min-w-0',
    'font-(family-name:--font-family-body) text-(length:--text-body-size) leading-(--text-body-leading)',
  ),
  titleByStatus: {
    pending: 'text-(--color-text-primary)',
    running: 'text-(--color-text-primary) font-(number:--font-weight-medium)',
    waiting: 'text-(--color-text-primary) font-(number:--font-weight-medium)',
    done: 'text-(--color-text-secondary)',
    skipped: 'text-(--color-text-secondary) line-through',
    failed: 'text-(--color-error)',
  },
  description: cn(
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
    'text-(--color-text-secondary)',
  ),
  duration: cn(
    'shrink-0 font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-body-leading)',
    'text-(--color-text-secondary) tabular-nums',
  ),
  actions: 'flex items-center gap-(--spacing-0-5) shrink-0 -mbs-[2px]',
  detail: 'mbs-(--spacing-1-5)',
} as const;

function StepMark({status, index}: {status: AgentPlanStepStatus; index: number}) {
  switch (status) {
    case 'running':
      return (
        <span className={styles.mark}>
          <Spinner size="sm" shade="subtle" aria-hidden="true" />
        </span>
      );
    case 'waiting':
      return (
        <span className={styles.mark}>
          <Icon icon="warning" size="xsm" color="warning" />
        </span>
      );
    case 'done':
      return (
        <span className={styles.mark}>
          <Icon icon="success" size="xsm" color="success" />
        </span>
      );
    case 'failed':
      return (
        <span className={styles.mark}>
          <Icon icon="error" size="xsm" color="error" />
        </span>
      );
    case 'skipped':
      return <span className={cn(styles.mark, styles.skippedMark)} />;
    default:
      return <span className={cn(styles.mark, styles.pendingMark)}>{index + 1}</span>;
  }
}

/**
 * One step of an AgentPlan: a status mark, the title, optional context,
 * duration and detail, and (in an editable plan) move and remove buttons.
 *
 * @agentGuidance
 * One step of an AgentPlan. AgentPlan renders it for every item of steps;
 * render it yourself only to compose a custom plan layout inside an ordered
 * list.
 *
 * Don't:
 * - Render it outside an ordered list; it is a list item.
 * - Use it for a history of a background run; use AgentRunTimeline.
 *
 * @example
 * ```
 * <ol>
 *   <AgentPlanStep index={0} title="Find 2 seats together" status="done" />
 *   <AgentPlanStep index={1} title="Hold the seats" status="running" />
 * </ol>
 * ```
 */
export function AgentPlanStep({
  index,
  title,
  titleText,
  description,
  status = 'pending',
  detail,
  duration,
  onMoveUp,
  onMoveDown,
  onRemove,
  className,
  style,
  ref,
  ...props
}: AgentPlanStepProps) {
  const t = useTranslator();
  const name = titleText ?? (typeof title === 'string' ? title : String(index + 1));
  const isEditable = onMoveUp != null || onMoveDown != null || onRemove != null;
  return (
    <li
      ref={ref}
      aria-current={status === 'running' ? 'step' : undefined}
      {...mergeProps(
        themeProps('agent-plan-step', {status}),
        {className: styles.root},
        className,
        style,
      )}
      {...props}>
      <span
        aria-hidden="true"
        data-agent-plan-connector=""
        className={cn(styles.connector, (status === 'done' || status === 'skipped') && styles.connectorDone)}
      />
      <span className={styles.markColumn} aria-hidden="true">
        <StepMark status={status} index={index} />
      </span>
      <div className={styles.body}>
        <div className={styles.row}>
          <span className={cn(styles.titleBase, styles.titleByStatus[status])}>
            {title}
            <VisuallyHidden>{` (${t(STATUS_KEYS[status])})`}</VisuallyHidden>
          </span>
          {duration != null && <span className={styles.duration}>{duration}</span>}
          {isEditable && (
            <span className={styles.actions}>
              <IconButton
                size="sm"
                variant="ghost"
                label={t('@solo.agentPlan.moveUp', {title: name})}
                icon={<Icon icon="arrowUp" size="xsm" color="inherit" />}
                isDisabled={onMoveUp == null}
                onClick={onMoveUp}
              />
              <IconButton
                size="sm"
                variant="ghost"
                label={t('@solo.agentPlan.moveDown', {title: name})}
                icon={<Icon icon="arrowDown" size="xsm" color="inherit" />}
                isDisabled={onMoveDown == null}
                onClick={onMoveDown}
              />
              <IconButton
                size="sm"
                variant="ghost"
                label={t('@solo.agentPlan.removeStep', {title: name})}
                icon={<Icon icon="close" size="xsm" color="inherit" />}
                isDisabled={onRemove == null}
                onClick={onRemove}
              />
            </span>
          )}
        </div>
        {description != null && <span className={styles.description}>{description}</span>}
        {detail != null && <div className={styles.detail}>{detail}</div>}
      </div>
    </li>
  );
}

AgentPlanStep.displayName = 'AgentPlanStep';
