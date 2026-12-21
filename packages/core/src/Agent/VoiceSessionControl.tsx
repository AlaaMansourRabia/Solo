'use client';

/**
 * @file VoiceSessionControl.tsx
 * @input Uses React and theme tokens (focus outline tokens on the disc)
 * @output Exports VoiceSessionControl, VoiceSessionControlProps, VoiceSessionControlTone
 * @position Agent component — a round control (mute, interrupt, end) under a VoiceSession
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/VoiceSessionControl.doc.mjs
 * - /packages/core/src/Agent/VoiceSessionControl.test.tsx
 * - /packages/core/src/Agent/Agent.doc.mjs (theming targets)
 * - /apps/storybook/stories/VoiceSession.stories.tsx
 */

import type {ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

export type VoiceSessionControlTone = 'default' | 'end';

export interface VoiceSessionControlProps extends BaseProps<HTMLButtonElement> {
  ref?: React.Ref<HTMLButtonElement>;
  /** Name shown under the button; also its accessible name. Keep it to one word. */
  label: string;
  /** Glyph inside the disc, about 22px. */
  icon: ReactNode;
  /** Called when the control is pressed. */
  onPress?: () => void;
  /**
   * Makes it a toggle (mute, keyboard) and shows it filled while on. Leave
   * undefined for one-off actions such as Interrupt or End.
   */
  isPressed?: boolean;
  /** @default false */
  isDisabled?: boolean;
  /**
   * end paints the disc in the error colour for the control that ends the
   * conversation.
   * @default 'default'
   */
  tone?: VoiceSessionControlTone;
}

const styles = {
  root: cn(
    'group inline-flex flex-col items-center gap-(--spacing-1-5) w-[64px] shrink-0 p-0 border-0 bg-transparent',
    'font-(family-name:--font-family-body) text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
    'text-(--color-text-secondary) cursor-pointer disabled:cursor-default disabled:opacity-40 [-webkit-tap-highlight-color:transparent]',
    'focus-visible:outline-none',
  ),
  disc: cn(
    'inline-flex items-center justify-center w-[52px] h-[52px] rounded-(--radius-full)',
    'bg-(--color-background-muted) text-(--color-text-primary)',
    '[transition:background-color_var(--duration-fast)_var(--ease-standard),color_var(--duration-fast)_var(--ease-standard),transform_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]',
    'can-hover:group-hover:group-enabled:bg-(--color-overlay-hover) group-active:group-enabled:[transform:scale(0.94)]',
    // The ring goes on the disc, the shape people see, not the whole button.
    'group-focus-visible:[outline-width:var(--focus-outline-width)] group-focus-visible:[outline-style:var(--focus-outline-style)]',
    'group-focus-visible:[outline-color:var(--focus-outline-color)] group-focus-visible:[outline-offset:var(--focus-outline-offset)]',
  ),
  pressed: 'bg-(--color-text-primary) text-(--color-background-body) can-hover:group-hover:group-enabled:bg-(--color-text-primary)',
  end: 'bg-(--color-error) text-(--color-on-error) can-hover:group-hover:group-enabled:bg-(--color-error) can-hover:group-hover:group-enabled:[filter:brightness(1.08)]',
  label: 'max-w-full overflow-hidden text-ellipsis whitespace-nowrap',
} as const;

/**
 * A round control with its name underneath, for the bar under a
 * VoiceSession: Mute, Interrupt, Keyboard, End. Modelled on phone call
 * screens, so people recognise it at a glance.
 *
 * @agentGuidance
 * Use VoiceSessionControl for the few controls of a voice conversation,
 * in a row under VoiceSession. Pass isPressed for toggles (mute) and
 * tone="end" for the control that ends the conversation.
 *
 * Don't:
 * - Use it as a general icon button; use IconButton or Button.
 * - Put more than four in a row; voice controls must stay obvious.
 * - Hide the label; the round shape alone does not say what it does.
 *
 * @example
 * ```
 * <VoiceSessionControl label="Mute" icon={<MicIcon />} isPressed={isMuted} onPress={toggleMute} />
 * <VoiceSessionControl label="End" icon={<PhoneOffIcon />} tone="end" onPress={stop} />
 * ```
 */
export function VoiceSessionControl({
  label,
  icon,
  onPress,
  isPressed,
  isDisabled = false,
  tone = 'default',
  className,
  style,
  ref,
  ...props
}: VoiceSessionControlProps) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={isDisabled}
      aria-pressed={isPressed}
      onClick={onPress}
      {...mergeProps(
        themeProps('voice-session-control', {tone, pressed: isPressed ? 'true' : undefined}),
        {className: styles.root},
        className,
        style,
      )}
      {...props}>
      <span className={cn(styles.disc, isPressed && styles.pressed, tone === 'end' && styles.end)} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  );
}

VoiceSessionControl.displayName = 'VoiceSessionControl';
