'use client';

import {AgentApproval} from '@solo/core/Agent';

export default function AgentApprovalOutcomes() {
  return (
    <div className="flex flex-col w-full max-w-[440px]">
      <AgentApproval status="allowed" title="Book 2 seats for SAR 640" />
      <AgentApproval status="denied" title="Email the report to 12 contractors" />
      <AgentApproval status="expired" title="Reschedule the 7:30 AM route" />
    </div>
  );
}
