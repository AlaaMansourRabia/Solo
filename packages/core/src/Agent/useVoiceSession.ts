'use client';

/**
 * @file useVoiceSession.ts
 * @input Uses React state, refs and requestAnimationFrame
 * @output Exports useVoiceSession, createScriptedVoiceAdapter and their types
 * @position Agent hook — runs a voice conversation through a pluggable adapter
 *
 * The hook owns the UI state of a voice session (state, level, captions)
 * and leaves the audio to an adapter: a real speech stack (Web Speech, a
 * realtime voice API) or the scripted adapter below, which plays a written
 * conversation with timers so a prototype works without any API key.
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Agent/useVoiceSession.doc.mjs
 * - /packages/core/src/Agent/useVoiceSession.test.tsx
 * - /packages/core/src/Agent/_kitC.ts
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import type {LiveCaptionSegment} from './LiveCaptions';
import type {VoiceSessionState} from './VoiceSession';

/** Callbacks an adapter calls while a session runs. */
export interface VoiceSessionHandlers {
  /** The conversation moved to a new state. */
  onState: (state: VoiceSessionState) => void;
  /** Live audio level, 0–1. Call as often as you like; the hook throttles to animation frames. */
  onLevel: (level: number) => void;
  /** A caption line was added or updated (same key = update). */
  onSegment: (segment: LiveCaptionSegment) => void;
}

/** Connects useVoiceSession to a speech stack. */
export interface VoiceSessionAdapter {
  start: (handlers: VoiceSessionHandlers) => void | Promise<void>;
  stop: () => void;
  /** The person talks over the assistant: stop speaking and listen. */
  interrupt?: () => void;
  setMuted?: (muted: boolean) => void;
}

export interface UseVoiceSessionOptions {
  /** The speech stack, or createScriptedVoiceAdapter(script) for a prototype. */
  adapter: VoiceSessionAdapter;
  /** Called for every caption line the adapter reports. */
  onSegment?: (segment: LiveCaptionSegment) => void;
  /** Called when the session state changes. */
  onStateChange?: (state: VoiceSessionState) => void;
}

export interface UseVoiceSessionReturn {
  /** What to pass to VoiceSession's state. "muted" while the microphone is off and the assistant is not talking. */
  state: VoiceSessionState;
  /** Live audio level, 0–1, updated at most once per animation frame. */
  level: number;
  /** Every caption line of this session, oldest first. */
  segments: LiveCaptionSegment[];
  isActive: boolean;
  isMuted: boolean;
  start: () => void;
  stop: () => void;
  toggle: () => void;
  interrupt: () => void;
  mute: () => void;
  unmute: () => void;
  /** Clears the captions. */
  clear: () => void;
}

const raf: (cb: () => void) => number =
  typeof requestAnimationFrame === 'function'
    ? cb => requestAnimationFrame(cb)
    : cb => setTimeout(cb, 16) as unknown as number;
const cancelRaf: (id: number) => void =
  typeof cancelAnimationFrame === 'function' ? id => cancelAnimationFrame(id) : id => clearTimeout(id);

/**
 * Runs a voice conversation: start, stop, mute and interrupt it, and get
 * back the state, audio level and captions to render with VoiceSession and
 * LiveCaptions. The audio itself comes from an adapter.
 *
 * @example
 * ```
 * const voice = useVoiceSession({adapter: createScriptedVoiceAdapter(script)});
 * <VoiceSession state={voice.state} level={voice.level} onPress={voice.toggle} />
 * <LiveCaptions segments={voice.segments} />
 * ```
 */
export function useVoiceSession({adapter, onSegment, onStateChange}: UseVoiceSessionOptions): UseVoiceSessionReturn {
  const [rawState, setRawState] = useState<VoiceSessionState>('idle');
  const [level, setLevel] = useState(0);
  const [segments, setSegments] = useState<LiveCaptionSegment[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const sessionRef = useRef(0);
  const activeRef = useRef(false);
  const adapterRef = useRef(adapter);
  adapterRef.current = adapter;
  const callbacksRef = useRef({onSegment, onStateChange});
  callbacksRef.current = {onSegment, onStateChange};
  const levelRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  const flushLevel = useCallback(() => {
    frameRef.current = null;
    setLevel(levelRef.current);
  }, []);

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    sessionRef.current += 1;
    adapterRef.current.stop();
    if (frameRef.current != null) cancelRaf(frameRef.current);
    frameRef.current = null;
    levelRef.current = 0;
    setLevel(0);
    setIsActive(false);
    setRawState('idle');
    callbacksRef.current.onStateChange?.('idle');
  }, []);

  const start = useCallback(() => {
    if (activeRef.current) return;
    activeRef.current = true;
    const session = ++sessionRef.current;
    const live = () => session === sessionRef.current;
    setIsActive(true);
    setRawState('listening');
    const handlers: VoiceSessionHandlers = {
      onState: next => {
        if (!live()) return;
        setRawState(next);
        callbacksRef.current.onStateChange?.(next);
      },
      onLevel: next => {
        if (!live()) return;
        levelRef.current = Math.min(1, Math.max(0, next));
        if (frameRef.current == null) frameRef.current = raf(flushLevel);
      },
      onSegment: segment => {
        if (!live()) return;
        setSegments(prev => {
          const i = prev.findIndex(s => s.key === segment.key);
          if (i === -1) return [...prev, segment];
          const next = prev.slice();
          next[i] = segment;
          return next;
        });
        callbacksRef.current.onSegment?.(segment);
      },
    };
    void Promise.resolve(adapterRef.current.start(handlers)).catch(() => {
      if (!live()) return;
      activeRef.current = false;
      setIsActive(false);
      setRawState('error');
      callbacksRef.current.onStateChange?.('error');
    });
  }, [flushLevel]);

  const toggle = useCallback(() => (activeRef.current ? stop() : start()), [start, stop]);
  const interrupt = useCallback(() => {
    if (activeRef.current) adapterRef.current.interrupt?.();
  }, []);
  const mute = useCallback(() => {
    setIsMuted(true);
    adapterRef.current.setMuted?.(true);
  }, []);
  const unmute = useCallback(() => {
    setIsMuted(false);
    adapterRef.current.setMuted?.(false);
  }, []);
  const clear = useCallback(() => setSegments([]), []);

  useEffect(
    () => () => {
      if (activeRef.current) {
        activeRef.current = false;
        sessionRef.current += 1;
        adapterRef.current.stop();
      }
      if (frameRef.current != null) cancelRaf(frameRef.current);
    },
    [],
  );

  const state: VoiceSessionState =
    isMuted && isActive && rawState !== 'speaking' && rawState !== 'thinking' && rawState !== 'error' ? 'muted' : rawState;

  return {state, level, segments, isActive, isMuted, start, stop, toggle, interrupt, mute, unmute, clear};
}

