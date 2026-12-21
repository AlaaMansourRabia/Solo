'use client';

import {useState} from 'react';
import {AgentPlan, type AgentPlanStepItem} from '@solo/core/Agent';
import {Button} from '@solo/core/Button';

const INITIAL: AgentPlanStepItem[] = [
  {key: 'pull', title: 'Pull this week’s inspection records for 42 buses'},
  {key: 'flag', title: 'Flag buses with failed brake or tyre checks'},
  {key: 'drivers', title: 'Match each flagged bus to its driver'},
  {key: 'draft', title: 'Draft the weekly fleet report'},
  {key: 'email', title: 'Email the report to the operations team'},
];

export default function AgentPlanEditable() {
  const [steps, setSteps] = useState(INITIAL);
  const [isRunning, setIsRunning] = useState(false);
  return (
    <div className="w-full max-w-[440px]">
      <AgentPlan
        title="Weekly fleet report"
        steps={isRunning ? steps.map((s, i) => ({...s, status: i === 0 ? 'running' : 'pending'})) : steps}
        isEditable={!isRunning}
        onStepsChange={setSteps}
        actions={
          isRunning ? (
            <Button size="sm" variant="secondary" label="Stop" onClick={() => setIsRunning(false)} />
          ) : (
            <>
              <Button size="sm" variant="ghost" label="Reset" onClick={() => setSteps(INITIAL)} />
              <Button size="sm" variant="primary" label="Run plan" onClick={() => setIsRunning(true)} />
            </>
          )
        }
      />
    </div>
  );
}
