'use client';

/**
 * @file VoiceSession.tsx
 * @input Uses React, VisuallyHidden, the i18n translator, focus outline styles and theme tokens
 * @output Exports VoiceSession, VoiceSessionProps, VoiceSessionState, VoiceSessionSize
 * @position Agent component — the visual of a voice conversation with an assistant
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/VoiceSession.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/VoiceSession.test.tsx
 * - /packages/core/src/Agent/_kitC.ts (exports if types change)
 * - /apps/storybook/stories/VoiceSession.stories.tsx
 *
 * The live audio level arrives as a prop and is written to one CSS custom
 * property (`--_voice-level`); every level-driven scale is computed by CSS,
 * so the component never runs its own animation loop.
 */

import type {CSSProperties, ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {VisuallyHidden} from '../VisuallyHidden';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {focusOutlineStyles} from '../utils/focusOutline.styles';
import {themeProps} from '../utils/themeProps';

/** Where a voice conversation is. */
export type VoiceSessionState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'interrupted'
  | 'muted'
  | 'error';

export type VoiceSessionSize = 'sm' | 'md' | 'lg';

export interface VoiceSessionProps extends BaseProps<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
  /** Where the conversation is: listening, thinking, speaking, … */
  state: VoiceSessionState;
  /**
   * Live audio level from 0 to 1: the microphone while listening, the
   * assistant's voice while speaking. Drives the glow and the orb's swell
   * through a CSS variable.
   * @default 0
   */
  level?: number;
  /**
   * Orb diameter: sm (24px) sits inline in a composer, md (72px) in a panel,
   * lg (112px) is the hero of a full-screen voice mode. The component
   * reserves room around the orb for its glow, so it never overlaps the label.
   * @default 'md'
   */
  size?: VoiceSessionSize;
  /** Visible state text. Defaults to the translated state ("Listening", …). */
  label?: ReactNode;
  /**
   * Hides the state text visually; it is still announced.
   * @default false
   */
  isLabelHidden?: boolean;
  /**
   * Makes the orb a button that starts (idle, muted, error) or stops the
   * session. Its accessible name follows the state.
   */
  onPress?: () => void;
  /** Controls under the label: mute, end call, switch to text. */
  actions?: ReactNode;
}

const STATE_KEYS: Record<VoiceSessionState, string> = {
  idle: '@solo.voiceSession.state.idle',
  listening: '@solo.voiceSession.state.listening',
  thinking: '@solo.voiceSession.state.thinking',
  speaking: '@solo.voiceSession.state.speaking',
  interrupted: '@solo.voiceSession.state.interrupted',
  muted: '@solo.voiceSession.state.muted',
  error: '@solo.voiceSession.state.error',
};

// The stage reserves room around the orb for its glow (orb = 2/3 of the
// stage), so nothing the orb draws ever overlaps the label below it.
const SIZES: Record<VoiceSessionSize, {stage: string; glyph: number}> = {
  sm: {stage: 'w-[36px] h-[36px]', glyph: 12},
  md: {stage: 'w-[108px] h-[108px]', glyph: 22},
  lg: {stage: 'w-[168px] h-[168px]', glyph: 30},
};

const noMotion = 'motion-reduce:[animation:none]';

const styles = {
  root: 'inline-flex flex-col items-center gap-(--spacing-1) font-(family-name:--font-family-body)',
  rootSm: 'flex-row gap-(--spacing-1)',
  stage: 'relative inline-flex items-center justify-center shrink-0 rounded-(--radius-full)',
  button: cn(
    'cursor-pointer border-0 p-0 bg-transparent [-webkit-tap-highlight-color:transparent]',
    'can-hover:hover:[&_[data-voice-session-orb]]:[filter:brightness(1.04)] active:[&_[data-voice-session-orb]]:[transform:scale(0.96)]',
    focusOutlineStyles.focusVisible,
  ),
  // Soft glow behind the orb. Stays inside the stage at its largest.
  glow: cn(
    'absolute inset-0 rounded-(--radius-full) pointer-events-none',
    '[background:radial-gradient(closest-side,var(--color-icon-blue),transparent)]',
    'opacity-[calc(0.12_+_var(--_voice-level)*0.4)] [transform:scale(calc(0.78_+_var(--_voice-level)*0.22))]',
    '[transition:transform_var(--duration-fast)_var(--ease-standard),opacity_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]',
  ),
  // The orb: two thirds of the stage, centred.
  orb: cn(
    'relative inline-flex items-center justify-center w-[66.667%] h-[66.667%] rounded-(--radius-full) overflow-hidden',
    '[background:radial-gradient(circle_at_50%_28%,var(--color-background-surface)_0%,var(--color-background-blue)_42%,var(--color-icon-blue)_100%)]',
    '[box-shadow:inset_0_-6px_14px_-6px_var(--color-icon-blue),0_6px_18px_-10px_var(--color-icon-blue)]',
    'text-(--color-text-blue)',
    '[transition:transform_var(--duration-medium)_var(--ease-standard),filter_var(--duration-medium)_var(--ease-standard),opacity_var(--duration-medium)_var(--ease-standard)] motion-reduce:[transition:none]',
  ),
  // Inner cloud that drifts slowly; speeds up while thinking.
  swirl: cn(
    'absolute inset-[-25%] rounded-(--radius-full) pointer-events-none opacity-70',
    '[background:conic-gradient(from_90deg,transparent,var(--color-background-surface)_25%,transparent_45%,var(--color-background-blue)_70%,transparent)]',
    '[filter:blur(6px)] [animation:solo-voice-session-spin_9s_linear_infinite]',
    noMotion,
  ),
  swirlFast: '[animation-duration:2.4s]',
  idle: '',
  listening: cn('[animation:solo-voice-session-breathe_3.2s_ease-in-out_infinite]', noMotion),
  thinking: '[transform:scale(0.92)]',
  speaking: '[transform:scale(calc(0.96_+_var(--_voice-level)*0.12))]',
  interrupted: cn('[animation:solo-voice-session-shrink_0.5s_var(--ease-standard)_1]', noMotion),
  muted: '[filter:grayscale(1)] opacity-55',
  error: '[filter:grayscale(1)] opacity-40',
  glyph: 'relative shrink-0',
  // Corner badge (Apple style) for muted and error.
  badge: cn(
    'absolute bottom-[12%] end-[12%] inline-flex items-center justify-center rounded-(--radius-full)',
    'w-[30%] h-[30%] min-w-[14px] min-h-[14px] [box-shadow:0_0_0_2px_var(--color-background-body)]',
  ),
  badgeMuted: 'bg-(--color-text-primary) text-(--color-background-body)',
  badgeError: 'bg-(--color-error) text-(--color-on-error)',
  label: cn(
    'text-(length:--text-supporting-size) leading-(--text-supporting-leading) font-(number:--font-weight-medium)',
    'text-(--color-text-secondary) text-center',
  ),
  labelError: 'text-(--color-error)',
  actions: 'flex items-start justify-center gap-(--spacing-4) mbs-(--spacing-3)',
} as const;

