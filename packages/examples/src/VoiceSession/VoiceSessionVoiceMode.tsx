'use client';

import {useMemo} from 'react';
import {Button} from '@solo/core/Button';
import {LiveCaptions, VoiceSession, createScriptedVoiceAdapter, useVoiceSession} from '@solo/core/Agent';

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
    <div className="flex flex-col items-center gap-(--spacing-6) w-full max-w-[480px] mx-auto">
      <VoiceSession
        state={voice.state}
        level={voice.level}
        size="lg"
        onPress={voice.toggle}
        actions={
          voice.isActive ? (
            <>
              <Button
                label={voice.isMuted ? 'Unmute' : 'Mute'}
                variant="secondary"
                size="sm"
                onClick={voice.isMuted ? voice.unmute : voice.mute}
              />
              <Button label="Interrupt" variant="secondary" size="sm" onClick={voice.interrupt} isDisabled={voice.state !== 'speaking'} />
              <Button label="End" variant="ghost" size="sm" onClick={voice.stop} />
            </>
          ) : null
        }
      />
      <LiveCaptions segments={voice.segments} className="w-full" />
    </div>
  );
}
