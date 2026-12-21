'use client';

import {Confidence} from '@solo/core/Agent';

export default function ConfidenceLevelsOnly() {
  return (
    <div className="flex flex-wrap items-center gap-(--spacing-4)">
      <Confidence level="high" />
      <Confidence level="medium" />
      <Confidence level="low" />
      <Confidence level="medium" label="Probably the same customer" />
    </div>
  );
}
