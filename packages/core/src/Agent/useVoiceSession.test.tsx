import {describe, it, expect, vi, afterEach} from 'vitest';
import {act, renderHook} from '@testing-library/react';
import {createScriptedVoiceAdapter, useVoiceSession, type VoiceSessionAdapter, type VoiceSessionHandlers} from './useVoiceSession';

afterEach(() => vi.useRealTimers());

function manualAdapter() {
  let handlers: VoiceSessionHandlers | null = null;
  const adapter: VoiceSessionAdapter = {
    start: vi.fn(h => {
      handlers = h;
    }),
    stop: vi.fn(),
    interrupt: vi.fn(),
    setMuted: vi.fn(),
  };
  return {adapter, emit: () => handlers!};
}

describe('useVoiceSession', () => {
  it('starts, receives state and captions, and stops', () => {
    const {adapter, emit} = manualAdapter();
    const {result} = renderHook(() => useVoiceSession({adapter}));
    expect(result.current.state).toBe('idle');
    act(() => result.current.start());
    expect(adapter.start).toHaveBeenCalledTimes(1);
    expect(result.current.isActive).toBe(true);
    act(() => {
      emit().onState('speaking');
      emit().onSegment({key: 'a', speaker: 'assistant', text: 'Hi', isFinal: false});
      emit().onSegment({key: 'a', speaker: 'assistant', text: 'Hi there'});
    });
    expect(result.current.state).toBe('speaking');
    expect(result.current.segments).toEqual([{key: 'a', speaker: 'assistant', text: 'Hi there'}]);
    act(() => result.current.stop());
    expect(adapter.stop).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe('idle');
    expect(result.current.isActive).toBe(false);
  });

  it('ignores calls from a stopped session', () => {
    const {adapter, emit} = manualAdapter();
    const {result} = renderHook(() => useVoiceSession({adapter}));
    act(() => result.current.start());
    const old = emit();
    act(() => result.current.stop());
    act(() => old.onState('speaking'));
    expect(result.current.state).toBe('idle');
  });

  it('reports muted while listening and forwards mute and interrupt', () => {
    const {adapter} = manualAdapter();
    const {result} = renderHook(() => useVoiceSession({adapter}));
    act(() => result.current.start());
    act(() => result.current.mute());
    expect(adapter.setMuted).toHaveBeenCalledWith(true);
    expect(result.current.state).toBe('muted');
    act(() => result.current.unmute());
    expect(result.current.state).toBe('listening');
    act(() => result.current.interrupt());
    expect(adapter.interrupt).toHaveBeenCalled();
  });

  it('throttles level updates to animation frames', () => {
    vi.useFakeTimers();
    const {adapter, emit} = manualAdapter();
    const {result} = renderHook(() => useVoiceSession({adapter}));
    act(() => result.current.start());
    act(() => {
      emit().onLevel(0.2);
      emit().onLevel(0.7);
    });
    expect(result.current.level).toBe(0);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(result.current.level).toBe(0.7);
  });
});

describe('createScriptedVoiceAdapter', () => {
  it('plays a scripted conversation through the hook', () => {
    vi.useFakeTimers();
    const adapter = createScriptedVoiceAdapter(
      [
        {speaker: 'user', text: 'Two seats'},
        {speaker: 'assistant', text: 'Found three pairs'},
      ],
      {wordInterval: 10, thinkingMs: 20, pauseMs: 10},
    );
    const {result} = renderHook(() => useVoiceSession({adapter}));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(40);
    });
    expect(result.current.segments[0]).toMatchObject({speaker: 'user', text: 'Two seats', isFinal: true});
    act(() => {
      vi.advanceTimersByTime(25);
    });
    expect(['thinking', 'speaking']).toContain(result.current.state);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.segments[1]).toMatchObject({speaker: 'assistant', text: 'Found three pairs', isFinal: true});
    expect(result.current.state).toBe('listening');
  });

  it('stops mid-sentence on interrupt', () => {
    vi.useFakeTimers();
    const adapter = createScriptedVoiceAdapter([{speaker: 'assistant', text: 'one two three four five six'}], {
      wordInterval: 10,
      thinkingMs: 0,
      pauseMs: 0,
    });
    const {result} = renderHook(() => useVoiceSession({adapter}));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(25);
    });
    act(() => result.current.interrupt());
    expect(result.current.state).toBe('interrupted');
    expect(result.current.segments[0].text.endsWith('…')).toBe(true);
    expect(result.current.segments[0].isFinal).toBe(true);
  });
});
