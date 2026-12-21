'use client';

import {AgentRunTimeline} from '@solo/core/Agent';

export default function AgentRunTimelineShowcase() {
  return (
    <div className="w-full max-w-[460px]">
      <AgentRunTimeline
        label="Fleet report run"
        events={[
          {key: '1', kind: 'message', title: 'Asked for this week’s fleet report', actor: 'Layla', time: '08:00'},
          {key: '2', kind: 'tool', title: 'Pulled 42 inspection records', time: '08:01'},
          {key: '3', kind: 'step', title: 'Flagged 3 buses with failed brake checks', time: '08:02'},
          {key: '4', kind: 'checkpoint', title: 'Checkpoint before emailing', time: '08:03'},
          {key: '5', kind: 'approval', title: 'Waiting for approval to email 12 contractors', status: 'waiting', time: '08:03'},
          {key: '6', kind: 'handoff', title: 'Bus 17 passed to the maintenance agent', status: 'running', description: 'Booking a brake inspection'},
          {key: '7', kind: 'error', title: 'Couldn’t reach driver of bus 23', description: 'Phone switched off; will retry at 09:00', time: '08:04'},
        ]}
      />
    </div>
  );
}
