/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Mark', required: true, description: 'A shape per status: hollow dot, thinking dots, spinner, warning, stop, check or cross.'},
  {name: 'Label', required: false, description: 'The status name, or a more specific phrase passed as label. Visually hidden with isLabelHidden.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentStatus',
  displayName: 'Agent Status',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'status', 'ai', 'run', 'working', 'thinking', 'waiting', 'needs you', 'blocked', 'background', 'idle', 'done', 'failed'],
  props: [
    {name: 'status', type: "'idle' | 'thinking' | 'working' | 'waiting' | 'paused' | 'done' | 'error'", description: 'What the agent is doing. waiting means it is blocked on a person (an approval or a question).', required: true},
    {name: 'label', type: 'ReactNode', description: 'Visible text. Defaults to the translated status name; pass a more specific phrase when you have one ("Booking seats").'},
    {name: 'isLabelHidden', type: 'boolean', description: 'Shows only the mark. The text stays available to screen readers.', default: 'false'},
    {name: 'size', type: "'sm' | 'md'", description: 'Text size. Use sm in dense tables and navigation.', default: "'md'"},
    {name: 'isLive', type: 'boolean', description: 'Announces changes through a polite live region. Use it for the one status that represents the current run, never for every row of a list.', default: 'false'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'A compact, labelled status for an AI agent or one run of it. Use it wherever people scan many agents (navigation, tables, tabs, headers) and need to see which ones need them. Every status has its own mark, so it never relies on colour alone.',
    bestPractices: [
      {guidance: true, description: 'Use waiting whenever the agent is blocked on a person; it is the status people look for first.'},
      {guidance: true, description: 'Replace the default label with a specific phrase when you know what the agent is doing ("Comparing 3 seats").'},
      {guidance: true, description: 'Turn on isLive for the status of the run in focus, so screen reader users hear when it finishes or needs them.'},
      {guidance: false, description: 'Use it for system health or presence; use StatusDot or Badge.'},
      {guidance: false, description: 'Show per-step progress with it; AgentPlan already marks each step.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'حالة مختصرة مع تسمية لوكيل ذكاء اصطناعي أو لتشغيل واحد منه.',
  propDescriptions: {
    status: 'ما يفعله الوكيل. تعني waiting أنه متوقف بانتظار شخص (موافقة أو سؤال).',
    label: 'النص الظاهر. القيمة الافتراضية هي اسم الحالة المترجم؛ مرّر عبارة أدق عندما تتوفر ("حجز المقاعد").',
    isLabelHidden: 'يعرض العلامة فقط، ويبقى النص متاحًا لقارئات الشاشة.',
    size: 'حجم النص. استخدم sm في الجداول والتنقّل الكثيف.',
    isLive: 'يعلن التغييرات عبر منطقة حيّة مهذّبة. استخدمه لحالة التشغيل الحالي فقط، لا لكل صف في قائمة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'حالة مختصرة مع تسمية لوكيل ذكاء اصطناعي أو لتشغيل واحد منه. استخدمها حيث يتصفّح الأشخاص وكلاء كثيرين (التنقّل، والجداول، وعلامات التبويب، والترويسات) ويحتاجون إلى معرفة أيّها ينتظرهم. لكل حالة علامة خاصة بها، فلا تعتمد على اللون وحده.',
    bestPractices: [
      {guidance: true, description: 'استخدم waiting كلما توقّف الوكيل بانتظار شخص؛ فهي الحالة التي يبحث عنها الناس أولًا.'},
      {guidance: true, description: 'استبدل التسمية الافتراضية بعبارة محددة عندما تعرف ما يفعله الوكيل ("مقارنة 3 مقاعد").'},
      {guidance: true, description: 'فعّل isLive لحالة التشغيل المعروض، ليسمع مستخدمو قارئات الشاشة متى ينتهي أو يحتاج إليهم.'},
      {guidance: false, description: 'استخدامها لصحة النظام أو الحضور؛ استخدم StatusDot أو Badge.'},
      {guidance: false, description: 'عرض تقدّم كل خطوة بها؛ فـ AgentPlan يميّز كل خطوة بالفعل.'},
    ],
    anatomy: [
      {name: 'العلامة', required: true, description: 'شكل لكل حالة: نقطة مفرغة، أو نقاط التفكير، أو مؤشر دوّار، أو تحذير، أو إيقاف، أو علامة صح، أو علامة خطأ.'},
      {name: 'التسمية', required: false, description: 'اسم الحالة أو عبارة أدق تُمرَّر عبر label، وتُخفى بصريًا مع isLabelHidden.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Compact labelled status of an AI agent or run; one mark per status.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    status: 'idle | thinking | working | waiting (blocked on a person) | paused | done | error.',
    label: 'Visible text; defaults to the translated status.',
    isLabelHidden: 'Mark only; text stays for screen readers.',
    size: 'sm | md.',
    isLive: 'Polite live region; only for the run in focus.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
