'use client';

/**
 * @file AgentHandoff.tsx
 * @input Uses React, Avatar, Button, Icon, Spinner, the i18n translator and theme tokens
 * @output Exports AgentHandoff, AgentHandoffProps, AgentHandoffParty, AgentHandoffStatus, AgentHandoffKind
 * @position Agent component — a task moving from an agent to a person or another agent
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/AgentHandoff.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/AgentHandoff.test.tsx
 * - /packages/core/src/Agent/_kitA.ts (exports if types change)
 * - /apps/storybook/stories/AgentHandoff.stories.tsx
 */

import {useId, type ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Avatar} from '../Avatar';
import {Button} from '../Button';
import {Icon, type IconName} from '../Icon';
import {Spinner} from '../Spinner';
import {useTranslator} from '../i18n';
import {mergeProps, rtlStyles} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

/** One side of a handoff: the agent handing over, or who receives it. */
export interface AgentHandoffParty {
  /** Display name, also used for the avatar's initials and alt text. */
  name: string;
  /** Role or team, e.g. "Support lead" or "Billing agent". */
  role?: string;
  /** Avatar image URL. Initials are shown without it. */
  avatarSrc?: string;
}

export type AgentHandoffStatus = 'requested' | 'connecting' | 'connected' | 'declined';
export type AgentHandoffKind = 'person' | 'agent';

export interface AgentHandoffProps extends BaseProps<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
  /** Who takes over the task. */
  to: AgentHandoffParty;
  /** The agent handing the task over. */
  from?: AgentHandoffParty;
  /**
   * Whether the receiver is a person or another agent. Changes the heading
   * ("Handing over to …" or "Passing to …") and the avatar shape.
   * @default 'person'
   */
  kind?: AgentHandoffKind;
  /** @default 'requested' */
  status?: AgentHandoffStatus;
  /** Why the agent is handing over (out of its scope, needs a decision, …). */
  reason?: ReactNode;
  /** The summary the receiver gets, so nobody has to repeat themselves. */
  summary?: ReactNode;
  /**
   * Cancels the handoff. When set, a Cancel button is shown while the
   * status is requested or connecting.
   */
  onCancel?: () => void;
  /** Extra actions at the end of the footer (e.g. "Keep chatting with the agent"). */
  actions?: ReactNode;
}

const STATUS_ICONS: Partial<Record<AgentHandoffStatus, IconName>> = {
  requested: 'clock',
  connected: 'success',
  declined: 'error',
};

const styles = {
  root: cn(
    'flex flex-col gap-(--spacing-3) p-(--spacing-4)',
    'rounded-(--radius-container) border border-solid border-(--color-border)',
    'bg-(--color-background-card) shadow-(--shadow-low)',
    'font-(family-name:--font-family-body) text-(--color-text-primary)',
  ),
  parties: 'flex items-center gap-(--spacing-2)',
  party: 'flex items-center gap-(--spacing-2) min-w-0',
  partyText: 'flex flex-col min-w-0',
  partyName: cn(
    'text-(length:--text-body-size) leading-(--text-body-leading) font-(number:--font-weight-semibold)',
    'overflow-hidden text-ellipsis whitespace-nowrap',
  ),
  partyRole: cn(
    'text-(length:--text-supporting-size) leading-(--text-supporting-leading) text-(--color-text-secondary)',
    'overflow-hidden text-ellipsis whitespace-nowrap',
  ),
  arrow: 'inline-flex items-center justify-center shrink-0 w-[20px] h-[20px] text-(--color-icon-secondary)',
  heading: cn(
    'm-0 text-(length:--text-body-size) leading-(--text-body-leading) font-(number:--font-weight-semibold)',
  ),
  status: cn(
    'inline-flex items-center gap-(--spacing-1-5)',
    'text-(length:--text-supporting-size) leading-(--text-supporting-leading) font-(number:--font-weight-medium)',
  ),
  statusMark: 'inline-flex items-center justify-center shrink-0 w-[16px] h-[16px]',
  requested: 'text-(--color-text-secondary)',
  connecting: 'text-(--color-accent)',
  connected: 'text-(--color-text-primary) [&_[data-handoff-mark]]:text-(--color-success)',
  declined: 'text-(--color-error)',
  header: 'flex flex-wrap items-center justify-between gap-x-(--spacing-3) gap-y-(--spacing-1)',
  reason: 'm-0 text-(length:--text-body-size) leading-(--text-body-leading) text-(--color-text-secondary)',
  summary: cn(
    'flex flex-col gap-(--spacing-1) p-(--spacing-3)',
    'rounded-(--radius-element) bg-(--color-background-muted)',
  ),
  summaryTitle: cn(
    'm-0 text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
    'font-(number:--font-weight-semibold) text-(--color-text-secondary)',
  ),
  summaryBody: 'text-(length:--text-body-size) leading-(--text-body-leading) text-(--color-text-primary)',
  footer: 'flex flex-wrap items-center justify-end gap-(--spacing-2)',
} as const;

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true" className={rtlStyles.mirror}>
      <path
        d="M2.5 8h11m0 0L9.5 4m4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Party({party, kind}: {party: AgentHandoffParty; kind: AgentHandoffKind}) {
  return (
    <span className={styles.party}>
      {/* The name is written next to the avatar, so the avatar is decorative. */}
      <span aria-hidden="true" className="inline-flex shrink-0">
        <Avatar
          name={party.name}
          src={party.avatarSrc}
          size="md"
          shape={kind === 'agent' ? 'rounded' : 'circle'}
        />
      </span>
      <span className={styles.partyText}>
        <span className={styles.partyName}>{party.name}</span>
        {party.role != null && <span className={styles.partyRole}>{party.role}</span>}
      </span>
    </span>
  );
}