function MicGlyph({size, isSlashed = false}: {size: number; isSlashed?: boolean}) {
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      {isSlashed && <path d="M4 4l16 16" strokeWidth={2.4} />}
    </svg>
  );
}

function ErrorGlyph({size}: {size: number}) {
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true">
      <path d="M12 6v8M12 18.5v.5" />
    </svg>
  );
}

/**
 * The visual of a voice conversation: an orb that shows whether the
 * assistant is listening, thinking or speaking, follows the live audio level,
 * and announces each state change.
 *
 * Every state looks different (breathing, a fast swirl, swelling with the
 * voice, a slashed-microphone or error badge) and the state text is always
 * announced, so it never relies on colour alone. With reduced motion the
 * badges and text stay and the movement stops.
 *
 * @agentGuidance
 * The visual of a voice conversation with an assistant. One orb shows whether
 * it is listening, thinking or speaking, follows the live audio level, and
 * announces each change. Muted and error carry a badge and every state has
 * its own text, so it never relies on colour alone; with reduced motion the
 * movement stops.
 * Drive it with useVoiceSession, and pair it with LiveCaptions so people can
 * read what was heard.
 *
 * Don't:
 * - Use it as a dictation button inside a text field; use ChatDictationButton.
 * - Hide the state text without another visible cue; the orb alone is easy to
 *   misread.
 *
 * @example
 * ```
 * <VoiceSession state="listening" level={0.4} />
 * <VoiceSession state="idle" onPress={start} size="lg" />
 * <VoiceSession state="speaking" level={level} actions={<Button label="End" />} />
 * ```
 */
export function VoiceSession({
  state,
  level = 0,
  size = 'md',
  label,
  isLabelHidden = false,
  onPress,
  actions,
  className,
  style,
  ref,
  ...props
}: VoiceSessionProps) {
  const t = useTranslator();
  const text = label ?? t(STATE_KEYS[state]);
  const clamped = Math.min(1, Math.max(0, Number.isFinite(level) ? level : 0));
  const {stage, glyph} = SIZES[size];
  const isStartable = state === 'idle' || state === 'muted' || state === 'error';
  const badgeSize = Math.max(8, Math.round(glyph * 0.55));

  const stageContent = (
    <>
      {(state === 'listening' || state === 'speaking') && <span className={styles.glow} aria-hidden="true" />}
      <span className={cn(styles.orb, styles[state])} aria-hidden="true" data-voice-session-orb="">
        <span className={cn(styles.swirl, state === 'thinking' && styles.swirlFast)} />
        {/* A start affordance only when the orb is a button and nothing is happening. */}
        {onPress && state === 'idle' && size !== 'sm' && <MicGlyph size={glyph} />}
      </span>
      {(state === 'muted' || state === 'error') && (
        <span className={cn(styles.badge, state === 'muted' ? styles.badgeMuted : styles.badgeError)} aria-hidden="true">
          {state === 'muted' ? <MicGlyph size={badgeSize} isSlashed /> : <ErrorGlyph size={badgeSize} />}
        </span>
      )}
    </>
  );

  const rootStyle = {'--_voice-level': String(clamped), ...style} as CSSProperties;

  return (
    <div
      ref={ref}
      {...mergeProps(
        themeProps('voice-session', {state, size}),
        {className: cn(styles.root, size === 'sm' && styles.rootSm)},
        className,
        rootStyle,
      )}
      {...props}>
      {onPress ? (
        <button
          type="button"
          className={cn(styles.stage, styles.button, stage)}
          aria-label={t(isStartable ? '@solo.voiceSession.start' : '@solo.voiceSession.stop')}
          onClick={onPress}>
          {stageContent}
        </button>
      ) : (
        <span className={cn(styles.stage, stage)}>{stageContent}</span>
      )}
      <span role="status" aria-live="polite" className={isLabelHidden ? undefined : cn(styles.label, state === 'error' && styles.labelError)}>
        {isLabelHidden ? <VisuallyHidden>{text}</VisuallyHidden> : text}
      </span>
      {actions != null && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

VoiceSession.displayName = 'VoiceSession';
