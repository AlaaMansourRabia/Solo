'use client';

import {LiveCaptions} from '@solo/core/Agent';

export default function LiveCaptionsShowcase() {
  return (
    <LiveCaptions
      className="max-w-[440px]"
      assistantLabel="Harbour Assistant"
      segments={[
        {key: '1', speaker: 'user', text: 'Where is the bus right now?'},
        {key: '2', speaker: 'assistant', text: 'Bus 14 is two stops away, about six minutes from your gate.'},
        {key: '3', speaker: 'user', text: 'Tell me when it is one stop', isFinal: false},
      ]}
    />
  );
}
