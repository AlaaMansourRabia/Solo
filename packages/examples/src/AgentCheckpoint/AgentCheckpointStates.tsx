'use client';

import {AgentCheckpoint} from '@solo/core/Agent';

export default function AgentCheckpointStates() {
  return (
    <div className="flex flex-col gap-(--spacing-2)">
      <AgentCheckpoint description="Before editing 12 files" time="09:15" onRestore={() => {}} />
      <AgentCheckpoint label="Restored" description="Before sending the reply" time="09:31" isRestored />
      <AgentCheckpoint description="Payment sent, cannot be undone" time="09:40" />
    </div>
  );
}
