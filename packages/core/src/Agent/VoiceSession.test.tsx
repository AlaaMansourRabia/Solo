import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {VoiceSession, type VoiceSessionState} from './VoiceSession';

const ALL: VoiceSessionState[] = ['idle', 'listening', 'thinking', 'speaking', 'interrupted', 'muted', 'error'];

describe('VoiceSession', () => {
  it('announces the translated state in a polite live region', () => {
    render(<VoiceSession state="listening" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('Listening');
  });

  it('renders every state with an orb and its theming attributes', () => {
    for (const state of ALL) {
      const {container, unmount} = render(<VoiceSession state={state} />);
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute('data-state', state);
      expect(root.className).toContain('solo-voice-session');
      expect(root.querySelector('[data-voice-session-orb]')).not.toBeNull();
      unmount();
    }
  });

  it('writes the clamped level to a CSS variable', () => {
    const {container, rerender} = render(<VoiceSession state="speaking" level={0.4} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--_voice-level')).toBe('0.4');
    rerender(<VoiceSession state="speaking" level={3} />);
    expect(root.style.getPropertyValue('--_voice-level')).toBe('1');
  });

  it('is not a button without onPress', () => {
    render(<VoiceSession state="idle" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('becomes a start/stop button with onPress', async () => {
    const onPress = vi.fn();
    const {rerender} = render(<VoiceSession state="idle" onPress={onPress} />);
    const button = screen.getByRole('button', {name: 'Start talking'});
    await userEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    rerender(<VoiceSession state="listening" onPress={onPress} />);
    expect(screen.getByRole('button', {name: 'Stop talking'})).toBeInTheDocument();
  });

  it('uses a custom label, can hide it visually, and renders actions', () => {
    render(<VoiceSession state="speaking" label="Reading your seats" isLabelHidden actions={<button type="button">Mute</button>} />);
    expect(screen.getByRole('status')).toHaveTextContent('Reading your seats');
    expect(screen.getByRole('button', {name: 'Mute'})).toBeInTheDocument();
  });
});
