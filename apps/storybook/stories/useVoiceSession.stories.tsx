import type {Meta, StoryObj} from '@storybook/react';
import {useMemo} from 'react';
import {HandRaisedIcon, MicrophoneIcon, PhoneXMarkIcon} from '@heroicons/react/24/outline';
import {
  LiveCaptions,
  VoiceSession,
  VoiceSessionControl,
  createScriptedVoiceAdapter,
  useVoiceSession,
  type VoiceScriptTurn,
} from '@solo/core/Agent';

const meta: Meta = {
  title: 'Agent/useVoiceSession',
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'useVoiceSession runs a voice conversation through an adapter. These stories use createScriptedVoiceAdapter, which plays a written conversation with timers: press the orb, then try Mute, Interrupt (while the assistant speaks) and End.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

function VoiceDemo({script, assistantLabel}: {script: VoiceScriptTurn[]; assistantLabel?: string}) {
  const adapter = useMemo(() => createScriptedVoiceAdapter(script), [script]);
  const voice = useVoiceSession({adapter});
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 480}}>
      <VoiceSession
        state={voice.state}
        level={voice.level}
        size="lg"
        onPress={voice.toggle}
      />
      <LiveCaptions segments={voice.segments} size="lg" assistantLabel={assistantLabel} style={{width: '100%'}} />
      <div className="flex items-start justify-center gap-(--spacing-4)">
        <VoiceSessionControl
          label={voice.isMuted ? 'Unmute' : 'Mute'}
          icon={<MicrophoneIcon className="w-[22px] h-[22px]" />}
          isPressed={voice.isMuted}
          isDisabled={!voice.isActive}
          onPress={voice.isMuted ? voice.unmute : voice.mute}
        />
        <VoiceSessionControl
          label="Interrupt"
          icon={<HandRaisedIcon className="w-[22px] h-[22px]" />}
          isDisabled={voice.state !== 'speaking'}
          onPress={voice.interrupt}
        />
        <VoiceSessionControl
          label="End call"
          icon={<PhoneXMarkIcon className="w-[22px] h-[22px]" />}
          tone="end"
          isDisabled={!voice.isActive}
          onPress={voice.stop}
        />
      </div>
    </div>
  );
}

const BOOKING: VoiceScriptTurn[] = [
  {speaker: 'user', text: 'Find me two seats together for Friday, close to the stage'},
  {speaker: 'assistant', text: 'I found three pairs in the lower tier. The best view is row F, seats 12 and 13, for 640 riyals.'},
  {speaker: 'user', text: 'Book row F'},
  {speaker: 'assistant', text: 'Before I pay, please approve 640 riyals on your saved card.'},
];

/** Booking concert seats by voice. */
export const SeatBooking: Story = {
  render: () => <VoiceDemo script={BOOKING} />,
};

const BUS: VoiceScriptTurn[] = [
  {speaker: 'user', text: 'Where is the school bus right now?'},
  {speaker: 'assistant', text: 'Bus 14 is two stops away, about six minutes from your gate.'},
  {speaker: 'user', text: 'Tell me when it is one stop away'},
  {speaker: 'assistant', text: 'Done. I will notify you when it leaves Al Noor Street.'},
];

/** A parent asking a school-bus assistant, with a named assistant. */
export const BusAssistant: Story = {
  render: () => <VoiceDemo script={BUS} assistantLabel="Bus Assistant" />,
};

const MIXED: VoiceScriptTurn[] = [
  {speaker: 'user', text: 'احجز مقعدين near the aisle يوم الجمعة', lang: 'ar'},
  {speaker: 'assistant', text: 'وجدت مقعدين في الصف F بجانب الممر بسعر 640 ريالًا. هل أكمل الحجز؟', lang: 'ar'},
  {speaker: 'user', text: 'Yes, book them', lang: 'en'},
  {speaker: 'assistant', text: 'تمام، أحتاج موافقتك على الدفع أولًا.', lang: 'ar'},
];

/** Arabic and English in one conversation, as people really talk. */
export const ArabicAndEnglish: Story = {
  render: () => <VoiceDemo script={MIXED} />,
};
