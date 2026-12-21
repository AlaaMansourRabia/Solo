'use client';

import {useState} from 'react';
import {AgentApproval, AgentPlan, type AgentApprovalStatus} from '@solo/core/Agent';

export default function AgentPlanWaitingStep() {
  const [decision, setDecision] = useState<AgentApprovalStatus>('pending');
  const paid = decision === 'allowed';
  return (
    <div className="w-full max-w-[460px]">
      <AgentPlan
        title="Refund order #4821"
        steps={[
          {key: 'order', title: 'Look up the order and delivery', status: 'done', duration: '0.8s'},
          {key: 'policy', title: 'Check the return policy', status: 'done', duration: '1.1s'},
          {
            key: 'refund',
            title: 'Refund SAR 120 to the original card',
            status: decision === 'pending' ? 'waiting' : paid ? 'done' : 'skipped',
            detail: (
              <AgentApproval
                title="Refund SAR 120 to Visa •• 4821"
                details={[
                  {label: 'Customer', value: 'Noura Al-Harbi'},
                  {label: 'Reason', value: 'Arrived damaged'},
                ]}
                risk="medium"
                status={decision}
                onAllow={() => setDecision('allowed')}
                onDeny={() => setDecision('denied')}
              />
            ),
          },
          {key: 'notify', title: 'Tell the customer', status: paid ? 'running' : 'pending'},
        ]}
      />
    </div>
  );
}
