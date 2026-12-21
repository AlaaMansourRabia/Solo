/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Eyebrow', required: true, description: '"Approval needed" with an attention mark, the agent name and the risk badge.'},
  {name: 'Title', required: true, description: 'The action in plain words with its key number.'},
  {name: 'Description', required: false, description: 'Why the agent wants to do it, or what happens next.'},
  {name: 'Details', required: false, description: 'Label/value facts needed to decide, on a muted panel.'},
  {name: 'Always allow', required: false, description: 'Checkbox that stops the agent asking again for this action.'},
  {name: 'Countdown', required: false, description: 'Time left before the request lapses.'},
  {name: 'Actions', required: true, description: 'Allow (primary), Deny and an optional Edit.'},
  {name: 'Outcome', required: false, description: 'One line that replaces the card once it is allowed, denied or expired.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'AgentApproval',
  displayName: 'Agent Approval',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'approval', 'permission', 'consent', 'confirm', 'allow', 'deny', 'human in the loop', 'ai', 'authorize', 'risk', 'tool approval'],
  props: [
    {name: 'title', type: 'ReactNode', description: 'The action in plain words, with its key numbers ("Book 2 seats for SAR 640").', required: true},
    {name: 'description', type: 'ReactNode', description: 'Why the agent wants to do it, or what happens next.'},
    {name: 'details', type: 'AgentApprovalDetail[]', description: 'The facts a person needs to decide, as {label, value} pairs.'},
    {name: 'risk', type: "'low' | 'medium' | 'high'", description: 'How hard the action is to undo. Shown as a badge; high also turns the accent edge red.'},
    {name: 'agentName', type: 'ReactNode', description: 'Which agent is asking, when several may ask.'},
    {name: 'onAllow', type: '(options: {always: boolean}) => void', description: 'Called when the person allows the action; always is the "Always allow" choice.'},
    {name: 'onDeny', type: '() => void', description: 'Called when the person denies the action.'},
    {name: 'onEdit', type: '() => void', description: 'Shows an Edit button that lets the person change the action first.'},
    {name: 'canAlwaysAllow', type: 'boolean', description: 'Shows an "Always allow this action" checkbox.', default: 'false'},
    {name: 'expiresAt', type: 'number', description: 'When the request lapses, in epoch milliseconds. Shows a countdown.'},
    {name: 'onExpire', type: '() => void', description: 'Called once when the countdown reaches zero.'},
    {name: 'status', type: "'pending' | 'allowed' | 'denied' | 'expired'", description: 'The outcome. Anything but pending collapses the card to one line.', default: "'pending'"},
    {name: 'allowLabel', type: 'string', description: 'Replaces the "Allow" text, e.g. "Book seats".'},
    {name: 'denyLabel', type: 'string', description: 'Replaces the "Deny" text, e.g. "Not now".'},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'A card where an AI agent asks a person for permission before an action with consequences: what it will do, the facts needed to decide, how risky it is, and Allow / Deny. Once decided it collapses to a one-line record of the outcome.',
    bestPractices: [
      {guidance: true, description: 'Put the action and its key number in the title, and the cost, recipient or account in details.'},
      {guidance: true, description: 'Name the Allow button after the action ("Book seats") when the title alone could be misread.'},
      {guidance: true, description: 'Keep the resolved card in the transcript or timeline as a record of who allowed what.'},
      {guidance: true, description: 'Offer Always allow only for actions that are easy to undo.'},
      {guidance: false, description: 'Ask for every small, reversible step; people learn to click Allow without reading.'},
      {guidance: false, description: 'Use it to confirm a destructive action the person started themselves; use AlertDialog.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'بطاقة يطلب فيها وكيل الذكاء الاصطناعي إذن شخص قبل تنفيذ إجراء.',
  propDescriptions: {
    title: 'الإجراء بكلمات بسيطة مع أرقامه الأساسية ("حجز مقعدين مقابل 640 ريالًا").',
    description: 'سبب رغبة الوكيل في تنفيذه، أو ما سيحدث بعده.',
    details: 'الحقائق التي يحتاجها الشخص ليقرر، كأزواج {label, value}.',
    risk: 'مدى صعوبة التراجع عن الإجراء. يظهر كشارة، ومع high تصبح الحافة الملوّنة حمراء.',
    agentName: 'الوكيل الذي يطلب الإذن، حين قد يطلبه أكثر من وكيل.',
    onAllow: 'يُستدعى عندما يسمح الشخص بالإجراء؛ وتمثّل always خيار "السماح دائمًا".',
    onDeny: 'يُستدعى عندما يرفض الشخص الإجراء.',
    onEdit: 'يُظهر زر تعديل يتيح للشخص تغيير الإجراء أولًا.',
    canAlwaysAllow: 'يُظهر مربع اختيار "السماح دائمًا بهذا الإجراء".',
    expiresAt: 'وقت انتهاء صلاحية الطلب بالمللي ثانية منذ بداية الحقبة. يُظهر عدًّا تنازليًّا.',
    onExpire: 'يُستدعى مرة واحدة عندما يصل العد التنازلي إلى الصفر.',
    status: 'النتيجة. أي قيمة غير pending تطوي البطاقة إلى سطر واحد.',
    allowLabel: 'يستبدل نص "سماح"، مثل "احجز المقاعد".',
    denyLabel: 'يستبدل نص "رفض"، مثل "ليس الآن".',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'بطاقة يطلب فيها وكيل الذكاء الاصطناعي إذن شخص قبل إجراء له عواقب: ما الذي سيفعله، والحقائق اللازمة لاتخاذ القرار، ومدى خطورته، مع سماح / رفض. وبعد القرار تُطوى إلى سطر واحد يسجّل النتيجة.',
    bestPractices: [
      {guidance: true, description: 'ضع الإجراء ورقمه الأساسي في العنوان، والتكلفة أو المستلم أو الحساب في details.'},
      {guidance: true, description: 'سمِّ زر السماح باسم الإجراء ("احجز المقاعد") حين قد يُساء فهم العنوان وحده.'},
      {guidance: true, description: 'أبقِ البطاقة المحسومة في المحادثة أو السجل كتوثيق لمن سمح بماذا.'},
      {guidance: true, description: 'اعرض "السماح دائمًا" فقط للإجراءات التي يسهل التراجع عنها.'},
      {guidance: false, description: 'طلب الإذن لكل خطوة صغيرة قابلة للتراجع؛ فيتعلّم الناس الضغط على سماح دون قراءة.'},
      {guidance: false, description: 'استخدامها لتأكيد إجراء هدّام بدأه الشخص بنفسه؛ استخدم AlertDialog.'},
    ],
    anatomy: [
      {name: 'السطر التمهيدي', required: true, description: '"موافقتك مطلوبة" مع علامة تنبيه، واسم الوكيل، وشارة الخطورة.'},
      {name: 'العنوان', required: true, description: 'الإجراء بكلمات بسيطة مع رقمه الأساسي.'},
      {name: 'الوصف', required: false, description: 'سبب رغبة الوكيل في تنفيذه، أو ما سيحدث بعده.'},
      {name: 'التفاصيل', required: false, description: 'حقائق على شكل تسمية/قيمة لازمة للقرار، على لوحة باهتة.'},
      {name: 'السماح دائمًا', required: false, description: 'مربع اختيار يوقف سؤال الوكيل مجددًا عن هذا الإجراء.'},
      {name: 'العد التنازلي', required: false, description: 'الوقت المتبقي قبل انتهاء صلاحية الطلب.'},
      {name: 'الإجراءات', required: true, description: 'سماح (أساسي)، ورفض، وتعديل اختياري.'},
      {name: 'النتيجة', required: false, description: 'سطر واحد يحل محل البطاقة بعد السماح أو الرفض أو انتهاء المهلة.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Agent permission card: action, facts, risk, Allow/Deny/Edit, always-allow, countdown; collapses to an outcome line.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    title: 'Action + key number.',
    description: 'Why / what next.',
    details: '{label, value}[] facts.',
    risk: 'low | medium | high badge.',
    agentName: 'Asking agent.',
    onAllow: 'Receives {always}.',
    onDeny: 'Deny handler.',
    onEdit: 'Shows Edit button.',
    canAlwaysAllow: 'Always-allow checkbox.',
    expiresAt: 'Epoch ms; countdown.',
    onExpire: 'Countdown reached zero.',
    status: 'pending | allowed | denied | expired.',
    allowLabel: 'Allow text override.',
    denyLabel: 'Deny text override.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
