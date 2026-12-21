'use client';

/**
 * @file Confidence.tsx
 * @input Uses React, Popover, Button, the i18n translator and theme tokens
 * @output Exports Confidence, ConfidenceProps, ConfidenceLevel, ConfidenceVariant
 * @position Agent component — how sure an AI is about an answer or a result
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/Confidence.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/Confidence.test.tsx
 * - /packages/core/src/Agent/_kitA.ts (exports if types change)
 * - /apps/storybook/stories/Confidence.stories.tsx
 */

import type {ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {Button} from '../Button';
import {Popover} from '../Popover';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

/** How sure the AI is. */
export type ConfidenceLevel = 'high' | 'medium' | 'low';

/** meter: three bars + label. badge: a compact pill. */
export type ConfidenceVariant = 'meter' | 'badge';

export interface ConfidenceProps extends BaseProps<HTMLSpanElement> {
  ref?: React.Ref<HTMLSpanElement>;
  /** How sure the AI is. Low is the level that draws attention. */
  level: ConfidenceLevel;
  /**
   * The model's score between 0 and 1, shown as a percentage next to the
   * label. Leave it out when the number would suggest false precision.
   */
  value?: number;
  /** Visible text. Defaults to the translated level ("Low confidence"). */
  label?: ReactNode;
  /**
   * Why the AI is this sure (sources found, conflicting data, …). When set,
   * a "Why?" button opens it in a popover.
   */
  reason?: ReactNode;
  /** @default 'meter' */
  variant?: ConfidenceVariant;
}

const LEVEL_KEYS: Record<ConfidenceLevel, string> = {
  high: '@solo.confidence.high',
  medium: '@solo.confidence.medium',
  low: '@solo.confidence.low',
};

const FILLED: Record<ConfidenceLevel, number> = {high: 3, medium: 2, low: 1};

const styles = {
  root: cn(
    'inline-flex items-center gap-(--spacing-1-5) min-w-0 align-middle',
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
  ),
  badge: cn(
    'h-[22px] px-(--spacing-2) rounded-(--radius-full) border border-solid',
    'font-(number:--font-weight-medium)',
  ),
  badgeHigh: 'bg-(--color-success-muted) border-transparent text-(--color-text-primary)',
  badgeMedium: 'bg-(--color-warning-muted) border-transparent text-(--color-text-primary)',
  badgeLow: 'bg-(--color-error-muted) border-(--color-error) text-(--color-text-primary)',
  meterText: 'text-(--color-text-secondary)',
  meterTextLow: 'text-(--color-error) font-(number:--font-weight-medium)',
  bars: 'inline-flex items-end gap-[2px] h-[12px] shrink-0',
  bar: 'w-[3px] rounded-(--radius-full) bg-(--color-border)',
  label: 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap',
  value: 'tabular-nums text-(--color-text-secondary)',
  high: '[--_confidence-ink:var(--color-success)]',
  medium: '[--_confidence-ink:var(--color-warning)]',
  low: '[--_confidence-ink:var(--color-error)]',
  barFilled: 'bg-(--_confidence-ink)',
  reason: cn(
    'max-w-[280px] font-(family-name:--font-family-body)',
    'text-(length:--text-supporting-size) leading-(--text-supporting-leading) text-(--color-text-primary)',
  ),
} as const;

const BAR_HEIGHTS = ['h-[5px]', 'h-[8px]', 'h-[12px]'];

/**
 * Shows how sure an AI is about an answer, a match or an extracted value:
 * high, medium or low, optionally with the score and the reason behind it.
 *
 * The meter fills three, two or one bars, so the level never relies on
 * colour alone. Low confidence is styled to catch the eye, because that is
 * when the person should check the result.
 *
 * @agentGuidance
 * Shows how sure an AI is about an answer, a match or an extracted value: high,
 * medium or low, optionally with the score and the reason behind it. Use it
 * next to AI output a person might act on, so they know when to double-check.
 *
 * Don't:
 * - Show it on every message; reserve it for results where certainty varies and
 *   matters.
 * - Show a percentage the model cannot calibrate; the level alone is more
 *   honest.
 * - Use it for progress; use ProgressBar or AgentPlan.
 *
 * @example
 * ```
 * <Confidence level="high" value={0.94} />
 * <Confidence level="low" reason="Only one blurry photo of the tyre." />
 * <Confidence level="medium" variant="badge" />
 * ```
 */
export function Confidence({
  level,
  value,
  label,
  reason,
  variant = 'meter',
  className,
  style,
  ref,
  ...props
}: ConfidenceProps) {
  const t = useTranslator();
  const text = label ?? t(LEVEL_KEYS[level]);
  const percent =
    value != null
      ? t('@solo.confidence.value', {value: Math.min(1, Math.max(0, value))})
      : null;
  const isBadge = variant === 'badge';
  const badgeLevel = {high: styles.badgeHigh, medium: styles.badgeMedium, low: styles.badgeLow}[level];

  const indicator = (
    <span
      className={cn(
        'inline-flex items-center gap-(--spacing-1-5) min-w-0',
        isBadge && styles.badge,
        isBadge && badgeLevel,
        !isBadge && (level === 'low' ? styles.meterTextLow : styles.meterText),
      )}>
      <span className={styles.bars} aria-hidden="true" data-confidence-bars="">
        {BAR_HEIGHTS.map((h, i) => (
          <span
            key={h}
            className={cn(styles.bar, h, i < FILLED[level] && styles.barFilled)}
          />
        ))}
      </span>
      <span className={styles.label}>{text}</span>
      {percent != null && <span className={styles.value}>{percent}</span>}
    </span>
  );

  return (
    <span
      ref={ref}
      {...mergeProps(
        themeProps('confidence', {level, variant}),
        {className: cn(styles.root, styles[level])},
        className,
        style,
      )}
      {...props}>
      {indicator}
      {reason != null && reason !== false && (
        <Popover
          label={t('@solo.confidence.why')}
          placement="below"
          content={<div className={styles.reason}>{reason}</div>}>
          <Button
            label={t('@solo.confidence.why')}
            variant="ghost"
            size="sm"
          />
        </Popover>
      )}
    </span>
  );
}

Confidence.displayName = 'Confidence';
