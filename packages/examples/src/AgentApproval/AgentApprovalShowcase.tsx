'use client';

import {useState} from 'react';
import {AgentApproval, type AgentApprovalStatus} from '@solo/core/Agent';

export default function AgentApprovalShowcase() {
  const [status, setStatus] = useState<AgentApprovalStatus>('pending');
  return (
    <div className="w-full max-w-[440px]">
      <AgentApproval
        agentName="Booking agent"
        title="Book 2 seats for SAR 640"
        description="Seats B14 and B15 are held for you until the timer runs out."
        details={[
          {label: 'Event', value: 'Harbour Strings · Sat 9 Jan, 8:00 PM'},
          {label: 'Seats', value: 'Row B, 14–15 · centre view'},
          {label: 'Card', value: 'Visa •• 4821'},
        ]}
        risk="medium"
        status={status}
        allowLabel="Book seats"
        onAllow={() => setStatus('allowed')}
        onDeny={() => setStatus('denied')}
      />
    </div>
  );
}
