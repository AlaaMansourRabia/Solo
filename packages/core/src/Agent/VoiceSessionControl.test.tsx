import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {VoiceSessionControl} from './VoiceSessionControl';

describe('VoiceSessionControl', () => {
  it('is a button named by its visible label', () => {
    render(<VoiceSessionControl label="End" icon={<svg />} tone="end" />);
    const button = screen.getByRole('button', {name: 'End'});
    expect(button).toHaveAttribute('data-tone', 'end');
    expect(button.className).toContain('solo-voice-session-control');
  });

  it('calls onPress', async () => {
    const onPress = vi.fn();
    render(<VoiceSessionControl label="Interrupt" icon={<svg />} onPress={onPress} />);
    await userEvent.click(screen.getByRole('button', {name: 'Interrupt'}));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('exposes toggle state only when isPressed is given', () => {
    const {rerender} = render(<VoiceSessionControl label="Mute" icon={<svg />} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    rerender(<VoiceSessionControl label="Mute" icon={<svg />} isPressed />);
    expect(screen.getByRole('button', {pressed: true})).toBeInTheDocument();
  });

  it('does not fire when disabled', async () => {
    const onPress = vi.fn();
    render(<VoiceSessionControl label="Mute" icon={<svg />} onPress={onPress} isDisabled />);
    await userEvent.click(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
