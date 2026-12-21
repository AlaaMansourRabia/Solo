/** @type {import('@solo/docs-types').HookDoc} */
export const docs = {
  name: 'useAgentRun',
  displayName: 'useAgentRun',
  keywords: ['agent', 'run', 'state', 'plan', 'approval', 'checkpoint', 'restore', 'undo', 'ai', 'orchestration', 'human in the loop'],
  params: [
    {name: 'options', type: 'UseAgentRunOptions', description: '{initialSteps?, initialEvents?}: the plan and activity to start from (and to return to on reset).', required: false},
  ],
  returns: [
    {name: 'steps', type: 'AgentPlanStepItem[]', description: 'The plan; pass to AgentPlan.'},
    {name: 'events', type: 'AgentRunEvent[]', description: 'The activity; pass to AgentRunTimeline.'},
    {name: 'status', type: 'AgentStatusValue', description: 'Overall status; pass to AgentStatus. Becomes waiting while an approval is pending.'},
    {name: 'setStatus', type: '(status: AgentStatusValue) => void', description: 'Sets the overall status.'},
    {name: 'setSteps', type: '(steps: AgentPlanStepItem[]) => void', description: 'Replaces the plan; also the onStepsChange of an editable AgentPlan.'},
    {name: 'updateStep', type: '(key: string, patch: Partial<AgentPlanStepItem>) => void', description: 'Updates one step, e.g. its status.'},
    {name: 'addEvent', type: '(event: AgentRunEvent) => void', description: 'Appends an event to the activity.'},
    {name: 'updateEvent', type: '(key: string, patch: Partial<AgentRunEvent>) => void', description: 'Updates one event, e.g. from running to done.'},
    {name: 'pendingApproval', type: 'AgentApprovalRequest | null', description: 'The request waiting on a person; spread it into AgentApproval.'},
    {name: 'requestApproval', type: "(request: AgentApprovalRequest) => Promise<'allowed' | 'denied'>", description: 'Asks for permission and settles when a person decides, so an async agent loop can await it.'},
    {name: 'resolveApproval', type: "(decision: 'allowed' | 'denied') => void", description: 'Settles the pending request; wire it to AgentApproval onAllow and onDeny. Allowed sets working, denied sets paused.'},
    {name: 'checkpoints', type: 'AgentRunCheckpoint[]', description: 'Restore points made so far, each {key, label, createdAt}.'},
    {name: 'createCheckpoint', type: '(label: string) => string', description: 'Snapshots the plan and activity and returns the checkpoint key.'},
    {name: 'restoreCheckpoint', type: '(key: string) => void', description: 'Returns the plan and activity to a checkpoint, drops later checkpoints, denies any pending approval and pauses the run.'},
    {name: 'reset', type: '() => void', description: 'Back to the initial plan and activity, idle, with no checkpoints.'},
  ],
  usage: {
    description:
      'A state container for one agent run: the plan, the activity, the overall status, the approval the agent is waiting on and checkpoints to restore. Call its setters from a real agent loop (or a script, for prototypes) and pass its values to AgentPlan, AgentRunTimeline, AgentApproval and AgentStatus.',
    bestPractices: [
      {guidance: true, description: 'Await requestApproval inside the agent loop instead of polling; the promise settles when the person decides.'},
      {guidance: true, description: 'Create a checkpoint before every action with consequences, so people can restore to the moment before it.'},
      {guidance: true, description: 'Mirror each step change in an event, so the timeline explains what the plan shows.'},
      {guidance: false, description: 'Keep a second copy of steps or events in your own state; read them from the hook.'},
    ],
  },
  relatedComponents: ['AgentPlan', 'AgentRunTimeline', 'AgentApproval', 'AgentStatus'],
  importPath: '@solo/core/Agent',
  category: 'state',
};

/** @type {import('@solo/docs-types').HookTranslationDoc} */
export const docsAr = {
  description: 'خطّاف (hook) يحفظ حالة تشغيل واحد لوكيل: الخطة والنشاط والحالة والموافقة المنتظرة ونقاط الاستعادة.',
  paramDescriptions: {
    options: '{initialSteps?, initialEvents?}: الخطة والنشاط للبدء منهما (وللعودة إليهما عند reset).',
  },
  returnDescriptions: {
    steps: 'الخطة؛ مرّرها إلى AgentPlan.',
    events: 'النشاط؛ مرّره إلى AgentRunTimeline.',
    status: 'الحالة العامة؛ مرّرها إلى AgentStatus. تصبح waiting أثناء انتظار موافقة.',
    setStatus: 'يضبط الحالة العامة.',
    setSteps: 'يستبدل الخطة؛ وهو أيضًا onStepsChange لخطة AgentPlan قابلة للتعديل.',
    updateStep: 'يحدّث خطوة واحدة، مثل حالتها.',
    addEvent: 'يضيف حدثًا إلى النشاط.',
    updateEvent: 'يحدّث حدثًا واحدًا، مثل نقله من قيد التنفيذ إلى مكتمل.',
    pendingApproval: 'الطلب المنتظر لقرار شخص؛ مرّره إلى AgentApproval.',
    requestApproval: 'يطلب الإذن ويُحسم عندما يقرر شخص، لتتمكن حلقة الوكيل غير المتزامنة من انتظاره بـ await.',
    resolveApproval: 'يحسم الطلب المنتظر؛ اربطه بـ onAllow وonDeny في AgentApproval. السماح يضبط working والرفض يضبط paused.',
    checkpoints: 'نقاط الاستعادة المنشأة حتى الآن، وكل منها {key, label, createdAt}.',
    createCheckpoint: 'يلتقط نسخة من الخطة والنشاط ويعيد مفتاح نقطة الاستعادة.',
    restoreCheckpoint: 'يعيد الخطة والنشاط إلى نقطة استعادة، ويحذف النقاط اللاحقة، ويرفض أي موافقة منتظرة، ويوقف التشغيل مؤقتًا.',
    reset: 'يعود إلى الخطة والنشاط الأوليين، خاملًا، دون نقاط استعادة.',
  },
  usage: {
    description: 'حاوية حالة لتشغيل وكيل واحد: الخطة، والنشاط، والحالة العامة، والموافقة التي ينتظرها الوكيل، ونقاط الاستعادة. استدعِ دوال الضبط فيه من حلقة وكيل حقيقية (أو من نص مكتوب للنماذج الأولية) ومرّر قيمه إلى AgentPlan وAgentRunTimeline وAgentApproval وAgentStatus.',
    bestPractices: [
      {guidance: true, description: 'انتظر requestApproval بـ await داخل حلقة الوكيل بدل الاستطلاع المتكرر؛ فالوعد يُحسم عندما يقرر الشخص.'},
      {guidance: true, description: 'أنشئ نقطة استعادة قبل كل إجراء له عواقب، ليتمكن الناس من العودة إلى ما قبله.'},
      {guidance: true, description: 'اعكس كل تغيير في خطوة بحدث، ليشرح السجل ما تعرضه الخطة.'},
      {guidance: false, description: 'الاحتفاظ بنسخة ثانية من الخطوات أو الأحداث في حالتك الخاصة؛ اقرأها من الخطّاف.'},
    ],
  },
};
