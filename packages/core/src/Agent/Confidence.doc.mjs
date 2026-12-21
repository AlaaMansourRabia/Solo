/** @type {import('@solo/docs-types').ComponentAnatomyElement[]} */
const anatomy = [
  {name: 'Bars', required: true, description: 'Three bars, three filled for high, two for medium, one for low, so the level never relies on colour alone.'},
  {name: 'Label', required: true, description: 'The level name, or a phrase passed as label.'},
  {name: 'Score', required: false, description: 'The value as a percentage, when value is set.'},
  {name: 'Why button', required: false, description: 'Opens the reason in a popover, when reason is set.'},
];

/** @type {import('@solo/docs-types').ComponentDoc} */
export const docs = {
  name: 'Confidence',
  displayName: 'Confidence',
  group: 'Agent',
  category: 'Agent',
  keywords: ['confidence', 'certainty', 'uncertainty', 'ai', 'score', 'probability', 'trust', 'verify', 'explain', 'why', 'reliability', 'model'],
  props: [
    {name: 'level', type: "'high' | 'medium' | 'low'", description: 'How sure the AI is. Low is styled to catch the eye.', required: true},
    {name: 'value', type: 'number', description: 'The score between 0 and 1, shown as a percentage. Leave it out when the number would suggest false precision.'},
    {name: 'label', type: 'ReactNode', description: 'Visible text. Defaults to the translated level ("Low confidence").'},
    {name: 'reason', type: 'ReactNode', description: 'Why the AI is this sure. When set, a "Why?" button opens it in a popover.'},
    {name: 'variant', type: "'meter' | 'badge'", description: 'meter: bars and text inline. badge: a compact tinted pill.', default: "'meter'"},
    {name: 'className', type: 'string', description: 'Tailwind classes for layout customization, merged through cn() (tailwind-merge).'},
  ],
  usage: {
    anatomy,
    description:
      'Shows how sure an AI is about an answer, a match or an extracted value: high, medium or low, optionally with the score and the reason behind it. Use it next to AI output a person might act on, so they know when to double-check.',
    bestPractices: [
      {guidance: true, description: 'Pair low confidence with a reason and a way to verify or correct the result.'},
      {guidance: true, description: 'Explain the reason in plain words ("Only one blurry photo of the tyre"), not model internals.'},
      {guidance: true, description: 'Use the badge variant in dense lists and cards; use the meter inline in text.'},
      {guidance: false, description: 'Show it on every message; reserve it for results where certainty varies and matters.'},
      {guidance: false, description: 'Show a percentage the model cannot calibrate; the level alone is more honest.'},
      {guidance: false, description: 'Use it for progress; use ProgressBar or AgentPlan.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'يبيّن مدى ثقة الذكاء الاصطناعي في نتيجة ما: عالية أو متوسطة أو منخفضة.',
  propDescriptions: {
    level: 'مدى ثقة الذكاء الاصطناعي. المستوى المنخفض مصمَّم ليلفت الانتباه.',
    value: 'الدرجة بين 0 و1، وتُعرض نسبةً مئوية. اتركها عندما يوحي الرقم بدقة زائفة.',
    label: 'النص الظاهر. القيمة الافتراضية هي اسم المستوى المترجم ("ثقة منخفضة").',
    reason: 'سبب هذه الدرجة من الثقة. عند تعيينه يظهر زر "لماذا؟" يعرضه في نافذة منبثقة.',
    variant: 'meter: أعمدة ونص ضمن السطر. badge: شارة ملوّنة مختصرة.',
    className: 'أصناف Tailwind لتخصيص التخطيط، تُدمج عبر cn() ‏(tailwind-merge).',
  },
  usage: {
    description: 'يبيّن مدى ثقة الذكاء الاصطناعي في إجابة أو تطابق أو قيمة مستخرجة: عالية أو متوسطة أو منخفضة، مع الدرجة والسبب اختياريًا. استخدمه بجانب مخرجات قد يتصرف الشخص بناءً عليها، ليعرف متى عليه التحقق.',
    bestPractices: [
      {guidance: true, description: 'اقرن الثقة المنخفضة بسبب وبطريقة للتحقق من النتيجة أو تصحيحها.'},
      {guidance: true, description: 'اشرح السبب بكلمات بسيطة ("صورة واحدة غير واضحة للإطار")، لا بتفاصيل النموذج الداخلية.'},
      {guidance: true, description: 'استخدم نمط badge في القوائم والبطاقات الكثيفة، ونمط meter ضمن النص.'},
      {guidance: false, description: 'عرضه على كل رسالة؛ احتفظ به للنتائج التي تتفاوت فيها الثقة ويهمّ ذلك.'},
      {guidance: false, description: 'عرض نسبة مئوية لا يستطيع النموذج معايرتها؛ فالمستوى وحده أصدق.'},
      {guidance: false, description: 'استخدامه للتقدّم؛ استخدم ProgressBar أو AgentPlan.'},
    ],
    anatomy: [
      {name: 'الأعمدة', required: true, description: 'ثلاثة أعمدة: ثلاثة ممتلئة للعالية، واثنان للمتوسطة، وواحد للمنخفضة، فلا يعتمد المستوى على اللون وحده.'},
      {name: 'التسمية', required: true, description: 'اسم المستوى أو عبارة تُمرَّر عبر label.'},
      {name: 'الدرجة', required: false, description: 'القيمة نسبةً مئوية عند تعيين value.'},
      {name: 'زر لماذا', required: false, description: 'يعرض السبب في نافذة منبثقة عند تعيين reason.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'AI confidence level (high/medium/low) with optional score and reason popover.',
  usage: {anatomy, description: docs.usage.description, bestPractices: docs.usage.bestPractices},
  propDescriptions: {
    level: 'high | medium | low.',
    value: '0–1 score shown as a percentage.',
    label: 'Visible text; defaults to the translated level.',
    reason: 'Opens via a "Why?" popover button.',
    variant: 'meter | badge.',
    className: 'Tailwind layout classes; merged via cn().',
  },
};
