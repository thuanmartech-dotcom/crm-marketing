import type {
  AccessDecisionOutput,
  ApplyBreakGlassGrantInput,
  BindDbTransactionContextInput,
  BindDbTransactionContextOutput,
  BreakGlassGrantRuntimeOutput,
  CancelScheduledOffboardingInput,
  CapacityCostSnapshotOutput,
  CompiledScopeFilterOutput,
  CompileScopeFilterInput,
  EvaluateAccessDecisionInput,
  GetCapacityCostSnapshotsInput,
  InitiateOffboardingOrTransferInput,
  InitiateOffboardingOrTransferOutput,
  ResolveConnectionScopeByWebhookEndpointInput,
  ResolveConnectionScopeByWebhookEndpointOutput,
  RevokeBreakGlassGrantInput,
  SetTenantOperatingModeInput,
  SetTenantOperatingModeOutput,
} from './schemas.js';

/**
 * Public Port Interface for M14 (CONTRACT-M14-ACCESS-DECISION-v1.1).
 * Cross-module consumers depend ONLY on this interface, never on modules/m14/internal/**.
 */
export interface C14PrincipalAccessDecisionPort {
  bindDbTransactionContext(
    input: BindDbTransactionContextInput,
  ): Promise<BindDbTransactionContextOutput>;

  resolveConnectionScopeByWebhookEndpoint(
    input: ResolveConnectionScopeByWebhookEndpointInput,
  ): Promise<ResolveConnectionScopeByWebhookEndpointOutput>;

  evaluateAccessDecision(
    input: EvaluateAccessDecisionInput,
  ): Promise<AccessDecisionOutput>;

  compileScopeFilter(
    input: CompileScopeFilterInput,
  ): Promise<CompiledScopeFilterOutput>;

  applyBreakGlassGrant(
    input: ApplyBreakGlassGrantInput,
  ): Promise<BreakGlassGrantRuntimeOutput>;

  revokeBreakGlassGrant(
    input: RevokeBreakGlassGrantInput,
  ): Promise<BreakGlassGrantRuntimeOutput>;

  setTenantOperatingMode(
    input: SetTenantOperatingModeInput,
  ): Promise<SetTenantOperatingModeOutput>;

  initiateOffboardingOrTransfer(
    input: InitiateOffboardingOrTransferInput,
  ): Promise<InitiateOffboardingOrTransferOutput>;

  cancelScheduledOffboarding(
    input: CancelScheduledOffboardingInput,
  ): Promise<InitiateOffboardingOrTransferOutput>;

  getCapacityCostSnapshots(
    input: GetCapacityCostSnapshotsInput,
  ): Promise<CapacityCostSnapshotOutput>;
}
