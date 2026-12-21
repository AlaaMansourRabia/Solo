'use client';

import {VoiceSession} from '@solo/core/Agent';

const STATES = ['idle', 'listening', 'thinking', 'speaking', 'interrupted', 'muted', 'error'] as const;

export default function VoiceSessionAllStates() {
  return (
    <div className="flex flex-col gap-(--spacing-6)">
      <div className="grid grid-cols-4 gap-(--spacing-6)">
        {STATES.map(state => (
          <VoiceSession key={state} state={state} level={0.5} />
        ))}
      </div>
      <div className="flex flex-wrap gap-(--spacing-4)">
        {STATES.map(state => (
          <VoiceSession key={state} state={state} size="sm" level={0.5} />
        ))}
      </div>
    </div>
  );
}
