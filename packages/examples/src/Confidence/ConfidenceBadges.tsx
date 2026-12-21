'use client';

import {Confidence} from '@solo/core/Agent';

const MATCHES = [
  {name: 'Invoice total', value: 'SAR 12,480.00', level: 'high', score: 0.96},
  {name: 'Due date', value: '14 Jan 2027', level: 'medium', score: 0.74},
  {name: 'Supplier tax number', value: '3100 4521 77', level: 'low', score: 0.41},
] as const;

export default function ConfidenceBadges() {
  return (
    <div className="flex flex-col divide-y divide-(--color-border) rounded-(--radius-container) border border-(--color-border)">
      {MATCHES.map(m => (
        <div key={m.name} className="flex items-center gap-(--spacing-3) px-(--spacing-3) py-(--spacing-2)">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-(length:--text-supporting-size) text-(--color-text-secondary)">{m.name}</span>
            <span className="font-(number:--font-weight-medium) text-(--color-text-primary)">{m.value}</span>
          </div>
          <Confidence level={m.level} value={m.score} variant="badge" />
        </div>
      ))}
    </div>
  );
}
