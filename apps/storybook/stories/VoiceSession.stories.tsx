import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {Button} from '@solo/core/Button';
import {VoiceSession, type VoiceSessionState} from '@solo/core/Agent';

const STATES: VoiceSessionState[] = ['idle', 'listening', 'thinking', 'speaking', 'interrupted', 'muted', 'error'];

const meta: Meta<typeof VoiceSession> = {
  title: 'Agent/VoiceSession',
  component: VoiceSession,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  args: {state: 'listening', level: 0.4, size: 'md'},
  argTypes: {
    state: {control: 'select', options: STATES},
    level: {control: {type: 'range', min: 0, max: 1, step: 0.05}},
    size: {control: 'inline-radio', options: ['sm', 'md', 'lg']},
  },
};

export default meta;
type Story = StoryObj<typeof VoiceSession>;

/** Use the controls to try every state, size and level. */
export const Playground: Story = {};

/** Each state has its own shape, so it never depends on colour alone. */
export const AllStates: Story = {
  render: () => (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 140px)', gap: 32}}>
      {STATES.map(s => (
        <VoiceSession key={s} state={s} level={0.5} />
      ))}
    </div>
  ),
};

/** sm sits inline in a chat composer, md in a panel, lg is the hero of a voice view. */
export const Sizes: Story = {
  render: () => (
    <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
      <VoiceSession state="speaking" level={0.5} size="sm" />
      <VoiceSession state="speaking" level={0.5} size="md" />
      <VoiceSession state="speaking" level={0.5} size="lg" />
    </div>
  ),
};

/** A simulated microphone level: the rings and halo follow it. */
export const LiveLevel: Story = {
  render: function LiveLevel() {
    const [level, setLevel] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setLevel(0.2 + Math.abs(Math.sin(Date.now() / 300)) * 0.7), 90);
      return () => clearInterval(id);
    }, []);
    return (
      <div style={{display: 'flex', gap: 48}}>
        <VoiceSession state="listening" level={level} size="lg" />
        <VoiceSession state="speaking" level={level} size="lg" />
      </div>
    );
  },
};

/** The orb as a start/stop button, with mute and end controls. */
export const WithControls: Story = {
  render: function WithControls() {
    const [state, setState] = useState<VoiceSessionState>('idle');
    const isOn = state !== 'idle';
    return (
      <VoiceSession
        state={state}
        level={0.4}
        size="lg"
        onPress={() => setState(isOn ? 'idle' : 'listening')}
        actions={
          isOn ? (
            <>
              <Button
                label={state === 'muted' ? 'Unmute' : 'Mute'}
                variant="secondary"
                size="sm"
                onClick={() => setState(state === 'muted' ? 'listening' : 'muted')}
              />
              <Button label="End" variant="ghost" size="sm" onClick={() => setState('idle')} />
            </>
          ) : null
        }
      />
    );
  },
};

/** A specific label tells people more than the state name. */
export const CustomLabel: Story = {
  args: {state: 'thinking', label: 'Checking seats for Friday'},
};
