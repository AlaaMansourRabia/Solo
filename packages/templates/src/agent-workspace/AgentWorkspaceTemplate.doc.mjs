/** @type {import('@solo/docs-types').TemplateDoc} */
export const doc = {
  type: 'page',
  name: 'Agent Workspace',
  displayName: 'Agent Workspace',
  description:
    'A person and an AI agent plan a team offsite together. The agent proposes a plan you can edit, runs it step by step with visible tool calls, recommends a venue with a confidence level, saves a checkpoint, asks before paying the deposit, and hands the budget question to Finance. A side panel shows plan progress and the run activity; restore the checkpoint to decide again.',
  displayNameAr: 'مساحة عمل الوكيل',
  descriptionAr:
    'شخص ووكيل ذكاء اصطناعي يخططان معًا للقاء خارجي للفريق. يقترح الوكيل خطة يمكنك تعديلها، وينفّذها خطوة بخطوة مع استدعاءات أدوات ظاهرة، ويوصي بمكان مع مستوى ثقة، ويحفظ نقطة استعادة، ويستأذن قبل دفع العربون، ويحوّل سؤال الميزانية إلى قسم المالية. تعرض اللوحة الجانبية تقدّم الخطة ونشاط التشغيل؛ استعد نقطة الاستعادة لتقرر من جديد.',
  keywords: [
    'agent',
    'agentic',
    'ai agent',
    'plan',
    'approval',
    'human in the loop',
    'checkpoint',
    'undo',
    'handoff',
    'tool calls',
    'run activity',
    'confidence',
    'copilot workspace',
  ],
  isReady: true,
  category: 'AI Chat - Agent Workspace',
  order: 66,
  filter: 'AI Chat',
  previewAspectRatio: 16 / 10,
  slug: 'agent-workspace',
};
