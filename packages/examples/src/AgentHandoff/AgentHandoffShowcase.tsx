'use client';

import {Button} from '@solo/core/Button';
import {AgentHandoff} from '@solo/core/Agent';

export default function AgentHandoffShowcase() {
  return (
    <AgentHandoff
      className="max-w-[480px]"
      from={{name: 'Rafiq', role: 'Support assistant'}}
      to={{name: 'Huda Saleh', role: 'Billing specialist'}}
      status="connecting"
      reason="Refunds above SAR 500 need a person to approve them."
      summary="Customer was charged twice for order 4821 (SAR 1,240). Wants the refund on the same card. Card and order already verified."
      onCancel={() => {}}
      actions={<Button label="Keep chatting" variant="secondary" size="sm" />}
    />
  );
}
