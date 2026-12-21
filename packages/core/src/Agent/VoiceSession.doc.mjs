/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Orb', required: true, description: 'A soft gradient sphere with a drifting inner swirl. It breathes while listening, swirls faster while thinking, swells with the voice while speaking, and turns grey when muted or failing. Shows a microphone only when it is a start button.'},
  {name: 'Glow and badge', required: false, description: 'A glow that follows the live audio level while listening or speaking, kept inside the component so it never covers the text; a corner badge marks muted and error.'},
  {name: 'State text', required: true, description: 'A polite live region with the state name or a custom label. Visually hidden with isLabelHidden.'},
  {name: 'Actions', required: false, description: 'Controls under the text, such as mute or end.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'VoiceSession',
  displayName: 'Voice Session',
  group: 'Agent',
  category: 'Agent',
  keywords: ['voice', 'speech', 'microphone', 'orb', 'listening', 'speaking', 'assistant', 'conversation', 'audio', 'level', 'barge-in', 'interrupt', 'mute', 'voice mode'],
  props: [
    {name: 'state', type: "'idle' | 'listening' | 'thinking' | 'speaking' | 'interrupted' | 'muted' | 'error'", description: 'Where the conversation is. interrupted is the short moment after the person talks over the assistant.', required: true},
    {name: 'level', type: 'number', description: 'Live audio level from 0 to 1 (the microphone while listening, the assistant while speaking). Written to a CSS variable; the glow and the swell of the orb follow it.', default: '0'},
    {name: 'size', type: "'sm' | 'md' | 'lg'", description: 'Orb diameter: sm (24px) sits inline in a composer, md (72px) in a panel, lg (112px) is the hero of a full-screen voice view. Room for the glow is reserved around it.', default: "'md'"},
    {name: 'label', type: 'ReactNode', description: 'Visible state text. Defaults to the translated state ("Listening", "Speaking", …).'},
    {name: 'isLabelHidden', type: 'boolean', description: 'Hides the state text visually; it is still announced.', default: 'false'},
    {name: 'onPress', type: '() => void', description: 'Makes the orb a button that starts the session (idle, muted, error) or stops it. Its accessible name follows the state.'},
    {name: 'actions', type: 'ReactNode', description: 'Controls under the text: mute, end, switch to typing.'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'The visual of a voice conversation with an assistant. One orb shows whether it is listening, thinking or speaking, follows the live audio level, and announces each change. Every state has its own shape, so it never relies on colour alone; with reduced motion the shapes stay and the movement stops. Drive it with useVoiceSession, and pair it with LiveCaptions so people can read what was heard.',
    bestPractices: [
      {guidance: true, description: 'Show exactly one VoiceSession while voice is on, in the same place, so people always know whether the microphone is open.'},
      {guidance: true, description: 'Pair it with LiveCaptions; captions confirm what was heard and are the text alternative to the audio.'},
      {guidance: true, description: 'Let people interrupt: when they talk over the assistant, show interrupted briefly and go back to listening.'},
      {guidance: true, description: 'Offer mute and end in actions, and a way to switch to typing.'},
      {guidance: false, description: 'Use it as a dictation button inside a text field; use ChatDictationButton.'},
      {guidance: false, description: 'Hide the state text without another visible cue; the orb alone is easy to misread.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'الواجهة المرئية لمحادثة صوتية مع مساعد: كرة تُظهر هل يستمع أو يفكّر أو يتحدث.',
  propDescriptions: {
    state: 'مكان المحادثة الآن. interrupted هي اللحظة القصيرة بعد أن يتحدث الشخص فوق المساعد.',
    level: 'مستوى الصوت المباشر من 0 إلى 1 (الميكروفون أثناء الاستماع، والمساعد أثناء التحدث). يُكتب في متغيّر CSS ويتبعه التوهج وانتفاخ الكرة.',
    size: 'قطر الكرة: sm ‏(24px) داخل محرّر الرسائل، وmd ‏(72px) في لوحة، وlg ‏(112px) محور عرض صوتي بملء الشاشة. تُحجز مساحة للتوهج حولها.',
    label: 'نص الحالة الظاهر. القيمة الافتراضية هي الحالة المترجمة ("يستمع"، "يتحدث"، …).',
    isLabelHidden: 'يخفي نص الحالة بصريًا مع بقاء الإعلان عنه.',
    onPress: 'يجعل الكرة زرًا يبدأ الجلسة (idle وmuted وerror) أو يوقفها، ويتبع اسمها القابل للوصول الحالة.',
    actions: 'عناصر تحكم تحت النص: كتم الصوت، أو الإنهاء، أو التحويل إلى الكتابة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'الواجهة المرئية لمحادثة صوتية مع مساعد. كرة واحدة تُظهر هل يستمع أو يفكّر أو يتحدث، وتتبع مستوى الصوت المباشر، وتعلن كل تغيير. لكل حالة شكل خاص بها فلا تعتمد على اللون وحده؛ ومع تقليل الحركة تبقى الأشكال وتتوقف الحركة. شغّلها عبر useVoiceSession، واقرنها بـ LiveCaptions ليقرأ الناس ما سُمع.',
    bestPractices: [
      {guidance: true, description: 'اعرض VoiceSession واحدة فقط أثناء تشغيل الصوت وفي المكان نفسه، ليعرف الناس دائمًا هل الميكروفون مفتوح.'},
      {guidance: true, description: 'اقرنها بـ LiveCaptions؛ فالترجمة النصية تؤكد ما سُمع وهي البديل النصي للصوت.'},
      {guidance: true, description: 'اسمح بالمقاطعة: عندما يتحدث الشخص فوق المساعد، اعرض interrupted لحظة ثم عد إلى الاستماع.'},
      {guidance: true, description: 'وفّر كتم الصوت والإنهاء في actions، وطريقة للتحويل إلى الكتابة.'},
      {guidance: false, description: 'استخدامها زرَّ إملاء داخل حقل نصي؛ استخدم ChatDictationButton.'},
      {guidance: false, description: 'إخفاء نص الحالة دون إشارة مرئية أخرى؛ فالكرة وحدها يسهل إساءة فهمها.'},
    ],
    anatomy: [
      {name: 'الكرة', required: true, description: 'كرة متدرجة ناعمة بدوامة داخلية تنساب ببطء. تتنفس أثناء الاستماع، وتدور أسرع أثناء التفكير، وتنتفخ مع الصوت أثناء التحدث، وتصبح رمادية عند الكتم أو الخطأ. لا تعرض ميكروفونًا إلا عندما تكون زر بدء.'},
      {name: 'التوهج والشارة', required: false, description: 'توهج يتبع مستوى الصوت المباشر أثناء الاستماع أو التحدث، ويبقى داخل المكوّن فلا يغطي النص أبدًا؛ وشارة في الزاوية تميّز الكتم والخطأ.'},
      {name: 'نص الحالة', required: true, description: 'منطقة حيّة مهذّبة باسم الحالة أو بتسمية مخصصة، وتُخفى بصريًا مع isLabelHidden.'},
      {name: 'الإجراءات', required: false, description: 'عناصر تحكم تحت النص مثل كتم الصوت أو الإنهاء.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Voice conversation orb: listening/thinking/speaking/interrupted/muted/error, follows audio level, announces state.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    state: 'idle | listening | thinking | speaking | interrupted | muted | error.',
    level: '0–1 live audio level (CSS var).',
    size: 'Orb sm 24px | md 72px | lg 112px; glow room reserved.',
    label: 'State text; defaults to translated state.',
    isLabelHidden: 'Visually hide text; still announced.',
    onPress: 'Orb becomes start/stop button.',
    actions: 'Controls under the text.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
