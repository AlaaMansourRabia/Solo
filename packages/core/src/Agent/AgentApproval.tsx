'use client';

/**
 * @file AgentApproval.tsx
 * @input Uses React, Badge, Button, CheckboxInput, Icon, Timer, the i18n translator and theme tokens
 * @output Exports AgentApproval, AgentApprovalProps, AgentApprovalRisk, AgentApprovalStatus, AgentApprovalDetail
 * @position Agent component — an agent asks a person for permission before it acts
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentApproval.doc.mjs
 * - /packages/core/src/Agent/AgentApproval.test.tsx
 * - /packages/core/src/Agent/_kitB.ts (exports if types change)
 * - /apps/storybook/stories/AgentApproval.stories.tsx
 */

import {useId, useState, type ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Badge, type BadgeVariant} from '../Badge';
import {Button} from '../Button';
import {CheckboxInput} from '../CheckboxInput';
import {Icon, type IconName} from '../Icon';
import {Timer} from '../Timer';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

export type AgentApprovalRisk = 'low' | 'medium' | 'high';
export type AgentApprovalStatus = 'pending' | 'allowed' | 'denied' | 'expired';

/** One labelled fact about the action ("Seats" → "B14, B15"). */
export interface AgentApprovalDetail {
  label: ReactNode;
  value: ReactNode;
}

export interface AgentApprovalProps extends Omit<BaseProps<HTMLDivElement>, 'title'> {
  ref?: React.Ref<HTMLDivElement>;
  /** The action in plain words, with its key numbers ("Book 2 seats for SAR 640"). */
  title: ReactNode;
  /** Why the agent wants to do it, or what happens next. */
  description?: ReactNode;
  /** The facts a person needs to decide, as label/value pairs. */
  details?: AgentApprovalDetail[];
  /** How hard the action is to undo. Shown as a badge. */
  risk?: AgentApprovalRisk;
  /** Which agent is asking, when several may ask. */
  agentName?: ReactNode;
  /** Called when the person allows the action; `always` is the "Always allow" choice. */
  onAllow?: (options: {always: boolean}) => void;
  /** Called when the person denies the action. */
  onDeny?: () => void;
  /** Shows an Edit button that lets the person change the action first. */
  onEdit?: () => void;
  /**
   * Shows an "Always allow this action" checkbox.
   * @default false
   */
  canAlwaysAllow?: boolean;
  /** When the request lapses (epoch milliseconds). Shows a countdown. */
  expiresAt?: number;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /**
   * The outcome. Anything but pending collapses the card to one line.
   * @default 'pending'
   */
  status?: AgentApprovalStatus;
  /** Replaces the "Allow" text, e.g. "Book seats". */
  allowLabel?: string;
  /** Replaces the "Deny" text, e.g. "Not now". */
  denyLabel?: string;
}

const RISK_BADGE: Record<AgentApprovalRisk, BadgeVariant> = {
  low: 'neutral',
  medium: 'warning',
  high: 'error',
};

const OUTCOME: Record<Exclude<AgentApprovalStatus, 'pending'>, {icon: IconName; color: 'success' | 'error' | 'secondary'; key: string}> = {
  allowed: {icon: 'success', color: 'success', key: '@solo.agentApproval.allowed'},
  denied: {icon: 'error', color: 'error', key: '@solo.agentApproval.denied'},
  expired: {icon: 'clock', color: 'secondary', key: '@solo.agentApproval.expired'},
};

const text = {
  supporting:
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
  body: 'font-(family-name:--font-family-body) text-(length:--text-body-size) leading-(--text-body-leading)',
};

const styles = {
  root: cn(
    'flex flex-col gap-(--spacing-2) p-(--spacing-3)',
    'rounded-(--radius-container) border border-solid border-(--color-border) bg-(--color-background-card)',
    '[border-inline-start-width:3px] [border-inline-start-color:var(--color-warning)] shadow-(--shadow-low)',
  ),
  rootHigh: '[border-inline-start-color:var(--color-error)]',
  eyebrow: cn('flex items-center gap-(--spacing-1-5) min-w-0', text.supporting),
  eyebrowLabel: 'font-(number:--font-weight-semibold) text-(--color-text-primary)',
  agentName: 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-(--color-text-secondary)',
  badge: 'ms-auto shrink-0',
  title: cn('m-0', text.body, 'font-(number:--font-weight-semibold) text-(--color-text-primary)'),
  description: cn('m-0', text.supporting, 'text-(--color-text-secondary)'),
  details: cn(
    'grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-(--spacing-3) gap-y-(--spacing-1) m-0',
    'p-(--spacing-2) rounded-(--radius-element) bg-(--color-background-muted)',
    text.supporting,
  ),
  dt: 'text-(--color-text-secondary)',
  dd: 'm-0 min-w-0 text-(--color-text-primary) font-(number:--font-weight-medium)',
  footer: 'flex flex-wrap items-center gap-x-(--spacing-3) gap-y-(--spacing-2) pbs-(--spacing-1)',
  footerStart: 'flex flex-wrap items-center gap-(--spacing-3) min-w-0 me-auto',
  expiry: cn('inline-flex items-center gap-(--spacing-1) text-(--color-text-secondary)', text.supporting),
  buttons: 'flex items-center gap-(--spacing-2) ms-auto',
  resolved: cn(
    'flex items-center gap-(--spacing-1-5) min-w-0 py-(--spacing-1)',
    text.supporting,
  ),
  resolvedLabel: 'shrink-0 font-(number:--font-weight-medium) text-(--color-text-primary)',
  resolvedTitle: 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-(--color-text-secondary)',
} as const;

