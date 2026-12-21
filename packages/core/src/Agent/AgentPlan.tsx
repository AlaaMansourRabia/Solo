'use client';

/**
 * @file AgentPlan.tsx
 * @input Uses React, AgentPlanStep, ProgressBar, Icon, the i18n translator and theme tokens
 * @output Exports AgentPlan, AgentPlanProps
 * @position Agent component — the steps an AI agent intends to take
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentPlan.doc.mjs
 * - /packages/core/src/Agent/AgentPlan.test.tsx
 * - /packages/core/src/Agent/_kitB.ts (exports if types change)
 * - /apps/storybook/stories/AgentPlan.stories.tsx
 */

import {useId, useState, type ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Icon} from '../Icon';
import {ProgressBar} from '../ProgressBar';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {focusOutlineStyles} from '../utils/focusOutline.styles';
import {themeProps} from '../utils/themeProps';
import {AgentPlanStep, type AgentPlanStepItem} from './AgentPlanStep';

export interface AgentPlanProps extends Omit<BaseProps<HTMLElement>, 'title'> {
  ref?: React.Ref<HTMLElement>;
  /** The steps, in order. */
  steps: AgentPlanStepItem[];
  /** Heading of the plan. Defaults to the translated "Plan". */
  title?: ReactNode;
  /**
   * Lets people reorder and remove steps before the agent runs them. Changes
   * are reported through onStepsChange.
   * @default false
   */
  isEditable?: boolean;
  /** Called with the reordered or shortened list when a person edits the plan. */
  onStepsChange?: (steps: AgentPlanStepItem[]) => void;
  /** Footer content, such as a "Run plan" button. */
  actions?: ReactNode;
  /**
   * Makes the header a disclosure button that shows and hides the steps.
   * @default false
   */
  isCollapsible?: boolean;
  /**
   * Whether a collapsible plan starts expanded.
   * @default true
   */
  defaultIsExpanded?: boolean;
}

const styles = {
  root: cn(
    'flex flex-col gap-(--spacing-3) p-(--spacing-3)',
    'rounded-(--radius-container) border border-solid border-(--color-border) bg-(--color-background-card)',
  ),
  header: 'flex flex-col gap-(--spacing-1-5)',
  headerRow: 'flex items-center gap-(--spacing-2) min-w-0',
  title: cn(
    'flex-1 min-w-0 m-0',
    'font-(family-name:--font-family-body) text-(length:--text-label-size) leading-(--text-label-leading)',
    'font-(number:--font-weight-semibold) text-(--color-text-primary)',
  ),
  toggle: cn(
    'flex flex-1 items-center gap-(--spacing-1-5) min-w-0 p-0 border-0 bg-transparent text-start cursor-pointer',
    'rounded-(--radius-element)',
    focusOutlineStyles.focusVisible,
  ),
  chevron:
    'inline-flex shrink-0 text-(--color-text-secondary) [transition:transform_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]',
  chevronCollapsed: '[transform:rotate(-90deg)] rtl:[transform:rotate(90deg)]',
  progress: cn(
    'shrink-0 font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
    'text-(--color-text-secondary) tabular-nums',
  ),
  list: 'flex flex-col m-0 p-0 list-none',
  actions: 'flex items-center justify-end gap-(--spacing-2) pbs-(--spacing-1)',
} as const;

function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * The steps an AI agent intends to take, each marked pending, running,
 * waiting for a person, done, skipped or failed, with overall progress.
 *
 * @agentGuidance
 * The steps an AI agent intends to take, each marked pending, running, waiting
 * for a person, done, skipped or failed, with overall progress. Show it before
 * a multi-step task so people can review and edit it, and while it runs so they
 * can see where the agent is.
 *
 * Don't:
 * - Use it for a history of what a background agent already did; use
 *   AgentRunTimeline.
 * - Use it for a form wizard a person fills in; use Stepper.
 * - Show a one-step task as a plan; use AgentStatus.
 *
 * @example
 * ```
 * <AgentPlan
 *   steps={[
 *     {key: 'find', title: 'Find 2 seats together', status: 'done'},
 *     {key: 'hold', title: 'Hold the seats for 10 minutes', status: 'running'},
 *     {key: 'pay', title: 'Pay with the saved card'},
 *   ]}
 * />
 * ```
 */
export function AgentPlan({
  steps,
  title,
  isEditable = false,
  onStepsChange,
  actions,
  isCollapsible = false,
  defaultIsExpanded = true,
  className,
  style,
  ref,
  ...props
}: AgentPlanProps) {
  const t = useTranslator();
  const id = useId();
  const titleId = `${id}-title`;
  const listId = `${id}-list`;
  const [isExpanded, setIsExpanded] = useState(defaultIsExpanded);
  const expanded = !isCollapsible || isExpanded;

  const total = steps.length;
  const done = steps.filter(s => s.status === 'done' || s.status === 'skipped').length;
  const progressText = t('@solo.agentPlan.progress', {done, total});
  const hasFailed = steps.some(s => s.status === 'failed');
  const heading = title ?? t('@solo.agentPlan.title');

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      {...mergeProps(
        themeProps('agent-plan', {editable: isEditable ? 'true' : undefined}),
        {className: styles.root},
        className,
        style,
      )}
      {...props}>
      <div className={styles.header}>
        <div className={styles.headerRow}>
          {isCollapsible ? (
            <h3 className={styles.title}>
              <button
                type="button"
                id={titleId}
                className={styles.toggle}
                aria-expanded={isExpanded}
                aria-controls={listId}
                onClick={() => setIsExpanded(v => !v)}>
                <span className={cn(styles.chevron, !isExpanded && styles.chevronCollapsed)}>
                  <Icon icon="chevronDown" size="xsm" color="inherit" />
                </span>
                <span>{heading}</span>
              </button>
            </h3>
          ) : (
            <h3 id={titleId} className={styles.title}>
              {heading}
            </h3>
          )}
          <span className={styles.progress} aria-hidden="true">
            {progressText}
          </span>
        </div>
        <ProgressBar
          value={done}
          max={Math.max(total, 1)}
          label={progressText}
          isLabelHidden
          variant={hasFailed ? 'error' : done === total && total > 0 ? 'success' : 'accent'}
        />
      </div>
      {expanded && (
        <ol id={listId} className={styles.list}>
          {steps.map((step, i) => {
            const {key, ...item} = step;
            const editProps =
              isEditable && onStepsChange
                ? {
                    onMoveUp: i > 0 ? () => onStepsChange(move(steps, i, i - 1)) : undefined,
                    onMoveDown: i < total - 1 ? () => onStepsChange(move(steps, i, i + 1)) : undefined,
                    onRemove: () => onStepsChange(steps.filter((_, j) => j !== i)),
                  }
                : {};
            return <AgentPlanStep key={key} index={i} {...item} {...editProps} />;
          })}
        </ol>
      )}
      {actions != null && expanded && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}

AgentPlan.displayName = 'AgentPlan';
