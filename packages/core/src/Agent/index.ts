'use client';

/**
 * @file Agent Kit barrel export — components and hooks for AI agents that act:
 * status, plans, approvals, run history, checkpoints, handoffs, confidence and voice.
 *
 * SYNC: When modified, update /packages/core/src/index.ts
 */

export {AgentStatus} from './AgentStatus';
export type {AgentStatusProps, AgentStatusValue, AgentStatusSize} from './AgentStatus';

export {AgentPlan} from './AgentPlan';
export type {AgentPlanProps} from './AgentPlan';
export {AgentPlanStep} from './AgentPlanStep';
export type {AgentPlanStepProps, AgentPlanStepItem, AgentPlanStepStatus} from './AgentPlanStep';
export {AgentApproval} from './AgentApproval';
export type {
  AgentApprovalProps,
  AgentApprovalRisk,
  AgentApprovalStatus,
  AgentApprovalDetail,
} from './AgentApproval';
export {AgentRunTimeline} from './AgentRunTimeline';
export type {
  AgentRunTimelineProps,
  AgentRunEvent,
  AgentRunEventKind,
  AgentRunEventStatus,
} from './AgentRunTimeline';
export {useAgentRun} from './useAgentRun';
export type {
  UseAgentRunOptions,
  UseAgentRunReturn,
  AgentApprovalRequest,
  AgentApprovalDecision,
  AgentRunCheckpoint,
} from './useAgentRun';

export {Confidence} from './Confidence';
export type {ConfidenceProps, ConfidenceLevel, ConfidenceVariant} from './Confidence';

export {AgentCheckpoint} from './AgentCheckpoint';
export type {AgentCheckpointProps} from './AgentCheckpoint';

export {AgentHandoff} from './AgentHandoff';
export type {
  AgentHandoffProps,
  AgentHandoffParty,
  AgentHandoffStatus,
  AgentHandoffKind,
} from './AgentHandoff';

export {VoiceSession} from './VoiceSession';
export {VoiceSessionControl} from './VoiceSessionControl';
export type {VoiceSessionControlProps, VoiceSessionControlTone} from './VoiceSessionControl';
export type {VoiceSessionProps, VoiceSessionState, VoiceSessionSize} from './VoiceSession';

export {LiveCaptions} from './LiveCaptions';
export type {LiveCaptionsProps, LiveCaptionSegment, LiveCaptionsSize} from './LiveCaptions';

export {useVoiceSession, createScriptedVoiceAdapter} from './useVoiceSession';
export type {
  UseVoiceSessionOptions,
  UseVoiceSessionReturn,
  VoiceSessionAdapter,
  VoiceSessionHandlers,
  VoiceScriptTurn,
  ScriptedVoiceAdapterOptions,
} from './useVoiceSession';