/**
 * A card where an AI agent asks a person for permission before an action:
 * what it will do, the facts needed to decide, how risky it is, and Allow /
 * Deny (plus optional Edit, "Always allow" and a time limit). Once decided it
 * collapses to a one-line record of the outcome.
 *
 * @agentGuidance
 * A card where an AI agent asks a person for permission before an action with
 * consequences: what it will do, the facts needed to decide, how risky it is,
 * and Allow / Deny. Once decided it collapses to a one-line record of the
 * outcome.
 *
 * Don't:
 * - Ask for every small, reversible step; people learn to click Allow without
 *   reading.
 * - Use it to confirm a destructive action the person started themselves; use
 *   AlertDialog.
 *
 * @example
 * ```
 * <AgentApproval
 *   title="Book 2 seats for SAR 640"
 *   details={[{label: 'Seats', value: 'Row B, 14–15'}, {label: 'Card', value: 'Visa •• 4821'}]}
 *   risk="medium"
 *   onAllow={() => book()}
 *   onDeny={() => cancel()}
 * />
 * ```
 */
export function AgentApproval({
  title,
  description,
  details,
  risk,
  agentName,
  onAllow,
  onDeny,
  onEdit,
  canAlwaysAllow = false,
  expiresAt,
  onExpire,
  status = 'pending',
  allowLabel,
  denyLabel,
  className,
  style,
  ref,
  ...props
}: AgentApprovalProps) {
  const t = useTranslator();
  const id = useId();
  const titleId = `${id}-title`;
  const [always, setAlways] = useState(false);

  if (status !== 'pending') {
    const outcome = OUTCOME[status];
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={titleId}
        {...mergeProps(
          themeProps('agent-approval', {status, risk}),
          {className: styles.resolved},
          className,
          style,
        )}
        {...props}>
        <Icon icon={outcome.icon} size="xsm" color={outcome.color} />
        <span className={styles.resolvedLabel}>{t(outcome.key)}</span>
        <span aria-hidden="true" className={styles.resolvedTitle}>
          ·
        </span>
        <span id={titleId} className={styles.resolvedTitle}>
          {title}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      {...mergeProps(
        themeProps('agent-approval', {status, risk}),
        {className: cn(styles.root, risk === 'high' && styles.rootHigh)},
        className,
        style,
      )}
      {...props}>
      <div className={styles.eyebrow}>
        <Icon icon="warning" size="xsm" color="warning" />
        <span className={styles.eyebrowLabel}>{t('@solo.agentApproval.eyebrow')}</span>
        {agentName != null && (
          <>
            <span aria-hidden="true" className={styles.agentName}>
              ·
            </span>
            <span className={styles.agentName}>{agentName}</span>
          </>
        )}
        {risk != null && (
          <Badge
            className={styles.badge}
            variant={RISK_BADGE[risk]}
            label={t(`@solo.agentApproval.risk.${risk}`)}
          />
        )}
      </div>
      <p id={titleId} className={styles.title}>
        {title}
      </p>
      {description != null && <p className={styles.description}>{description}</p>}
      {details != null && details.length > 0 && (
        <dl className={styles.details}>
          {details.map((d, i) => (
            <div key={i} className="contents">
              <dt className={styles.dt}>{d.label}</dt>
              <dd className={styles.dd}>{d.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.footer}>
        {(canAlwaysAllow || expiresAt != null) && (
          <div className={styles.footerStart}>
            {canAlwaysAllow && (
              <CheckboxInput
                label={t('@solo.agentApproval.alwaysAllow')}
                value={always}
                onChange={checked => setAlways(checked)}
              />
            )}
            {expiresAt != null && (
              <span className={styles.expiry}>
                <Icon icon="clock" size="xsm" color="secondary" />
                <span>{t('@solo.agentApproval.expiresIn')}</span>
                <Timer endTime={expiresAt} onComplete={onExpire} type="supporting" color="secondary" />
              </span>
            )}
          </div>
        )}
        <div className={styles.buttons}>
          {onEdit != null && (
            <Button size="sm" variant="ghost" label={t('@solo.agentApproval.edit')} onClick={onEdit} />
          )}
          <Button
            size="sm"
            variant="secondary"
            label={denyLabel ?? t('@solo.agentApproval.deny')}
            onClick={() => onDeny?.()}
          />
          <Button
            size="sm"
            variant="primary"
            label={allowLabel ?? t('@solo.agentApproval.allow')}
            onClick={() => onAllow?.({always})}
          />
        </div>
      </div>
    </div>
  );
}

AgentApproval.displayName = 'AgentApproval';
