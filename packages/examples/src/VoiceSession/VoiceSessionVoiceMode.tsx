'use client';

import {useMemo} from 'react';
import {HandRaisedIcon, MicrophoneIcon, PhoneXMarkIcon} from '@heroicons/react/24/outline';
import {LiveCaptions, VoiceSession, VoiceSessionControl, createScriptedVoiceAdapter, useVoiceSession} from '@solo/core/Agent';

export default function VoiceSessionVoiceMode() {
  const adapter = useMemo(
    () =>
      createScriptedVoiceAdapter([
        {speaker: 'user', text: 'Find me two seats together for Friday, close to the stage'},
        {speaker: 'assistant', text: 'I found three pairs in the lower tier. The best view is row F, seats 12 and 13, for 640 riyals.'},
        {speaker: 'user', text: 'Book row F'},
        {speaker: 'assistant', text: 'Before I pay, please approve 640 riyals on your saved card.'},
      ]),
    [],
  );
  const voice = useVoiceSession({adapter});
  return (
    <div className="flex flex-col items-center gap-(--spacing-5) w-full max-w-[480px] mx-auto">
      <VoiceSession
        state={voice.state}
        level={voice.level}
        size="lg"
        onPress={voice.toggle}
      />
      <LiveCaptions segments={voice.segments} className="w-full" />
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
