'use client';

import {AgentRunTimeline} from '@solo/core/Agent';
import {CodeBlock} from '@solo/core/CodeBlock';

export default function AgentRunTimelineDetails() {
  return (
    <div className="w-full max-w-[480px]">
      <AgentRunTimeline
        defaultExpandedKeys={['2']}
        events={[
          {key: '1', kind: 'message', title: 'Customer asked to refund order #4821', actor: 'Noura', time: '10:02'},
          {
            key: '2',
            kind: 'tool',
            title: 'Looked up the order',
            time: '10:02',
            detail: <CodeBlock language="json" code={'{\n  "order": "4821",\n  "status": "delivered",\n  "total": 120\n}'} />,
          },
          {
            key: '3',
            kind: 'message',
            title: 'Sent the customer a refund confirmation',
            time: '10:05',
            detail: 'Hi Noura, your refund of SAR 120 is on its way and will reach your card in 3–5 days.',
          },
        ]}
      />
    </div>
  );
}
