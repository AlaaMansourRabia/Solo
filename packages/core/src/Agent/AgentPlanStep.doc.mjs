/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Status mark', required: true, description: 'Step number while pending; spinner, warning, check, dashed circle or cross for the other statuses.'},
  {name: 'Connector', required: false, description: 'Line to the next step; turns green once the step is done or skipped.'},
  {name: 'Title', required: true, description: 'What the step does; its status is appended for screen readers.'},
  {name: 'Description', required: false, description: 'One line of extra context.'},
  {name: 'Duration', required: false, description: 'How long the step took, on the end side.'},
  {name: 'Edit buttons', required: false, description: 'Move up, move down and remove, shown when any edit callback is passed.'},
  {name: 'Detail', required: false, description: 'Content under the step, such as an AgentApproval.'},
];

const props = [
  {name: 'index', type: 'number', description: 'Zero-based position in the plan; the pending mark shows index + 1.', required: true},
  {name: 'title', type: 'ReactNode', description: 'What the step does.', required: true},
  {name: 'titleText', type: 'string', description: 'Plain-text title for the edit buttons\' accessible names when title is not a string.'},
  {name: 'description', type: 'ReactNode', description: 'One line of extra context under the title.'},
  {name: 'status', type: "'pending' | 'running' | 'waiting' | 'done' | 'skipped' | 'failed'", description: 'Where the step stands. waiting means it is blocked on a person.', default: "'pending'"},
  {name: 'detail', type: 'ReactNode', description: 'Content shown under the step, such as an AgentApproval while it waits.'},
  {name: 'duration', type: 'ReactNode', description: 'How long the step took, shown on the end side.'},
  {name: 'onMoveUp', type: '() => void', description: 'Moves the step earlier. Passing any edit callback shows the edit buttons; a missing one is shown disabled.'},
  {name: 'onMoveDown', type: '() => void', description: 'Moves the step later.'},
  {name: 'onRemove', type: '() => void', description: 'Removes the step from the plan.'},
  {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentPlanStep',
  displayName: 'Agent Plan Step',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'plan', 'step', 'task', 'todo', 'progress', 'ai'],
  props,
  usage: {
    anatomy,
    description:
      'One step of an AgentPlan. AgentPlan renders it for every item of steps; render it yourself only to compose a custom plan layout inside an ordered list.',
    bestPractices: [
      {guidance: true, description: 'Write titles as actions with their object ("Hold seats B14 and B15"), not tool names.'},
      {guidance: true, description: 'Pass titleText when the title is not plain text, so the edit buttons have clear names.'},
      {guidance: false, description: 'Render it outside an ordered list; it is a list item.'},
      {guidance: false, description: 'Use it for a history of a background run; use AgentRunTimeline.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'خطوة واحدة من خطة AgentPlan.',
  propDescriptions: {
    index: 'موضع الخطوة في الخطة بدءًا من الصفر؛ تعرض علامة الانتظار index + 1.',
    title: 'ما تفعله الخطوة.',
    titleText: 'عنوان نصي عادي لأسماء أزرار التعديل حين لا يكون title نصًّا.',
    description: 'سطر واحد من السياق الإضافي تحت العنوان.',
    status: 'وضع الخطوة. تعني waiting أنها متوقفة بانتظار شخص.',
    detail: 'محتوى يظهر تحت الخطوة، مثل AgentApproval أثناء الانتظار.',
    duration: 'المدة التي استغرقتها الخطوة، وتظهر في جهة النهاية.',
    onMoveUp: 'ينقل الخطوة إلى موضع أبكر. تمرير أي دالة تعديل يُظهر أزرار التعديل، ويظهر الزر المفقود معطّلًا.',
    onMoveDown: 'ينقل الخطوة إلى موضع لاحق.',
    onRemove: 'يزيل الخطوة من الخطة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'خطوة واحدة من خطة AgentPlan. يعرضها AgentPlan لكل عنصر في steps؛ اعرضها بنفسك فقط لتركيب تخطيط خطة مخصص داخل قائمة مرتّبة.',
    bestPractices: [
      {guidance: true, description: 'اكتب العناوين كأفعال مع موضوعها ("احجز المقعدين B14 وB15")، لا كأسماء أدوات.'},
      {guidance: true, description: 'مرّر titleText حين لا يكون العنوان نصًّا عاديًّا، لتحمل أزرار التعديل أسماء واضحة.'},
      {guidance: false, description: 'عرضها خارج قائمة مرتّبة؛ فهي عنصر قائمة.'},
      {guidance: false, description: 'استخدامها لسجل تشغيل في الخلفية؛ استخدم AgentRunTimeline.'},
    ],
    anatomy: [
      {name: 'علامة الحالة', required: true, description: 'رقم الخطوة أثناء الانتظار؛ ومؤشر دوّار أو تحذير أو علامة صح أو دائرة متقطعة أو علامة خطأ للحالات الأخرى.'},
      {name: 'الموصل', required: false, description: 'خط إلى الخطوة التالية؛ يصبح أخضر حين تكتمل الخطوة أو تُتخطّى.'},
      {name: 'العنوان', required: true, description: 'ما تفعله الخطوة؛ وتُضاف حالتها لقارئات الشاشة.'},
      {name: 'الوصف', required: false, description: 'سطر واحد من السياق الإضافي.'},
      {name: 'المدة', required: false, description: 'المدة التي استغرقتها الخطوة، في جهة النهاية.'},
      {name: 'أزرار التعديل', required: false, description: 'نقل لأعلى ونقل لأسفل وإزالة، وتظهر عند تمرير أي دالة تعديل.'},
      {name: 'التفاصيل', required: false, description: 'محتوى تحت الخطوة، مثل AgentApproval.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'One <li> step of an AgentPlan: status mark, title, context, duration, edit buttons, detail.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    index: 'Zero-based position; pending mark shows index + 1.',
    title: 'What the step does.',
    titleText: 'Plain-text title for edit button names.',
    description: 'One line of context.',
    status: 'pending | running | waiting | done | skipped | failed.',
    detail: 'Content under the step (e.g. AgentApproval).',
    duration: 'Time taken, end side.',
    onMoveUp: 'Move earlier; any edit callback shows the edit buttons.',
    onMoveDown: 'Move later.',
    onRemove: 'Remove the step.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
