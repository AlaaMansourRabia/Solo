'use client';

/**
 * @file AgentCheckpoint.tsx
 * @input Uses React, Button, Icon, the i18n translator and theme tokens
 * @output Exports AgentCheckpoint, AgentCheckpointProps
 * @position Agent component — a restore point inside a transcript or run timeline
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentCheckpoint.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/AgentCheckpoint.test.tsx
 * - /packages/core/src/Agent/_kitA.ts (exports if types change)
 * - /apps/storybook/stories/AgentCheckpoint.stories.tsx
 */

import {useId, type ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Button} from '../Button';
import {Icon} from '../Icon';
import {useTranslator} from '../i18n';
import {mergeProps, rtlStyles} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

export interface AgentCheckpointProps extends BaseProps<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
  /** Name of the restore point. Defaults to the translated "Checkpoint". */
  label?: ReactNode;
  /** What the point captures, e.g. "Before booking seats". */
  description?: ReactNode;
  /** When the checkpoint was made, already formatted ("10:42"). */
  time?: ReactNode;
  /**
   * Restores the conversation and the agent's work to this point. When set,
   * a Restore button is shown at the end of the row.
   */
  onRestore?: () => void;
  /**
   * Marks this checkpoint as the one the person returned to. Replaces the
   * Restore button with a confirmation.
   * @default false
   */
  isRestored?: boolean;
}

const styles = {
  root: cn(
    'flex items-center gap-(--spacing-2) min-h-[32px] py-(--spacing-1)',
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
  ),
  line: 'flex-1 min-w-[16px] h-0 border-t border-dashed border-(--color-border)',
  chip: cn(
    'inline-flex items-center gap-(--spacing-1-5) min-w-0 max-w-full',
    'px-(--spacing-2) py-(--spacing-0-5) rounded-(--radius-full)',
    'bg-(--color-background-muted) text-(--color-text-secondary)',
  ),
  chipRestored: 'bg-(--color-accent-muted) text-(--color-text-primary)',
  glyph: 'inline-flex items-center justify-center shrink-0 w-[14px] h-[14px] text-(--color-icon-secondary)',
  glyphRestored: 'text-(--color-accent)',
  label: 'shrink-0 font-(number:--font-weight-medium) text-(--color-text-primary)',
  description: 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap',
  separator: 'shrink-0 text-(--color-text-disabled)',
  time: 'shrink-0 tabular-nums',
  restored: 'inline-flex items-center gap-(--spacing-1) shrink-0 text-(--color-accent) font-(number:--font-weight-medium)',
} as const;

function FlagGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
      <path
        d="M3.5 14V2.5m0 0h7.2l-1.4 2.75L10.7 8H3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UndoGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" className={rtlStyles.mirror}>
      <path
        d="M5.5 3.5 2.5 6.5l3 3M2.75 6.5H10a3.5 3.5 0 0 1 0 7H7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A restore point inside a chat transcript or an agent run: a dashed rule
 * with a labelled chip and, when the work can be rolled back, a Restore
 * button.
 *
 * @agentGuidance
 * A restore point inside a chat transcript or an agent run. Place it before an
 * agent does something with side effects (bookings, edits, messages) so the
 * person can return the conversation and the work to that moment.
 *
 * Don't:
 * - Use it as a date separator; use ChatSystemMessage with variant="divider".
 * - Offer Restore when the action cannot actually be undone, such as a sent
 *   payment.
 *
 * @example
 * ```
 * <AgentCheckpoint description="Before booking seats" time="10:42" onRestore={restore} />
 * <AgentCheckpoint description="Before booking seats" isRestored />
 * ```
 */
export function AgentCheckpoint({
  label,
  description,
  time,
  onRestore,
  isRestored = false,
  className,
  style,
  ref,
  ...props
}: AgentCheckpointProps) {
  const t = useTranslator();
  const labelId = useId();
  const text = label ?? t('@solo.agentCheckpoint.label');
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={labelId}
      {...mergeProps(
        themeProps('agent-checkpoint', {restored: isRestored ? 'true' : undefined}),
        {className: styles.root},
        className,
        style,
      )}
      {...props}>
      <span className={styles.line} aria-hidden="true" />
      <span className={cn(styles.chip, isRestored && styles.chipRestored)}>
        <span className={cn(styles.glyph, isRestored && styles.glyphRestored)}>
          <FlagGlyph />
        </span>
        <span id={labelId} className={styles.label}>
          {text}
        </span>
        {description != null && description !== false && (
          <>
            <span className={styles.separator} aria-hidden="true">
              ·
            </span>
            <span className={styles.description}>{description}</span>
          </>
        )}
        {time != null && time !== false && (
          <>
            <span className={styles.separator} aria-hidden="true">
              ·
            </span>
            <span className={styles.time}>{time}</span>
          </>
        )}
      </span>
      <span className={styles.line} aria-hidden="true" />
      {isRestored ? (
        <span className={styles.restored} role="status">
          <Icon icon="check" size="xsm" color="inherit" />
          {t('@solo.agentCheckpoint.restored')}
        </span>
      ) : onRestore ? (
        <Button
          label={t('@solo.agentCheckpoint.restore')}
          variant="ghost"
          size="sm"
          icon={<UndoGlyph />}
          onClick={() => onRestore()}
        />
      ) : null}
    </div>
  );
}

AgentCheckpoint.displayName = 'AgentCheckpoint';
