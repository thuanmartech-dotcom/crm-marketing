import type {
  AssetPrivacyGateDecision,
  DetokenizePlaceholderVaultInput,
  DetokenizePlaceholderVaultOutput,
  EvaluateAssetDownloadPrivacyGateInput,
  EvaluateOutboundComplianceInput,
  EvaluateVendorAndAiTransferInput,
  OutboundComplianceDecision,
  PostRestoreComplianceGateResult,
  VendorTransferDecision,
  VerifyPostRestoreComplianceGateInput,
} from './schemas.js';

/**
 * Public Port Interface for M20 (CONTRACT-M20-PRIVACY-GATE-v1.1).
 */
export interface C20SuppressionPrivacyGatePort {
  evaluateOutboundCompliance(
    input: EvaluateOutboundComplianceInput,
  ): Promise<OutboundComplianceDecision>;

  evaluateVendorAndAiTransfer(
    input: EvaluateVendorAndAiTransferInput,
  ): Promise<VendorTransferDecision>;

  detokenizePlaceholderVault(
    input: DetokenizePlaceholderVaultInput,
  ): Promise<DetokenizePlaceholderVaultOutput>;

  verifyPostRestoreComplianceGate(
    input: VerifyPostRestoreComplianceGateInput,
  ): Promise<PostRestoreComplianceGateResult>;

  evaluateAssetDownloadPrivacyGate(
    input: EvaluateAssetDownloadPrivacyGateInput,
  ): Promise<AssetPrivacyGateDecision>;
}
