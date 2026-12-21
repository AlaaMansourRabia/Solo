/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Parties', required: true, description: 'The handing agent (optional), an arrow that mirrors in right-to-left, and the receiver, each with avatar, name and role.'},
  {name: 'Heading', required: true, description: '"Handing over to …" for a person, "Passing to …" for another agent.'},
  {name: 'Status', required: true, description: 'Requested, connecting (spinner), connected or not available, each with its own mark.'},
  {name: 'Reason', required: false, description: 'Why the agent is handing over.'},
  {name: 'Summary', required: false, description: 'A muted block with what the receiver will see.'},
  {name: 'Footer', required: false, description: 'Custom actions and the Cancel button.'},
];

const partyType = '{name: string; role?: string; avatarSrc?: string}';

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentHandoff',
  displayName: 'Agent Handoff',
  group: 'Agent',
  category: 'Agent',
  keywords: ['handoff', 'hand over', 'escalate', 'escalation', 'transfer', 'human', 'person', 'agent', 'ai', 'support', 'live agent', 'human in the loop'],
  props: [
    {name: 'to', type: partyType, description: 'Who takes over the task.', required: true},
    {name: 'from', type: partyType, description: 'The agent handing the task over.'},
    {name: 'kind', type: "'person' | 'agent'", description: 'Whether the receiver is a person or another agent; changes the heading and avatar shape.', default: "'person'"},
    {name: 'status', type: "'requested' | 'connecting' | 'connected' | 'declined'", description: 'How far the handoff has got.', default: "'requested'"},
    {name: 'reason', type: 'ReactNode', description: 'Why the agent is handing over.'},
    {name: 'summary', type: 'ReactNode', description: 'The summary the receiver gets, so nobody has to repeat themselves.'},
    {name: 'onCancel', type: '() => void', description: 'Cancels the handoff. Shows a Cancel button while requested or connecting.'},
    {name: 'actions', type: 'ReactNode', description: 'Extra actions at the end of the footer.'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'A card that shows an agent handing a task to a person or to another agent: who is involved, how far the handoff has got, why it happened and the summary the receiver gets. Use it when an agent reaches the edge of what it may or can do.',
    bestPractices: [
      {guidance: true, description: 'Always pass a summary, so the receiver can continue without the person repeating themselves.'},
      {guidance: true, description: 'Say why in the reason ("Refunds above 500 SAR need a person"), so the handoff does not feel like a failure.'},
      {guidance: true, description: 'Offer a way back to the agent in actions while the person waits.'},
      {guidance: false, description: 'Use it for an approval the agent can continue after; use AgentApproval.'},
      {guidance: false, description: 'Hide that the receiver is another agent; set kind="agent".'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'بطاقة تعرض وكيلًا يحوّل مهمة إلى شخص أو إلى وكيل آخر.',
  propDescriptions: {
    to: 'من يتولّى المهمة.',
    from: 'الوكيل الذي يحوّل المهمة.',
    kind: 'هل المستلم شخص أم وكيل آخر؛ يغيّر العنوان وشكل الصورة الرمزية.',
    status: 'المرحلة التي بلغها التحويل.',
    reason: 'سبب تحويل الوكيل للمهمة.',
    summary: 'الملخص الذي يتلقاه المستلم، كي لا يضطر أحد إلى التكرار.',
    onCancel: 'يلغي التحويل. يظهر زر الإلغاء أثناء الطلب أو الاتصال.',
    actions: 'إجراءات إضافية في نهاية التذييل.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'بطاقة تعرض وكيلًا يحوّل مهمة إلى شخص أو إلى وكيل آخر: من المعنيّ، وإلى أين وصل التحويل، ولماذا حدث، والملخص الذي يتلقاه المستلم. استخدمها عندما يبلغ الوكيل حدود ما يُسمح له أو يستطيع فعله.',
    bestPractices: [
      {guidance: true, description: 'مرّر ملخصًا دائمًا، ليتابع المستلم دون أن يكرر الشخص كلامه.'},
      {guidance: true, description: 'اذكر السبب في reason ("المبالغ المستردة فوق 500 ريال تحتاج إلى شخص")، كي لا يبدو التحويل فشلًا.'},
      {guidance: true, description: 'قدّم طريقة للعودة إلى الوكيل في actions أثناء انتظار الشخص.'},
      {guidance: false, description: 'استخدامها لموافقة يستطيع الوكيل المتابعة بعدها؛ استخدم AgentApproval.'},
      {guidance: false, description: 'إخفاء أن المستلم وكيل آخر؛ عيّن kind="agent".'},
    ],
    anatomy: [
      {name: 'الأطراف', required: true, description: 'الوكيل المحوِّل (اختياري)، وسهم ينعكس في الاتجاه من اليمين إلى اليسار، والمستلم، لكلٍّ صورة رمزية واسم ودور.'},
      {name: 'العنوان', required: true, description: '"جارٍ التحويل إلى …" لشخص، و"جارٍ التمرير إلى …" لوكيل آخر.'},
      {name: 'الحالة', required: true, description: 'مطلوب، أو جارٍ الاتصال (مؤشر دوّار)، أو متصل، أو غير متاح، لكلٍّ علامته.'},
      {name: 'السبب', required: false, description: 'سبب تحويل الوكيل للمهمة.'},
      {name: 'الملخص', required: false, description: 'كتلة هادئة تعرض ما سيراه المستلم.'},
      {name: 'التذييل', required: false, description: 'إجراءات مخصصة وزر الإلغاء.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Card for an agent handing a task to a person or another agent, with status, reason and summary.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    to: 'Receiver {name, role?, avatarSrc?}.',
    from: 'Handing agent {name, role?, avatarSrc?}.',
    kind: 'person | agent.',
    status: 'requested | connecting | connected | declined.',
    reason: 'Why it is handed over.',
    summary: 'What the receiver will see.',
    onCancel: 'Cancel button while requested/connecting.',
    actions: 'Extra footer actions.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
