'use client';

import {useState} from 'react';
import {AgentCheckpoint} from '@solo/core/Agent';

export default function AgentCheckpointShowcase() {
  const [restored, setRestored] = useState(false);
  return (
    <div className="flex flex-col gap-(--spacing-3)">
      <p className="m-0 text-(--color-text-primary)">
        I found 3 pairs of seats together in Section 112, all under SAR 400.
      </p>
      <AgentCheckpoint
        description="Before booking seats"
        time="10:42"
        isRestored={restored}
        onRestore={() => setRestored(true)}
      />
      <p className={restored ? 'm-0 text-(--color-text-disabled) line-through' : 'm-0 text-(--color-text-primary)'}>
        Booked seats 14 and 15, Row F. Confirmation sent to your email.
      </p>
    </div>
  );
}
