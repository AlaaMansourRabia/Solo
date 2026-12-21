'use client';

import {VoiceSession} from '@solo/core/Agent';

export default function VoiceSessionShowcase() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-(--spacing-8)">
      <VoiceSession state="listening" level={0.45} />
      <VoiceSession state="thinking" />
      <VoiceSession state="speaking" level={0.6} />
    </div>
  );
}
