'use client';

import {useState} from 'react';
import {HandRaisedIcon, MicrophoneIcon, PhoneXMarkIcon} from '@heroicons/react/24/outline';
import {VoiceSessionControl} from '@solo/core/Agent';

export default function VoiceSessionControlShowcase() {
  const [isMuted, setIsMuted] = useState(false);
  return (
    <div className="flex items-start justify-center gap-(--spacing-4)">
      <VoiceSessionControl
        label={isMuted ? 'Unmute' : 'Mute'}
        icon={<MicrophoneIcon className="w-[22px] h-[22px]" />}
        isPressed={isMuted}
        onPress={() => setIsMuted(m => !m)}
      />
      <VoiceSessionControl label="Interrupt" icon={<HandRaisedIcon className="w-[22px] h-[22px]" />} />
      <VoiceSessionControl label="End call" icon={<PhoneXMarkIcon className="w-[22px] h-[22px]" />} tone="end" />
    </div>
  );
}
