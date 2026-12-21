'use client';

import {AgentPlanStep} from '@solo/core/Agent';

export default function AgentPlanStepShowcase() {
  return (
    <ol className="m-0 flex w-[360px] list-none flex-col p-0">
      <AgentPlanStep index={0} status="done" title="Find 2 seats together" duration="2.1s" />
      <AgentPlanStep index={1} status="running" title="Compare the view from each seat" />
      <AgentPlanStep index={2} status="waiting" title="Pay SAR 640" description="Needs your approval" />
    </ol>
  );
}
