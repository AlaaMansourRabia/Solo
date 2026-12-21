'use client';

import {useState} from 'react';
import {AgentApproval, type AgentApprovalStatus} from '@solo/core/Agent';

export default function AgentApprovalHighRisk() {
  const [status, setStatus] = useState<AgentApprovalStatus>('pending');
  const [expiresAt] = useState(() => Date.now() + 5 * 60 * 1000);
  return (
    <div className="w-full max-w-[480px]">
      <AgentApproval
        agentName="Support agent"
        title="Refund SAR 1,450 and cancel the subscription"
        description="This can’t be undone. The customer loses access today."
        details={[
          {label: 'Customer', value: 'Omar Haddad · Pro plan'},
          {label: 'Refund to', value: 'Mada •• 0193'},
        ]}
        risk="high"
        canAlwaysAllow
        expiresAt={expiresAt}
        onExpire={() => setStatus('expired')}
        status={status}
        onEdit={() => {}}
        onAllow={() => setStatus('allowed')}
        onDeny={() => setStatus('denied')}
      />
    </div>
  );
}
