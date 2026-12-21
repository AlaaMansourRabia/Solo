/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Rule', required: true, description: 'Dashed lines on both sides that mark a moment in the transcript.'},
  {name: 'Chip', required: true, description: 'Flag glyph, label, and the optional description and time.'},
  {name: 'Restore button', required: false, description: 'Rolls the work back to this point, when onRestore is set.'},
  {name: 'Restored note', required: false, description: 'Replaces the button after the person restored this checkpoint.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentCheckpoint',
  displayName: 'Agent Checkpoint',
  group: 'Agent',
  category: 'Agent',
  keywords: ['checkpoint', 'restore', 'undo', 'rollback', 'revert', 'snapshot', 'agent', 'ai', 'history', 'save point', 'version'],
  props: [
    {name: 'label', type: 'ReactNode', description: 'Name of the restore point. Defaults to the translated "Checkpoint".'},
    {name: 'description', type: 'ReactNode', description: 'What the point captures, e.g. "Before booking seats".'},
    {name: 'time', type: 'ReactNode', description: 'When the checkpoint was made, already formatted.'},
    {name: 'onRestore', type: '() => void', description: 'Restores the conversation and the work to this point. Shows a Restore button when set.'},
    {name: 'isRestored', type: 'boolean', description: 'Marks this as the checkpoint the person returned to; replaces the button with a confirmation.', default: 'false'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'A restore point inside a chat transcript or an agent run. Place it before an agent does something with side effects (bookings, edits, messages) so the person can return the conversation and the work to that moment.',
    bestPractices: [
      {guidance: true, description: 'Describe the moment in words ("Before booking seats"), not an ID.'},
      {guidance: true, description: 'Create checkpoints automatically before risky steps, so people never have to remember to.'},
      {guidance: true, description: 'After restoring, keep the later messages visible but clearly marked as undone.'},
      {guidance: false, description: 'Use it as a date separator; use ChatSystemMessage with variant="divider".'},
      {guidance: false, description: 'Offer Restore when the action cannot actually be undone, such as a sent payment.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'نقطة استعادة داخل سجل محادثة أو تشغيل وكيل، مع زر للعودة إليها.',
  propDescriptions: {
    label: 'اسم نقطة الاستعادة. القيمة الافتراضية "نقطة استعادة" مترجمة.',
    description: 'ما تحفظه النقطة، مثل "قبل حجز المقاعد".',
    time: 'وقت إنشاء النقطة، بعد تنسيقه.',
    onRestore: 'يعيد المحادثة والعمل إلى هذه النقطة. يظهر زر الاستعادة عند تعيينه.',
    isRestored: 'يميّز النقطة التي عاد إليها الشخص؛ ويستبدل الزر بتأكيد.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'نقطة استعادة داخل سجل محادثة أو تشغيل وكيل. ضعها قبل أن ينفّذ الوكيل شيئًا له آثار (حجوزات، أو تعديلات، أو رسائل) ليتمكّن الشخص من إعادة المحادثة والعمل إلى تلك اللحظة.',
    bestPractices: [
      {guidance: true, description: 'صِف اللحظة بالكلمات ("قبل حجز المقاعد")، لا بمعرّف.'},
      {guidance: true, description: 'أنشئ نقاط الاستعادة تلقائيًا قبل الخطوات الخطرة، كي لا يضطر الناس إلى تذكّر ذلك.'},
      {guidance: true, description: 'بعد الاستعادة، أبقِ الرسائل اللاحقة ظاهرة مع تمييزها بوضوح على أنها أُلغيت.'},
      {guidance: false, description: 'استخدامها فاصلًا للتاريخ؛ استخدم ChatSystemMessage مع variant="divider".'},
      {guidance: false, description: 'عرض زر الاستعادة حين لا يمكن التراجع عن الإجراء فعلًا، مثل دفعة مرسَلة.'},
    ],
    anatomy: [
      {name: 'الخط', required: true, description: 'خطوط متقطعة على الجانبين تحدد لحظة في السجل.'},
      {name: 'الشريحة', required: true, description: 'رمز العلم والتسمية والوصف والوقت الاختياريان.'},
      {name: 'زر الاستعادة', required: false, description: 'يعيد العمل إلى هذه النقطة عند تعيين onRestore.'},
      {name: 'ملاحظة الاستعادة', required: false, description: 'تحلّ محل الزر بعد أن يستعيد الشخص هذه النقطة.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Restore point in a transcript/run: dashed rule, labelled chip, optional Restore button.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    label: 'Defaults to translated "Checkpoint".',
    description: 'What the point captures.',
    time: 'Formatted time.',
    onRestore: 'Shows the Restore button.',
    isRestored: 'Shows the restored confirmation instead of the button.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
