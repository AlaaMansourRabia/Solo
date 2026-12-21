'use client';

import {LiveCaptions} from '@solo/core/Agent';

export default function LiveCaptionsBilingual() {
  return (
    <LiveCaptions
      className="max-w-[440px]"
      size="lg"
      segments={[
        {key: '1', speaker: 'user', text: 'احجز مقعدين near the aisle', lang: 'ar'},
        {key: '2', speaker: 'assistant', text: 'وجدت مقعدين في الصف F بجانب الممر، 640 ريالًا.', lang: 'ar'},
        {key: '3', speaker: 'user', text: 'Perfect, book them', lang: 'en', isFinal: false},
      ]}
    />
  );
}
