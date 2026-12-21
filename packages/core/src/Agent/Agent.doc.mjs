/** @type {import('@solo/docs-types').ComponentDoc} */

export const docs = {
  name: 'Agent',
  displayName: 'Agent',
  group: 'Agent',
  category: 'Agent',
  keywords: ['agent', 'ai', 'agentic', 'plan', 'approval', 'permission', 'human in the loop', 'run', 'timeline', 'checkpoint', 'undo', 'handoff', 'escalate', 'confidence', 'uncertainty', 'voice', 'captions', 'speech'],
  // One theming surface for the whole folder (like Chat): every solo-* class
  // an Agent component renders is listed here.
  theming: {
    targets: [
      {className: 'solo-agent-status', visualProps: ['status', 'size']},
      {className: 'solo-agent-plan', visualProps: ['editable']},
      {className: 'solo-agent-plan-step', visualProps: ['status']},
      {className: 'solo-agent-approval', visualProps: ['status', 'risk']},
      {className: 'solo-agent-run-timeline'},
      {className: 'solo-agent-checkpoint', visualProps: ['restored']},
      {className: 'solo-agent-handoff', visualProps: ['kind', 'status']},
      {className: 'solo-confidence', visualProps: ['level', 'variant']},
      {className: 'solo-voice-session', visualProps: ['state', 'size']},
      {className: 'solo-voice-session-control', visualProps: ['tone', 'pressed']},
      {className: 'solo-live-captions', visualProps: ['size']},
    ],
    vars: [
      {name: '--_voice-level', description: 'Live audio level (0–1) set from VoiceSession\'s level prop; scales the orb and its rings without re-rendering.', default: '0', private: true},
    ],
  },
  components: [
    {name: 'AgentStatus'},
    {name: 'AgentPlan'},
    {name: 'AgentPlanStep'},
    {name: 'AgentApproval'},
    {name: 'AgentRunTimeline'},
    {name: 'AgentCheckpoint'},
    {name: 'AgentHandoff'},
    {name: 'Confidence'},
    {name: 'VoiceSession'},
    {name: 'VoiceSessionControl'},
    {name: 'LiveCaptions'},
  ],
  usage: {
    description:
      'Components for AI agents that act on a person\'s behalf, not only chat. They answer the questions people have about an agent: what is it doing (AgentStatus), what will it do (AgentPlan), may it do this (AgentApproval), what did it do (AgentRunTimeline), can I go back (AgentCheckpoint), who takes over (AgentHandoff), how sure is it (Confidence), and how do I talk to it (VoiceSession, VoiceSessionControl, LiveCaptions). useAgentRun and useVoiceSession connect them to a real or scripted agent.',
    bestPractices: [
      {guidance: true, description: 'Ask for approval before anything that spends money, sends messages, deletes data or is hard to undo; show what will happen in the approval itself.'},
      {guidance: true, description: 'Show the plan before a long task starts and let people edit it; show progress against the same plan while it runs.'},
      {guidance: true, description: 'Offer a checkpoint before risky steps so people can go back without starting over.'},
      {guidance: true, description: 'Say how sure the agent is when an answer drives a decision, and explain why when confidence is low.'},
      {guidance: false, description: 'Hide what a background agent did; keep a run timeline people can open later.'},
      {guidance: false, description: 'Ask for approval for every small step; approval fatigue makes people allow everything.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsAr = {
  description: 'مكوّنات لوكلاء الذكاء الاصطناعي الذين يتصرفون نيابةً عن الشخص: الحالة، والخطة، والموافقة، وسجل التشغيل، ونقاط الاستعادة، والتحويل، والثقة، والصوت.',
  usage: {
    description: 'مكوّنات لوكلاء الذكاء الاصطناعي الذين يتصرفون نيابةً عن الشخص، لا للمحادثة فقط. تجيب عن أسئلة الناس حول الوكيل: ماذا يفعل (AgentStatus)، وماذا سيفعل (AgentPlan)، وهل يُسمح له بذلك (AgentApproval)، وماذا فعل (AgentRunTimeline)، وهل يمكنني العودة (AgentCheckpoint)، ومن يتولى المهمة (AgentHandoff)، وما مدى ثقته (Confidence)، وكيف أتحدث إليه (VoiceSession وLiveCaptions). يربطها useAgentRun وuseVoiceSession بوكيل حقيقي أو بسيناريو مكتوب.',
    bestPractices: [
      {guidance: true, description: 'اطلب الموافقة قبل أي إجراء ينفق مالًا أو يرسل رسائل أو يحذف بيانات أو يصعب التراجع عنه، واعرض ما سيحدث داخل طلب الموافقة نفسه.'},
      {guidance: true, description: 'اعرض الخطة قبل بدء مهمة طويلة واسمح بتعديلها، ثم اعرض التقدّم على الخطة نفسها أثناء التنفيذ.'},
      {guidance: true, description: 'وفّر نقطة استعادة قبل الخطوات الخطرة ليتمكن الناس من العودة دون البدء من جديد.'},
      {guidance: true, description: 'وضّح مدى ثقة الوكيل عندما تُبنى قرارات على إجابته، واشرح السبب عندما تكون الثقة منخفضة.'},
      {guidance: false, description: 'إخفاء ما فعله وكيل يعمل في الخلفية؛ احتفظ بسجل تشغيل يمكن فتحه لاحقًا.'},
      {guidance: false, description: 'طلب الموافقة على كل خطوة صغيرة؛ فكثرة الطلبات تجعل الناس يوافقون على كل شيء.'},
    ],
  },
};

/** @type {import('@solo/docs-types').ComponentTranslationDoc} */
export const docsDense = {
  description: 'Agent Kit: status, plan, approval, run timeline, checkpoint, handoff, confidence, voice session, live captions; hooks useAgentRun, useVoiceSession.',
  usage: {description: docs.usage.description, bestPractices: docs.usage.bestPractices},
};
