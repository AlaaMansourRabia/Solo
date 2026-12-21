/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Header', required: true, description: 'Title, "2 of 5 steps done" and a thin progress bar. A disclosure button when collapsible.'},
  {name: 'Steps', required: true, description: 'An ordered list of AgentPlanStep rows joined by a connector line.'},
  {name: 'Actions', required: false, description: 'Footer slot, such as a "Run plan" button.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentPlan',
  displayName: 'Agent Plan',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'plan', 'steps', 'tasks', 'todo', 'progress', 'ai', 'reasoning', 'checklist', 'workflow', 'editable plan'],
  props: [
    {name: 'steps', type: 'AgentPlanStepItem[]', description: 'The steps, in order. Each item has key, title, titleText, description, status, detail and duration.', required: true},
    {name: 'title', type: 'ReactNode', description: 'Heading of the plan. Defaults to the translated "Plan".'},
    {name: 'isEditable', type: 'boolean', description: 'Lets people reorder and remove steps before the agent runs them; changes go to onStepsChange.', default: 'false'},
    {name: 'onStepsChange', type: '(steps: AgentPlanStepItem[]) => void', description: 'Called with the reordered or shortened list when a person edits the plan.'},
    {name: 'actions', type: 'ReactNode', description: 'Footer content, such as a "Run plan" button.'},
    {name: 'isCollapsible', type: 'boolean', description: 'Makes the header a disclosure button that shows and hides the steps.', default: 'false'},
    {name: 'defaultIsExpanded', type: 'boolean', description: 'Whether a collapsible plan starts expanded.', default: 'true'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'The steps an AI agent intends to take, each marked pending, running, waiting for a person, done, skipped or failed, with overall progress. Show it before a multi-step task so people can review and edit it, and while it runs so they can see where the agent is.',
    bestPractices: [
      {guidance: true, description: 'Show the plan before the run and make it editable, so people can drop or reorder steps before anything happens.'},
      {guidance: true, description: 'Put an AgentApproval in the detail of a waiting step, so the question sits where the work stopped.'},
      {guidance: true, description: 'Keep failed and skipped steps visible; they explain the outcome.'},
      {guidance: false, description: 'Use it for a history of what a background agent already did; use AgentRunTimeline.'},
      {guidance: false, description: 'Use it for a form wizard a person fills in; use Stepper.'},
      {guidance: false, description: 'Show a one-step task as a plan; use AgentStatus.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'الخطوات التي ينوي وكيل الذكاء الاصطناعي تنفيذها مع التقدّم الإجمالي.',
  propDescriptions: {
    steps: 'الخطوات بالترتيب. لكل عنصر key وtitle وtitleText وdescription وstatus وdetail وduration.',
    title: 'عنوان الخطة. القيمة الافتراضية هي "الخطة" مترجمة.',
    isEditable: 'يتيح إعادة ترتيب الخطوات وإزالتها قبل أن ينفّذها الوكيل؛ وتُرسل التغييرات إلى onStepsChange.',
    onStepsChange: 'يُستدعى بالقائمة المعاد ترتيبها أو المختصرة عندما يعدّل شخص الخطة.',
    actions: 'محتوى التذييل، مثل زر "تشغيل الخطة".',
    isCollapsible: 'يجعل الترويسة زر إفصاح يُظهر الخطوات ويخفيها.',
    defaultIsExpanded: 'ما إذا كانت الخطة القابلة للطي تبدأ موسّعة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'الخطوات التي ينوي وكيل الذكاء الاصطناعي تنفيذها، وكل منها موسومة بأنها قيد الانتظار أو قيد التنفيذ أو بانتظار شخص أو مكتملة أو متخطّاة أو فاشلة، مع التقدّم الإجمالي. اعرضها قبل مهمة متعددة الخطوات ليراجعها الناس ويعدّلوها، وأثناء التنفيذ ليروا أين وصل الوكيل.',
    bestPractices: [
      {guidance: true, description: 'اعرض الخطة قبل التشغيل واجعلها قابلة للتعديل، ليحذف الناس الخطوات أو يعيدوا ترتيبها قبل حدوث أي شيء.'},
      {guidance: true, description: 'ضع AgentApproval في تفاصيل الخطوة المنتظرة، ليكون السؤال حيث توقف العمل.'},
      {guidance: true, description: 'أبقِ الخطوات الفاشلة والمتخطّاة ظاهرة؛ فهي تشرح النتيجة.'},
      {guidance: false, description: 'استخدامها لسجل ما فعله وكيل في الخلفية؛ استخدم AgentRunTimeline.'},
      {guidance: false, description: 'استخدامها لمعالج نموذج يملؤه شخص؛ استخدم Stepper.'},
      {guidance: false, description: 'عرض مهمة من خطوة واحدة كخطة؛ استخدم AgentStatus.'},
    ],
    anatomy: [
      {name: 'الترويسة', required: true, description: 'العنوان، و"اكتملت 2 من 5 خطوات"، وشريط تقدّم رفيع. وزر إفصاح عندما تكون قابلة للطي.'},
      {name: 'الخطوات', required: true, description: 'قائمة مرتّبة من صفوف AgentPlanStep يربطها خط موصل.'},
      {name: 'الإجراءات', required: false, description: 'موضع في التذييل، مثل زر "تشغيل الخطة".'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Agent plan: ordered steps with status marks, progress, optional editing and footer actions.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    steps: 'AgentPlanStepItem[] in order.',
    title: 'Heading; defaults to translated "Plan".',
    isEditable: 'Reorder/remove buttons; reports via onStepsChange.',
    onStepsChange: 'Receives the edited list.',
    actions: 'Footer slot.',
    isCollapsible: 'Header toggles the steps.',
    defaultIsExpanded: 'Initial expansion when collapsible.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
