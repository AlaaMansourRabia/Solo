/** @type {import('@solo/docs-types').TemplateDoc} */
export const doc = {
  type: 'block',
  exampleFor: 'VoiceSession',
  name: 'VoiceSession — Voice mode',
  displayName: 'VoiceSession — Voice mode',
  description: 'A scripted booking conversation: press the orb to start, then mute, interrupt the assistant or end. Runs on createScriptedVoiceAdapter, so no microphone or API key is needed.',
  displayNameAr: 'VoiceSession — الوضع الصوتي',
  descriptionAr: 'محادثة حجز مكتوبة مسبقًا: اضغط الكرة للبدء، ثم اكتم الصوت أو قاطع المساعد أو أنهِ المحادثة. تعمل عبر createScriptedVoiceAdapter فلا تحتاج إلى ميكروفون أو مفتاح API.',
  isReady: true,
  order: 2,
  aspectRatio: 4 / 3,
  componentsUsed: ['VoiceSession', 'LiveCaptions', 'Button'],
};
