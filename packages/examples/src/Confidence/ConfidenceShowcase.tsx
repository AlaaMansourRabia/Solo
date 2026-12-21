'use client';

import {Confidence} from '@solo/core/Agent';

export default function ConfidenceShowcase() {
  return (
    <div className="flex flex-col gap-(--spacing-3)">
      <div className="flex items-center justify-between gap-(--spacing-4)">
        <span className="text-(--color-text-primary)">Fire extinguisher present</span>
        <Confidence level="high" value={0.97} />
      </div>
      <div className="flex items-center justify-between gap-(--spacing-4)">
        <span className="text-(--color-text-primary)">Seat belts in every row</span>
        <Confidence level="medium" value={0.71} />
      </div>
      <div className="flex items-center justify-between gap-(--spacing-4)">
        <span className="text-(--color-text-primary)">Front tyre tread depth</span>
        <Confidence
          level="low"
          value={0.38}
          reason="Only one photo of the tyre, and it is blurry. Take a closer photo to confirm."
        />
      </div>
    </div>
  );
}
