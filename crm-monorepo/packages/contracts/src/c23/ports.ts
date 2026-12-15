import type {
  ComputeBusinessCalendarShiftInput,
  ComputeBusinessCalendarShiftOutput,
  DownloadGatewayStep3Input,
  DownloadGatewayStep3Output,
  EvaluateApprovalMatrixInput,
  EvaluateApprovalMatrixOutput,
  LookupPolicyVersionInput,
  LookupPolicyVersionOutput,
  PublishInternalOutboxEventInput,
  PublishInternalOutboxEventOutput,
  RecordApprovalDecisionInput,
  RecordApprovalDecisionOutput,
  RegisterAssetVersionInput,
  RegisterAssetVersionOutput,
} from './schemas.js';

/**
 * Public Port Interface for M23 (CONTRACT-M23-PLATFORM-GOVERNANCE-v1.0).
 */
export interface C23PlatformGovernanceOutboxPort {
  publishInternalOutboxEvent(
    input: PublishInternalOutboxEventInput,
  ): Promise<PublishInternalOutboxEventOutput>;

  evaluateApprovalMatrix(
    input: EvaluateApprovalMatrixInput,
  ): Promise<EvaluateApprovalMatrixOutput>;

  recordApprovalDecision(
    input: RecordApprovalDecisionInput,
  ): Promise<RecordApprovalDecisionOutput>;

  computeBusinessCalendarShift(
    input: ComputeBusinessCalendarShiftInput,
  ): Promise<ComputeBusinessCalendarShiftOutput>;

  registerAssetVersion(
    input: RegisterAssetVersionInput,
  ): Promise<RegisterAssetVersionOutput>;

  downloadGatewayStep3(
    input: DownloadGatewayStep3Input,
  ): Promise<DownloadGatewayStep3Output>;

  lookupPolicyVersion(
    input: LookupPolicyVersionInput,
  ): Promise<LookupPolicyVersionOutput>;
}
