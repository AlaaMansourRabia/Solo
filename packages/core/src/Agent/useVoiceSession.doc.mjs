/** @type {import('@solo/docs-types').HookDoc} */
export const docs = {
  name: 'useVoiceSession',
  displayName: 'useVoiceSession',
  group: 'Agent',
  keywords: ['voice', 'speech', 'session', 'microphone', 'captions', 'adapter', 'scripted', 'prototype', 'interrupt', 'mute', 'realtime'],
  params: [
    {name: 'adapter', type: 'VoiceSessionAdapter', description: 'Connects the hook to a speech stack: start(handlers), stop(), and optional interrupt() and setMuted(muted). Use createScriptedVoiceAdapter(script) to prototype without audio or API keys.', required: true},
    {name: 'onSegment', type: '(segment: LiveCaptionSegment) => void', description: 'Called for every caption line the adapter reports, e.g. to send final user lines to your agent.'},
    {name: 'onStateChange', type: '(state: VoiceSessionState) => void', description: 'Called when the session state changes.'},
  ],
  returns: [
    {name: 'state', type: 'VoiceSessionState', description: 'Pass to VoiceSession. Reads "muted" while the microphone is off and the assistant is not talking.'},
    {name: 'level', type: 'number', description: 'Live audio level 0–1, updated at most once per animation frame.'},
    {name: 'segments', type: 'LiveCaptionSegment[]', description: 'Every caption line of the session, oldest first; pass to LiveCaptions.'},
    {name: 'isActive', type: 'boolean', description: 'True between start and stop.'},
    {name: 'isMuted', type: 'boolean', description: 'True while the microphone is muted.'},
    {name: 'start', type: '() => void', description: 'Starts the session through the adapter.'},
    {name: 'stop', type: '() => void', description: 'Stops the session and resets the level.'},
    {name: 'toggle', type: '() => void', description: 'Starts or stops; a ready-made VoiceSession onPress.'},
    {name: 'interrupt', type: '() => void', description: 'The person talks over the assistant: the adapter stops speaking and listens again.'},
    {name: 'mute', type: '() => void', description: 'Turns the microphone off.'},
    {name: 'unmute', type: '() => void', description: 'Turns the microphone back on.'},
    {name: 'clear', type: '() => void', description: 'Clears the captions.'},
  ],
  usage: {
    description:
      'Runs a voice conversation and returns the state, level and captions to render with VoiceSession and LiveCaptions. Audio comes from an adapter, so the same UI works with a browser speech API, a realtime voice model, or createScriptedVoiceAdapter(script, options): a written conversation played with timers (user words stream in, the assistant thinks, then speaks with a moving level; interrupt and mute work). Calls from a stopped session are ignored, and the level is throttled to animation frames.',
    bestPractices: [
      {guidance: true, description: 'Prototype with createScriptedVoiceAdapter, then swap in a real adapter without changing the UI.'},
      {guidance: true, description: 'Use onSegment to act on final user lines (isFinal true), not on interim words.'},
      {guidance: true, description: 'Call stop when the voice view closes; the hook also stops the adapter on unmount.'},
      {guidance: false, description: 'Re-render on every audio sample yourself; report levels through onLevel and let the hook throttle them.'},
    ],
  },
  relatedComponents: ['VoiceSession', 'LiveCaptions'],
  importPath: '@solo/core/Agent',
  category: 'Agent',
};

/** @type {import('@solo/docs-types').HookTranslationDoc} */
export const docsAr = {
  description: 'خطّاف (hook) يشغّل محادثة صوتية عبر محوّل قابل للاستبدال ويعيد الحالة والمستوى والترجمة النصية.',
  paramDescriptions: {
    adapter: 'يربط الخطّاف بمنظومة الكلام: start(handlers) وstop()، واختياريًا interrupt() وsetMuted(muted). استخدم createScriptedVoiceAdapter(script) للنماذج الأولية دون صوت أو مفاتيح API.',
    onSegment: 'يُستدعى لكل سطر ترجمة يبلّغ عنه المحوّل، مثلًا لإرسال أسطر المستخدم النهائية إلى الوكيل.',
    onStateChange: 'يُستدعى عند تغيّر حالة الجلسة.',
  },
  returnDescriptions: {
    state: 'مرّرها إلى VoiceSession. تكون "muted" ما دام الميكروفون مغلقًا والمساعد لا يتحدث.',
    level: 'مستوى الصوت المباشر من 0 إلى 1، ويتحدّث مرة واحدة على الأكثر في كل إطار رسم.',
    segments: 'كل أسطر الترجمة في الجلسة من الأقدم إلى الأحدث؛ مرّرها إلى LiveCaptions.',
    isActive: 'صحيحة بين البدء والإيقاف.',
    isMuted: 'صحيحة ما دام الميكروفون مكتومًا.',
    start: 'يبدأ الجلسة عبر المحوّل.',
    stop: 'يوقف الجلسة ويعيد ضبط المستوى.',
    toggle: 'يبدأ أو يوقف؛ جاهز ليكون onPress في VoiceSession.',
    interrupt: 'يتحدث الشخص فوق المساعد: يتوقف المحوّل عن الكلام ويعود إلى الاستماع.',
    mute: 'يغلق الميكروفون.',
    unmute: 'يعيد تشغيل الميكروفون.',
    clear: 'يمسح الترجمة النصية.',
  },
  usage: {
    description: 'يشغّل محادثة صوتية ويعيد الحالة والمستوى والترجمة النصية لعرضها عبر VoiceSession وLiveCaptions. يأتي الصوت من محوّل، فتعمل الواجهة نفسها مع واجهة الكلام في المتصفح، أو نموذج صوتي فوري، أو createScriptedVoiceAdapter(script, options): محادثة مكتوبة تُشغَّل بمؤقتات (تتدفق كلمات المستخدم، ثم يفكّر المساعد، ثم يتحدث بمستوى متحرك؛ وتعمل المقاطعة وكتم الصوت). تُتجاهل استدعاءات الجلسة المتوقفة، ويُحدّ المستوى بإطارات الرسم.',
    bestPractices: [
      {guidance: true, description: 'ابنِ النموذج الأولي بـ createScriptedVoiceAdapter، ثم استبدله بمحوّل حقيقي دون تغيير الواجهة.'},
      {guidance: true, description: 'استخدم onSegment للتصرف بناءً على أسطر المستخدم النهائية (isFinal بقيمة true)، لا على الكلمات المؤقتة.'},
      {guidance: true, description: 'استدعِ stop عند إغلاق العرض الصوتي؛ كما يوقف الخطّاف المحوّل عند إزالة المكوّن.'},
      {guidance: false, description: 'إعادة العرض بنفسك مع كل عيّنة صوت؛ أبلغ عن المستويات عبر onLevel ودع الخطّاف يحدّ منها.'},
    ],
  },
};
