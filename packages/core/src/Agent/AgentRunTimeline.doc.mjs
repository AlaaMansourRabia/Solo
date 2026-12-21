/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Rail', required: true, description: 'Vertical line joining the events, oldest at the top.'},
  {name: 'Event mark', required: true, description: 'Glyph for the kind (message, tool, step, approval, checkpoint, handoff, error), outlined in the status colour; a spinner while running.'},
  {name: 'Title and time', required: true, description: 'What happened, with the time on the end side.'},
  {name: 'Actor and description', required: false, description: 'Who did it when it was not the agent, and one line of context.'},
  {name: 'Detail', required: false, description: 'Output, diff or message behind a Show details disclosure.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentRunTimeline',
  displayName: 'Agent Run Timeline',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'run', 'timeline', 'activity', 'history', 'log', 'trace', 'background', 'events', 'audit', 'ai', 'observability'],
  props: [
    {name: 'events', type: 'AgentRunEvent[]', description: 'The events, oldest first. Each has key, title, kind, status, description, time, actor and detail.', required: true},
    {name: 'label', type: 'string', description: 'Accessible name of the list. Defaults to the translated "Run activity".'},
    {name: 'emptyState', type: 'ReactNode', description: 'Shown when there are no events. Defaults to the translated "No activity yet".'},
    {name: 'isLive', type: 'boolean', description: 'Announces each new event title (when it is a string) to screen readers. Use it for the run on screen.', default: 'false'},
    {name: 'defaultExpandedKeys', type: 'string[]', description: 'Events whose detail starts expanded.'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'The activity history of an agent run, oldest first: messages, tool calls, steps, approvals, checkpoints, handoffs and errors on a vertical rail, each with status, time, actor and an expandable detail. It stands on its own, outside a chat: run detail pages, side panels and activity feeds.',
    bestPractices: [
      {guidance: true, description: 'Write titles as outcomes ("Found 3 suppliers under budget"), not function names.'},
      {guidance: true, description: 'Name the actor whenever a person or another agent acted, so the record shows who did what.'},
      {guidance: true, description: 'Put raw output behind detail; keep the rail scannable.'},
      {guidance: false, description: 'Use it inside an assistant message for the tools that reply used; use ChatToolCalls.'},
      {guidance: false, description: 'Use it for steps the agent has not taken yet; use AgentPlan.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'سجل نشاط تشغيل وكيل، الأقدم أولًا، على خط زمني عمودي.',
  propDescriptions: {
    events: 'الأحداث، الأقدم أولًا. لكل منها key وtitle وkind وstatus وdescription وtime وactor وdetail.',
    label: 'الاسم القابل للوصول للقائمة. القيمة الافتراضية هي "نشاط التشغيل" مترجمة.',
    emptyState: 'يظهر عند عدم وجود أحداث. القيمة الافتراضية هي "لا يوجد نشاط بعد" مترجمة.',
    isLive: 'يعلن عنوان كل حدث جديد (حين يكون نصًّا) لقارئات الشاشة. استخدمه للتشغيل المعروض.',
    defaultExpandedKeys: 'الأحداث التي تبدأ تفاصيلها موسّعة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'سجل نشاط تشغيل وكيل، الأقدم أولًا: الرسائل، واستدعاءات الأدوات، والخطوات، والموافقات، ونقاط الاستعادة، والتحويلات، والأخطاء على خط عمودي، ولكل منها حالة ووقت وفاعل وتفاصيل قابلة للتوسيع. يعمل بمفرده خارج المحادثة: في صفحات تفاصيل التشغيل، واللوحات الجانبية، وموجزات النشاط.',
    bestPractices: [
      {guidance: true, description: 'اكتب العناوين كنتائج ("تم العثور على 3 موردين ضمن الميزانية")، لا كأسماء دوال.'},
      {guidance: true, description: 'سمِّ الفاعل كلما تصرّف شخص أو وكيل آخر، ليُظهر السجل من فعل ماذا.'},
      {guidance: true, description: 'ضع المخرجات الخام في detail؛ وأبقِ الخط سهل التصفّح.'},
      {guidance: false, description: 'استخدامه داخل رسالة المساعد للأدوات التي استخدمها الرد؛ استخدم ChatToolCalls.'},
      {guidance: false, description: 'استخدامه لخطوات لم يتخذها الوكيل بعد؛ استخدم AgentPlan.'},
    ],
    anatomy: [
      {name: 'الخط', required: true, description: 'خط عمودي يربط الأحداث، والأقدم في الأعلى.'},
      {name: 'علامة الحدث', required: true, description: 'رمز للنوع (رسالة، أداة، خطوة، موافقة، نقطة استعادة، تحويل، خطأ) محاط بلون الحالة؛ ومؤشر دوّار أثناء التنفيذ.'},
      {name: 'العنوان والوقت', required: true, description: 'ما حدث، مع الوقت في جهة النهاية.'},
      {name: 'الفاعل والوصف', required: false, description: 'من قام بالفعل حين لا يكون الوكيل، وسطر من السياق.'},
      {name: 'التفاصيل', required: false, description: 'المخرجات أو الفروقات أو الرسالة خلف زر "إظهار التفاصيل".'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Agent run activity history on a rail: kind glyph, status, time, actor, expandable detail. Standalone (not in chat).',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    events: 'AgentRunEvent[] oldest first.',
    label: 'List aria-label.',
    emptyState: 'Shown with no events.',
    isLive: 'Announce new string titles.',
    defaultExpandedKeys: 'Initially expanded details.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
