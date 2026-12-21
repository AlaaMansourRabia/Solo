/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Disc', required: true, description: 'A 52px round button face holding the glyph. Filled while pressed; red for the end control.'},
  {name: 'Label', required: true, description: 'One word under the disc; also the accessible name.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'VoiceSessionControl',
  displayName: 'Voice Session Control',
  group: 'Agent',
  category: 'Agent',
  keywords: ['voice', 'call', 'control', 'mute', 'end', 'hang up', 'interrupt', 'keyboard', 'round button'],
  props: [
    {name: 'label', type: 'string', description: 'Name shown under the button; also its accessible name. Keep it to one word.', required: true},
    {name: 'icon', type: 'ReactNode', description: 'Glyph inside the disc, about 22px.', required: true},
    {name: 'onPress', type: '() => void', description: 'Called when the control is pressed.'},
    {name: 'isPressed', type: 'boolean', description: 'Makes it a toggle (mute, keyboard) and fills it while on. Leave undefined for one-off actions such as Interrupt or End.'},
    {name: 'isDisabled', type: 'boolean', description: 'Disables the control and dims it.', default: 'false'},
    {name: 'tone', type: "'default' | 'end'", description: 'end paints the disc in the error colour for the control that ends the conversation.', default: "'default'"},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'A round control with its name underneath, for the row under a VoiceSession: Mute, Interrupt, Keyboard, End. Modelled on phone call screens, so people recognise it at a glance.',
    bestPractices: [
      {guidance: true, description: 'Keep the row to three or four controls, with End last and red.'},
      {guidance: true, description: 'Use isPressed for toggles so their state is visible and announced.'},
      {guidance: true, description: 'Disable controls that do nothing right now (Interrupt while nobody speaks) instead of hiding them, so the row does not jump.'},
      {guidance: false, description: 'Use it as a general icon button; use IconButton or Button.'},
      {guidance: false, description: 'Hide the label; the round shape alone does not say what it does.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'عنصر تحكم دائري مع اسمه أسفله، لصف عناصر التحكم تحت VoiceSession.',
  propDescriptions: {
    label: 'الاسم الظاهر تحت الزر، وهو أيضًا اسمه القابل للوصول. اجعله كلمة واحدة.',
    icon: 'الرمز داخل القرص، بحجم 22px تقريبًا.',
    onPress: 'يُستدعى عند الضغط على عنصر التحكم.',
    isPressed: 'يجعله زر تبديل (كتم، لوحة مفاتيح) ويملؤه أثناء التشغيل. اتركه غير محدد للإجراءات المفردة مثل المقاطعة أو الإنهاء.',
    isDisabled: 'يعطّل عنصر التحكم ويخفّت لونه.',
    tone: 'يلوّن end القرص بلون الخطأ لعنصر التحكم الذي ينهي المحادثة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'عنصر تحكم دائري مع اسمه أسفله، للصف تحت VoiceSession: كتم، ومقاطعة، ولوحة مفاتيح، وإنهاء. مستوحى من شاشات المكالمات الهاتفية ليتعرّف عليه الناس فورًا.',
    bestPractices: [
      {guidance: true, description: 'اجعل الصف ثلاثة أو أربعة عناصر تحكم، مع الإنهاء في الأخير باللون الأحمر.'},
      {guidance: true, description: 'استخدم isPressed لأزرار التبديل لتكون حالتها ظاهرة ومُعلنة.'},
      {guidance: true, description: 'عطّل عناصر التحكم التي لا تفعل شيئًا الآن (المقاطعة حين لا يتحدث أحد) بدلًا من إخفائها، حتى لا يتحرك الصف.'},
      {guidance: false, description: 'استخدامه زر أيقونة عامًا؛ استخدم IconButton أو Button.'},
      {guidance: false, description: 'إخفاء التسمية؛ فالشكل الدائري وحده لا يوضح ما يفعله.'},
    ],
    anatomy: [
      {name: 'القرص', required: true, description: 'وجه زر دائري بقطر 52px يحمل الرمز. يمتلئ أثناء الضغط، ويكون أحمر لعنصر الإنهاء.'},
      {name: 'التسمية', required: true, description: 'كلمة واحدة تحت القرص، وهي أيضًا الاسم القابل للوصول.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Round voice control with label underneath (mute/interrupt/keyboard/end).',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    label: 'One-word visible + accessible name.',
    icon: '~22px glyph.',
    onPress: 'Press handler.',
    isPressed: 'Toggle state (aria-pressed); filled when on.',
    isDisabled: 'Disabled + dimmed.',
    tone: "'default' | 'end' (red).",
    className: 'Tailwind layout classes; merged via cn().',
  },
};
