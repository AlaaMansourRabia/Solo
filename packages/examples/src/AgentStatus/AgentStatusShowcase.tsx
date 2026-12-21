'use client';

import {AgentStatus} from '@solo/core/Agent';

export default function AgentStatusShowcase() {
  return (
    <div className="flex flex-col gap-(--spacing-2)">
      <AgentStatus status="thinking" />
      <AgentStatus status="working" label="Comparing 3 seats" />
      <AgentStatus status="waiting" label="Needs your approval" />
      <AgentStatus status="done" />
    </div>
  );
}
