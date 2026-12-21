'use client';

import {AgentPlan} from '@solo/core/Agent';

export default function AgentPlanShowcase() {
  return (
    <div className="w-full max-w-[420px]">
      <AgentPlan
        title="Book 2 seats for Saturday's concert"
        steps={[
          {key: 'find', title: 'Find 2 seats together under SAR 400 each', status: 'done', duration: '2.1s'},
          {key: 'compare', title: 'Compare the view from the 3 best options', status: 'done', duration: '4.8s'},
          {key: 'hold', title: 'Hold seats B14 and B15 for 10 minutes', status: 'running', description: 'Talking to the box office'},
          {key: 'pay', title: 'Pay with Visa •• 4821'},
          {key: 'send', title: 'Send the tickets to your email'},
        ]}
      />
    </div>
  );
}
