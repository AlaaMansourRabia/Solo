'use client';

/**
 * @file LiveCaptions.tsx
 * @input Uses React, the i18n translator and theme tokens
 * @output Exports LiveCaptions, LiveCaptionsProps, LiveCaptionSegment, LiveCaptionsSize
 * @position Agent component — live transcript of a voice conversation
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/LiveCaptions.doc.mjs (props table, usage)
 * - /packages/core/src/Agent/LiveCaptions.test.tsx
 * - /packages/core/src/Agent/_kitC.ts (exports if types change)
 * - /apps/storybook/stories/LiveCaptions.stories.tsx
 */

import type {ReactNode} from 'react';
import type {BaseProps} from '../BaseProps';
import {useTranslator} from '../i18n';
import {mergeProps} from '../utils';
import {cn} from '../utils/cn';
import {themeProps} from '../utils/themeProps';

/** One line of a live transcript. */
export interface LiveCaptionSegment {
  /** Stable key; keep it while the line is still being transcribed. */
  key: string;
  /** Who is talking. */
  speaker: 'user' | 'assistant';
  /** What was said so far. */
  text: string;
  /** Overrides the speaker name for this line. */
  speakerLabel?: ReactNode;
  /**
   * false while speech recognition is still revising the line (shown
   * secondary with a caret). @default true
   */
  isFinal?: boolean;
  /** BCP 47 language of the line, e.g. "ar" or "en". */
  lang?: string;
}

export type LiveCaptionsSize = 'md' | 'lg';

export interface LiveCaptionsProps extends BaseProps<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
  /** Transcript lines, oldest first. */
  segments: LiveCaptionSegment[];
  /**
   * How many of the latest lines to show; older ones fade out.
   * @default 3
   */
  maxSegments?: number;
  /** Accessible name of the region. Defaults to "Live captions". */
  label?: string;
  /** Speaker name for the person. Defaults to "You". */
  userLabel?: ReactNode;
  /** Speaker name for the assistant. Defaults to "Assistant". */
  assistantLabel?: ReactNode;
  /**
   * md for panels, lg for a full-screen voice view.
   * @default 'md'
   */
  size?: LiveCaptionsSize;
}

const styles = {
  root: 'flex flex-col gap-(--spacing-2) min-w-0 font-(family-name:--font-family-body)',
  line: cn(
    'flex flex-col gap-(--spacing-0-5) min-w-0',
    '[animation:solo-live-captions-enter_var(--duration-medium)_var(--ease-standard)] motion-reduce:[animation:none]',
    '[transition:opacity_var(--duration-medium)_var(--ease-standard)] motion-reduce:[transition:none]',
  ),
  speaker: cn(
    'text-(length:--text-supporting-size) leading-(--text-supporting-leading)',
    'font-(number:--font-weight-semibold) text-(--color-text-secondary)',
  ),
  speakerAssistant: 'text-(--color-text-accent)',
  textMd: 'text-(length:--text-body-size) leading-(--text-body-leading)',
  textLg: 'text-(length:--text-large-size) leading-(--text-large-leading)',
  text: 'text-(--color-text-primary) [overflow-wrap:anywhere] [unicode-bidi:plaintext]',
  interim: 'text-(--color-text-secondary)',
  caret: cn(
    'inline-block w-[2px] h-[1em] ms-[2px] align-[-0.15em] bg-current rounded-(--radius-full)',
    '[animation:solo-live-captions-caret_1s_steps(1)_infinite] motion-reduce:[animation:none]',
  ),
} as const;

/** Opacity for the n-th oldest visible line (the newest is fully opaque). */
function fade(indexFromNewest: number): number | undefined {
  if (indexFromNewest === 0) return undefined;
  return Math.max(0.35, 1 - indexFromNewest * 0.25);
}

/**
 * Live captions of a voice conversation: the latest few lines, each with
 * who said it, updating as speech is recognised.
 *
 * Lines use `dir="auto"` and their `lang`, so Arabic, English and lines
 * that mix both render in the right direction.
 *
 * @agentGuidance
 * Live captions of a voice conversation: the latest few lines with who said
 * each, updating in place while speech is recognised. Lines take dir="auto" and
 * their lang, so Arabic, English and lines that mix both read in the right
 * direction. It is a polite log region, so screen readers hear new lines.
 *
 * Don't:
 * - Use it for typed chat; use ChatMessageList.
 * - Show the whole history here; keep a few lines and put the full transcript
 *   in a chat or log.
 *
 * @example
 * ```
 * <LiveCaptions segments={[
 *   {key: '1', speaker: 'user', text: 'Two seats near the aisle'},
 *   {key: '2', speaker: 'assistant', text: 'I found three pairs.', isFinal: false},
 * ]} />
 * ```
 */
export function LiveCaptions({
  segments,
  maxSegments = 3,
  label,
  userLabel,
  assistantLabel,
  size = 'md',
  className,
  style,
  ref,
  ...props
}: LiveCaptionsProps) {
  const t = useTranslator();
  const visible = segments.slice(-Math.max(1, maxSegments));
  return (
    <div
      ref={ref}
      role="log"
      aria-live="polite"
      aria-label={label ?? t('@solo.liveCaptions.label')}
      {...mergeProps(themeProps('live-captions', {size}), {className: styles.root}, className, style)}
      {...props}>
      {visible.map((segment, i) => {
        const isFinal = segment.isFinal !== false;
        const isUser = segment.speaker === 'user';
        const speaker =
          segment.speakerLabel ??
          (isUser ? userLabel ?? t('@solo.liveCaptions.you') : assistantLabel ?? t('@solo.liveCaptions.assistant'));
        return (
          <div
            key={segment.key}
            className={styles.line}
            style={{opacity: fade(visible.length - 1 - i)}}
            data-speaker={segment.speaker}
            data-final={isFinal ? 'true' : 'false'}>
            <span className={cn(styles.speaker, !isUser && styles.speakerAssistant)}>{speaker}</span>
            <span
              dir="auto"
              lang={segment.lang}
              className={cn(styles.text, size === 'lg' ? styles.textLg : styles.textMd, !isFinal && styles.interim)}>
              {segment.text}
              {!isFinal && <span className={styles.caret} aria-hidden="true" />}
            </span>
          </div>
        );
      })}
    </div>
  );
}

LiveCaptions.displayName = 'LiveCaptions';
