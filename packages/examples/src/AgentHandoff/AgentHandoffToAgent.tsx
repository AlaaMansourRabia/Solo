'use client';

import {AgentHandoff} from '@solo/core/Agent';

export default function AgentHandoffToAgent() {
  return (
    <div className="flex max-w-[480px] flex-col gap-(--spacing-3)">
      <AgentHandoff
        kind="agent"
        from={{name: 'Trip planner', role: 'Travel agent'}}
        to={{name: 'Visa checker', role: 'Documents agent'}}
        status="connected"
        summary="Two travellers, Saudi passports, Lisbon 3–9 March."
      />
      <AgentHandoff
        to={{name: 'Site supervisor', role: 'Zone B'}}
        status="declined"
        reason="Nobody is on shift in Zone B. The request stays open for the morning team."
      />
    </div>
  );
}