/**
 * A card that shows an agent handing a task to a person or to another
 * agent: who is involved, how far the handoff has got, why it happened and
 * the summary the receiver gets.
 *
 * @agentGuidance
 * A card that shows an agent handing a task to a person or to another agent:
 * who is involved, how far the handoff has got, why it happened and the summary
 * the receiver gets. Use it when an agent reaches the edge of what it may or
 * can do.
 *
 * Don't:
 * - Use it for an approval the agent can continue after; use AgentApproval.
 * - Hide that the receiver is another agent; set kind="agent".
 *
 * @example
 * ```
 * <AgentHandoff
 *   from={{name: 'Rafiq', role: 'Support assistant'}}
 *   to={{name: 'Huda Saleh', role: 'Billing specialist'}}
 *   status="connecting"
 *   reason="Refunds above 500 SAR need a person."
 *   summary="Double charge on order 4821, customer wants a refund to the same card."
 * />
 * ```
 */
export function AgentHandoff({
  to,
  from,
  kind = 'person',
  status = 'requested',
  reason,
  summary,
  onCancel,
  actions,
  className,
  style,
  ref,
  ...props
}: AgentHandoffProps) {
  const t = useTranslator();
  const headingId = useId();
  const heading =
    kind === 'agent'
      ? t('@solo.agentHandoff.toAgent', {name: to.name})
      : t('@solo.agentHandoff.toPerson', {name: to.name});
  const canCancel = onCancel != null && (status === 'requested' || status === 'connecting');
  const hasFooter = canCancel || (actions != null && actions !== false);

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={headingId}
      {...mergeProps(
        themeProps('agent-handoff', {kind, status}),
        {className: styles.root},
        className,
        style,
      )}
      {...props}>
      <div className={styles.parties}>
        {from != null && (
          <>
            <Party party={from} kind="agent" />
            <span className={styles.arrow}>
              <ArrowGlyph />
            </span>
          </>
        )}
        <Party party={to} kind={kind} />
      </div>
      <div className={styles.header}>
        <h3 id={headingId} className={styles.heading}>
          {heading}
        </h3>
        <span className={cn(styles.status, styles[status])} role="status">
          <span className={styles.statusMark} aria-hidden="true" data-handoff-mark="">
            {status === 'connecting' ? (
              <Spinner size="sm" shade="subtle" aria-hidden="true" />
            ) : (
              <Icon icon={STATUS_ICONS[status] ?? 'info'} size="xsm" color="inherit" />
            )}
          </span>
          {t(`@solo.agentHandoff.status.${status}`)}
        </span>
      </div>
      {reason != null && reason !== false && <p className={styles.reason}>{reason}</p>}
      {summary != null && summary !== false && (
        <div className={styles.summary}>
          <p className={styles.summaryTitle}>{t('@solo.agentHandoff.summary')}</p>
          <div className={styles.summaryBody}>{summary}</div>
        </div>
      )}
      {hasFooter && (
        <div className={styles.footer}>
          {actions}
          {canCancel && (
            <Button
              label={t('@solo.agentHandoff.cancel')}
              variant="ghost"
              size="sm"
              onClick={() => onCancel()}
            />
          )}
        </div>
      )}
    </div>
  );
}

AgentHandoff.displayName = 'AgentHandoff';
