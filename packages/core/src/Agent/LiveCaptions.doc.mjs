/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Line', required: true, description: 'One segment: the speaker name above what was said.'},
  {name: 'Speaker', required: true, description: 'You or Assistant by default; the assistant name uses the accent colour.'},
  {name: 'Caret', required: false, description: 'A blinking caret after a line that is still being transcribed (isFinal false).'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'LiveCaptions',
  displayName: 'Live Captions',
  group: 'Agent',
  category: 'Agent',
  keywords: ['captions', 'subtitles', 'transcript', 'voice', 'speech', 'live', 'interim', 'bilingual', 'arabic', 'rtl', 'assistant'],
  props: [
    {name: 'segments', type: 'LiveCaptionSegment[]', description: 'Transcript lines, oldest first. Each has key, speaker ("user" | "assistant"), text, and optional speakerLabel, isFinal (default true) and lang.', required: true},
    {name: 'maxSegments', type: 'number', description: 'How many of the latest lines to show; older lines fade.', default: '3'},
    {name: 'label', type: 'string', description: 'Accessible name of the region. Defaults to "Live captions".'},
    {name: 'userLabel', type: 'ReactNode', description: 'Speaker name for the person. Defaults to "You".'},
    {name: 'assistantLabel', type: 'ReactNode', description: 'Speaker name for the assistant. Defaults to "Assistant".'},
    {name: 'size', type: "'md' | 'lg'", description: 'md for panels, lg for a full-screen voice view.', default: "'md'"},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'Live captions of a voice conversation: the latest few lines with who said each, updating in place while speech is recognised. Lines take dir="auto" and their lang, so Arabic, English and lines that mix both read in the right direction. It is a polite log region, so screen readers hear new lines.',
    bestPractices: [
      {guidance: true, description: 'Place it under or beside VoiceSession so people can check what the assistant heard.'},
      {guidance: true, description: 'Keep a segment key while it is interim so the line updates instead of repeating.'},
      {guidance: true, description: 'Set lang on each segment when you know it; it picks the right font and pronunciation for assistive technology.'},
      {guidance: false, description: 'Use it for typed chat; use ChatMessageList.'},
      {guidance: false, description: 'Show the whole history here; keep a few lines and put the full transcript in a chat or log.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'ترجمة نصية مباشرة لمحادثة صوتية: آخر بضعة أسطر مع اسم المتحدث.',
  propDescriptions: {
    segments: 'أسطر النص من الأقدم إلى الأحدث. لكل سطر key وspeaker ‏("user" | "assistant") وtext، واختياريًا speakerLabel وisFinal (الافتراضي true) وlang.',
    maxSegments: 'عدد أحدث الأسطر المعروضة؛ وتخفت الأسطر الأقدم.',
    label: 'الاسم القابل للوصول للمنطقة. القيمة الافتراضية "الترجمة النصية المباشرة".',
    userLabel: 'اسم المتحدث للشخص. القيمة الافتراضية "أنت".',
    assistantLabel: 'اسم المتحدث للمساعد. القيمة الافتراضية "المساعد".',
    size: 'md للوحات، وlg لعرض صوتي بملء الشاشة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'ترجمة نصية مباشرة لمحادثة صوتية: آخر بضعة أسطر مع من قال كلًّا منها، وتتحدّث في مكانها أثناء التعرّف على الكلام. تأخذ الأسطر dir="auto" ولغتها، فتُقرأ العربية والإنجليزية والأسطر التي تمزج بينهما بالاتجاه الصحيح. وهي منطقة سجل مهذّبة، فتسمع قارئات الشاشة الأسطر الجديدة.',
    bestPractices: [
      {guidance: true, description: 'ضعها تحت VoiceSession أو بجانبها ليتحقق الناس مما سمعه المساعد.'},
      {guidance: true, description: 'احتفظ بمفتاح السطر ما دام مؤقتًا ليتحدّث السطر بدلًا من تكراره.'},
      {guidance: true, description: 'عيّن lang لكل سطر عندما تعرفها؛ فهي تختار الخط والنطق الصحيحين للتقنيات المساعدة.'},
      {guidance: false, description: 'استخدامها للمحادثة المكتوبة؛ استخدم ChatMessageList.'},
      {guidance: false, description: 'عرض السجل كاملًا هنا؛ أبقِ بضعة أسطر وضع النص الكامل في محادثة أو سجل.'},
    ],
    anatomy: [
      {name: 'السطر', required: true, description: 'مقطع واحد: اسم المتحدث فوق ما قيل.'},
      {name: 'المتحدث', required: true, description: '"أنت" أو "المساعد" افتراضيًا؛ ويستخدم اسم المساعد لون التمييز.'},
      {name: 'المؤشر', required: false, description: 'مؤشر وامض بعد سطر ما زال قيد التفريغ (isFinal بقيمة false).'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Live transcript lines of a voice conversation; dir="auto" per line, interim caret, polite log.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    segments: 'Lines oldest first: key, speaker, text, speakerLabel?, isFinal?, lang?.',
    maxSegments: 'Latest N lines shown.',
    label: 'Region aria-label.',
    userLabel: 'Person speaker name.',
    assistantLabel: 'Assistant speaker name.',
    size: 'md | lg.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