// =============================================================================
// Scripted adapter
// =============================================================================

/** One turn of a scripted conversation. */
export interface VoiceScriptTurn {
  speaker: 'user' | 'assistant';
  text: string;
  /** BCP 47 language of the turn, e.g. "ar". */
  lang?: string;
  /** How long the assistant "thinks" before this assistant turn, in ms. */
  thinkingMs?: number;
}

export interface ScriptedVoiceAdapterOptions {
  /** Milliseconds between streamed words. @default 170 */
  wordInterval?: number;
  /** Default thinking time before an assistant turn. @default 900 */
  thinkingMs?: number;
  /** Pause after a turn ends. @default 450 */
  pauseMs?: number;
  /** Start again from the first turn when the script ends. @default false */
  isLooping?: boolean;
}

/**
 * Plays a written conversation as if it were live: user turns stream in
 * word by word while "listening", the assistant "thinks", then "speaks"
 * with a moving level. Supports interrupt (the assistant stops mid-sentence)
 * and mute (user turns wait). For prototypes and tests; no audio, no keys.
 */
export function createScriptedVoiceAdapter(
  script: VoiceScriptTurn[],
  options: ScriptedVoiceAdapterOptions = {},
): VoiceSessionAdapter {
  const {wordInterval = 170, thinkingMs = 900, pauseMs = 450, isLooping = false} = options;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let handlers: VoiceSessionHandlers | null = null;
  let isMuted = false;
  let run = 0;
  let turnIndex = 0;
  let wordIndex = 0;
  let phase: 'thinking' | 'turn' | 'pause' = 'turn';

  const clear = () => {
    if (timer != null) clearTimeout(timer);
    timer = null;
  };
  const schedule = (fn: () => void, ms: number) => {
    clear();
    timer = setTimeout(fn, ms);
  };
  const keyOf = (i: number) => `voice-${run}-${i}`;
  const fakeLevel = () => 0.35 + Math.abs(Math.sin(Date.now() / 90)) * 0.55;

  const step = () => {
    const h = handlers;
    if (!h) return;
    if (turnIndex >= script.length) {
      if (isLooping && script.length > 0) {
        turnIndex = 0;
        run += 1;
      } else {
        h.onLevel(0);
        h.onState('listening');
        return;
      }
    }
    const turn = script[turnIndex];
    const words = turn.text.split(/\s+/).filter(Boolean);

    if (turn.speaker === 'assistant' && phase === 'turn' && wordIndex === 0) {
      phase = 'thinking';
      h.onLevel(0);
      h.onState('thinking');
      schedule(step, turn.thinkingMs ?? thinkingMs);
      return;
    }
    if (phase === 'thinking') phase = 'turn';
    if (phase === 'pause') {
      phase = 'turn';
      wordIndex = 0;
      turnIndex += 1;
      step();
      return;
    }

    if (turn.speaker === 'user') {
      if (isMuted) {
        h.onLevel(0);
        h.onState('listening');
        schedule(step, 200);
        return;
      }
      h.onState('listening');
    } else {
      h.onState('speaking');
    }

    wordIndex += 1;
    const isFinal = wordIndex >= words.length;
    h.onSegment({
      key: keyOf(turnIndex),
      speaker: turn.speaker,
      text: words.slice(0, wordIndex).join(' '),
      isFinal,
      lang: turn.lang,
    });
    h.onLevel(isFinal ? 0 : fakeLevel());
    if (isFinal) {
      phase = 'pause';
      schedule(step, pauseMs);
    } else {
      schedule(step, wordInterval);
    }
  };

  return {
    start(next) {
      handlers = next;
      run += 1;
      turnIndex = 0;
      wordIndex = 0;
      phase = 'turn';
      next.onState('listening');
      schedule(step, pauseMs);
    },
    stop() {
      clear();
      handlers = null;
    },
    interrupt() {
      const h = handlers;
      const turn = script[turnIndex];
      if (!h || !turn || turn.speaker !== 'assistant') return;
      clear();
      if (wordIndex > 0) {
        const words = turn.text.split(/\s+/).filter(Boolean);
        h.onSegment({key: keyOf(turnIndex), speaker: 'assistant', text: `${words.slice(0, wordIndex).join(' ')}…`, isFinal: true, lang: turn.lang});
      }
      h.onLevel(0);
      h.onState('interrupted');
      phase = 'pause';
      schedule(step, 900);
    },
    setMuted(muted) {
      isMuted = muted;
    },
  };
}
