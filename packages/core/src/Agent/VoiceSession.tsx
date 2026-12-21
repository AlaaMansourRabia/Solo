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
   * assistant's voice while speaking. Drives the rings and bars through a
   * CSS variable.
   * @default 0
   */
  level?: number;
  /**
   * sm (32px) sits inline in a composer, md (96px) in a panel, lg (160px)
   * is the hero of a full-screen voice mode.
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

const SIZES: Record<VoiceSessionSize, {orb: string; glyph: number}> = {
  sm: {orb: 'w-[32px] h-[32px]', glyph: 14},
  md: {orb: 'w-[96px] h-[96px]', glyph: 28},
  lg: {orb: 'w-[160px] h-[160px]', glyph: 40},
};

const noMotion = 'motion-reduce:[animation:none]';

const styles = {
  root: 'inline-flex flex-col items-center gap-(--spacing-2) font-(family-name:--font-family-body)',
  rootSm: 'flex-row gap-(--spacing-1-5)',
  stage: 'relative inline-flex items-center justify-center shrink-0 rounded-(--radius-full)',
  button: cn(
    'cursor-pointer border-0 p-0 bg-transparent [-webkit-tap-highlight-color:transparent]',
    focusOutlineStyles.focusVisible,
  ),
  // Expanding rings behind the orb (listening, interrupted).
  ring: cn(
    'absolute inset-0 rounded-(--radius-full) border-[1.5px] border-solid border-(--color-accent) pointer-events-none',
    '[animation:solo-voice-session-ring_1.8s_ease-out_infinite]',
    'motion-reduce:[animation:none] motion-reduce:opacity-40 motion-reduce:[transform:scale(1.15)]',
  ),
  ringLevel:
    'absolute inset-0 rounded-(--radius-full) bg-(--color-accent-muted) pointer-events-none [transform:scale(calc(1_+_var(--_voice-level)*0.45))] [transition:transform_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]',
  // The orb itself.
  orb: cn(
    'relative inline-flex items-center justify-center w-full h-full rounded-(--radius-full) overflow-hidden',
    '[transition:transform_var(--duration-fast)_var(--ease-standard),background-color_var(--duration-medium)_var(--ease-standard)] motion-reduce:[transition:none]',
  ),
  orbIdle: 'bg-(--color-background-muted) text-(--color-accent) border border-solid border-(--color-border)',
  orbActive:
    'bg-(--color-accent) text-(--color-on-accent) shadow-(--shadow-med) [transform:scale(calc(1_+_var(--_voice-level)*0.1))]',
  orbThinking: 'bg-(--color-accent-muted) text-(--color-accent)',
  orbInterrupted: cn('bg-(--color-accent) text-(--color-on-accent)', '[animation:solo-voice-session-shrink_0.5s_var(--ease-standard)_1]', noMotion),
  orbMuted: 'bg-(--color-background-muted) text-(--color-icon-secondary) border border-dashed border-(--color-border-emphasized)',
  orbError: 'bg-(--color-error-muted) text-(--color-error) [box-shadow:0_0_0_2px_var(--color-error)]',
  // Thinking: a slow rotating arc.
  spinner: cn(
    'absolute inset-[6%] rounded-(--radius-full) pointer-events-none',
    '[background:conic-gradient(from_0deg,transparent_0deg,var(--color-accent)_300deg,transparent_360deg)]',
    '[mask:radial-gradient(farthest-side,transparent_calc(100%_-_3px),currentColor_calc(100%_-_2px))]',
    '[animation:solo-voice-session-spin_1.6s_linear_infinite]',
    noMotion,
  ),
  // Speaking: equaliser bars.
  bars: 'relative inline-flex items-center justify-center gap-[8%] w-[46%] h-[42%]',
  bar: cn(
    'flex-1 rounded-(--radius-full) bg-current origin-center',
    'h-[calc(30%_+_var(--_voice-level)*70%)] [transition:height_var(--duration-fast)_var(--ease-standard)]',
    '[animation:solo-voice-session-bar_0.9s_ease-in-out_infinite]',
    'motion-reduce:[animation:none] motion-reduce:[transition:none]',
  ),
  glyph: 'relative shrink-0',
  label: cn(
    'text-(length:--text-body-size) leading-(--text-body-leading) font-(number:--font-weight-medium)',
    'text-(--color-text-primary) text-center',
  ),
  labelSecondary: 'text-(--color-text-secondary)',
  labelError: 'text-(--color-error)',
  actions: 'flex items-center justify-center gap-(--spacing-2)',
} as const;

function MicGlyph({size, isSlashed = false}: {size: number; isSlashed?: boolean}) {
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      {isSlashed && <path d="M4 4l16 16" strokeWidth={2.2} />}
    </svg>
  );
}

function ErrorGlyph({size}: {size: number}) {
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
      <path d="M12 7v6M12 16.5v.5" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function OrbContent({state, glyph}: {state: VoiceSessionState; glyph: number}) {
  switch (state) {
    case 'speaking':
      return (
        <span className={styles.bars}>
          {[0, 1, 2, 3].map(i => (
            <span key={i} className={styles.bar} style={{animationDelay: `${[0, 0.25, 0.1, 0.35][i]}s`}} />
          ))}
        </span>
      );
    case 'thinking':
      return (
        <>
          <span className={styles.spinner} />
          <MicGlyph size={glyph} />
        </>
      );
    case 'muted':
      return <MicGlyph size={glyph} isSlashed />;
    case 'error':
      return <ErrorGlyph size={glyph} />;
    default:
      return <MicGlyph size={glyph} />;
  }
}

const ORB_STYLE: Record<VoiceSessionState, string> = {
  idle: styles.orbIdle,
  listening: styles.orbActive,
  thinking: styles.orbThinking,
  speaking: styles.orbActive,
  interrupted: styles.orbInterrupted,
  muted: styles.orbMuted,
  error: styles.orbError,
};

/**
 * The visual of a voice conversation: an orb that shows whether the
 * assistant is listening, thinking or speaking, follows the live audio level,
 * and announces each state change.
 *
 * Every state has its own shape (rings, spinning arc, equaliser bars,
 * slashed microphone, error mark), so it never relies on colour alone. With
 * reduced motion the shapes stay and the movement stops.
 *
 * @agentGuidance
 * The visual of a voice conversation with an assistant. One orb shows whether
 * it is listening, thinking or speaking, follows the live audio level, and
 * announces each change. Every state has its own shape, so it never relies on
 * colour alone; with reduced motion the shapes stay and the movement stops.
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
  const {orb, glyph} = SIZES[size];
  const showsRings = state === 'listening' || state === 'interrupted';
  const isStartable = state === 'idle' || state === 'muted' || state === 'error';

  const stageContent = (
    <>
      {state === 'listening' && <span className={styles.ringLevel} aria-hidden="true" />}
      {showsRings && (
        <>
          <span className={styles.ring} aria-hidden="true" />
          <span className={styles.ring} style={{animationDelay: '0.9s'}} aria-hidden="true" />
        </>
      )}
      <span className={cn(styles.orb, ORB_STYLE[state])} aria-hidden="true" data-voice-session-orb="">
        <OrbContent state={state} glyph={glyph} />
      </span>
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
          className={cn(styles.stage, styles.button, orb)}
          aria-label={t(isStartable ? '@solo.voiceSession.start' : '@solo.voiceSession.stop')}
          onClick={onPress}>
          {stageContent}
        </button>
      ) : (
        <span className={cn(styles.stage, orb)}>{stageContent}</span>
      )}
      <span role="status" aria-live="polite" className={isLabelHidden ? undefined : cn(styles.label, state === 'error' ? styles.labelError : state === 'idle' || state === 'muted' ? styles.labelSecondary : undefined)}>
        {isLabelHidden ? <VisuallyHidden>{text}</VisuallyHidden> : text}
      </span>
      {actions != null && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

VoiceSession.displayName = 'VoiceSession';
