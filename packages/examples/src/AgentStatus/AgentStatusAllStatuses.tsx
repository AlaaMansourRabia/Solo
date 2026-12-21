'use client';

import {AgentStatus} from '@solo/core/Agent';

const STATUSES = ['idle', 'thinking', 'working', 'waiting', 'paused', 'done', 'error'] as const;

export default function AgentStatusAllStatuses() {
  return (
    <div className="grid grid-cols-2 gap-(--spacing-3)">
      {STATUSES.map(status => (
        <div key={status} className="flex items-center gap-(--spacing-3)">
          <AgentStatus status={status} />
          <AgentStatus status={status} size="sm" isLabelHidden />
        </div>
      ))}
    </div>
  );
}
