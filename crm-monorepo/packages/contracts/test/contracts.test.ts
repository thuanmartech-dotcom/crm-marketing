import { describe, expect, it } from 'vitest';
import {
  AccessDecisionOutputSchema,
  ApplyBreakGlassGrantInputSchema,
  BindDbTransactionContextInputSchema,
  CancelStaleDomainOutboundIntentsInputSchema,
  CompileScopeFilterInputSchema,
  DetokenizePlaceholderVaultInputSchema,
  DownloadGatewayStep3InputSchema,
  EnqueueOutboundIntentInputSchema,
  EvaluateAccessDecisionInputSchema,
  EvaluateApprovalMatrixInputSchema,
  EvaluateOutboundComplianceInputSchema,
  EvaluateVendorAndAiTransferInputSchema,
  ExecuteDryRunAndCommitBulkCommandInputSchema,
  ExecuteDryRunAndCommitBulkCommandOutputSchema,
  InboundIngestAckSchema,
  IngestWebhookEventInputSchema,
  OutboundComplianceDecisionSchema,
  PostRestoreComplianceGateResultSchema,
  PublishInternalOutboxEventInputSchema,
  PublishInternalOutboxEventOutputSchema,
  QueryOrInvalidatePermissionCacheOutputSchema,
  SetTenantOperatingModeInputSchema,
} from '../src/index.js';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';
const UUID_3 = '33333333-3333-4333-8333-333333333333';
const UUID_4 = '44444444-4444-4444-8444-444444444444';
const UUID_5 = '55555555-5555-4555-8555-555555555555';
const UUID_6 = '66666666-6666-4666-8666-666666666666';
const UUID_7 = '77777777-7777-4777-8777-777777777777';
const HASH_64 = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
const TOKEN_64 = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';

describe('@crm/contracts SL00 Public Contracts (C14, C19, C20, C23, C24)', () => {
  describe('C14 Principal Access Decision', () => {
    it('accepts canonical BindDbTransactionContext, AccessDecisionOutput and CompileScopeFilterInput', () => {
      expect(
        BindDbTransactionContextInputSchema.parse({
          tenant_id: UUID_2,
          workspace_id: UUID_3,
          workspace_type: 'AGENCY',
          principal_id: UUID_1,
          permission_version: 42,
          acting_mode: 'DIRECT',
          correlation_id: UUID_4,
        }).acting_mode,
      ).toBe('DIRECT');

      expect(
        AccessDecisionOutputSchema.parse({
          decision: 'ALLOW',
          http_status_recommendation: 200,
          internal_reason_code: 'ALLOW_DIRECT_ROLE',
          effective_permission_version: 42,
          acting_mode: 'DIRECT',
          field_policy: {
            allowed_fields: ['id', 'name', 'stage'],
            masked_fields: ['phone_masked'],
            forbidden_fields: ['salary_base'],
          },
          audit_context: {
            delegated_from_id: null,
            break_glass_grant_id: null,
            matched_policy_source: 'Role_Bindings:SALES_REP',
          },
        }).decision,
      ).toBe('ALLOW');

      expect(
        CompileScopeFilterInputSchema.parse({
          principal_id: UUID_1,
          principal_type: 'USER',
          tenant_id: UUID_2,
          workspace_id: UUID_3,
          workspace_type: 'AGENCY',
          execution_mode: 'INTERACTIVE_READ',
          expected_permission_version: 42,
          branch_id: null,
          legal_entity_id: null,
          resource_type: 'TASK',
          action: 'READ',
          requested_relation_or_action: 'READ_TASK_LIST',
          delivery_channel: null,
          include_legal_hold_records: true,
          correlation_id: UUID_4,
        }).resource_type,
      ).toBe('TASK');
    });

    it('rejects GUARDED_EXECUTION without expected_permission_version and TEAM self-approval', () => {
      const missingVer = EvaluateAccessDecisionInputSchema.safeParse({
        principal_id: UUID_1,
        principal_type: 'USER',
        tenant_id: UUID_2,
        workspace_id: UUID_3,
        workspace_type: 'AGENCY',
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: null,
        resource_type: 'TASK',
        resource_id: UUID_5,
        action: 'UPDATE',
        requested_fields: ['status'],
        context_flags: {
          target_workspace_id: UUID_3,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: UUID_1,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: 'TEAM',
          target_active_legal_hold_ids: [],
          target_legal_hold_status: 'NONE',
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: null,
          delivery_channel: null,
          is_download_range_request: false,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: UUID_4,
      });
      expect(missingVer.success).toBe(false);

      const selfApprovedTeam = ApplyBreakGlassGrantInputSchema.safeParse({
        tenant_id: UUID_2,
        workspace_id: UUID_3,
        approval_request_id: UUID_4,
        break_glass_request_id: UUID_5,
        user_id: UUID_1,
        principal_type: 'USER',
        branch_id: null,
        incident_ticket_id: 'INC-001',
        scope_resource_types: ['AUDIT_LOG'],
        specific_resource_ids: null,
        allowed_actions: ['READ'],
        hr_payroll_explicitly_approved: false,
        operating_mode: 'TEAM',
        self_approved_in_pilot_mode: false,
        approved_by: UUID_1,
        ttl_expires_at: '2026-12-16T12:00:00Z',
        reason: 'Emergency check',
        idempotency_key: 'bg-001',
        correlation_id: UUID_6,
      });
      expect(selfApprovedTeam.success).toBe(false);

      const weakDowngrade = SetTenantOperatingModeInputSchema.safeParse({
        tenant_id: UUID_2,
        approval_request_id: UUID_4,
        target_operating_mode: 'SOLO_PILOT',
        maker_id: UUID_1,
        approver_ids: [UUID_1, UUID_3],
        delegated_from_ids: [null, null],
        reason: 'Invalid 1-approver downgrade',
        expected_version: 2,
        idempotency_key: 'mode-001',
        correlation_id: UUID_6,
      });
      expect(weakDowngrade.success).toBe(false);
    });
  });

  describe('C19 Durable Ingest & Outbox', () => {
    it('validates canonical IngestWebhookEvent, CancelStaleDomainOutboundIntents and blocks risky auto-retry', () => {
      expect(
        IngestWebhookEventInputSchema.parse({
          provider: 'ZALO_OA',
          provider_namespace: 'oa_99887766',
          webhook_endpoint_token: TOKEN_64,
          signature_headers: { 'x-event-source': 'adapter_verifier_pending_poc' },
          raw_body_ref: 'vault://inbound-raw/2026/11/16/evt-1001.enc',
          event_key: 'zalo:msg:evt_1001',
          event_type: 'INBOUND_MESSAGE',
          occurred_at: '2026-11-16T09:30:00Z',
          received_at: '2026-11-16T09:30:01Z',
          source_mode: 'LIVE',
          correlation_id: UUID_5,
        }).provider,
      ).toBe('ZALO_OA');

      expect(
        InboundIngestAckSchema.parse({
          accepted: true,
          http_status: 200,
          ingest_status: 'PERSISTED_DURABLE',
          inbound_event_id: UUID_6,
          quarantined_event_id: null,
          connection_id: UUID_7,
          correlation_id: UUID_5,
        }).ingest_status,
      ).toBe('PERSISTED_DURABLE');

      const badRetry = EnqueueOutboundIntentInputSchema.safeParse({
        tenant_id: UUID_1,
        workspace_id: UUID_2,
        connection_id: UUID_3,
        actor_id: UUID_4,
        actor_type: 'USER',
        owner_user_id: UUID_4,
        expected_permission_version: 5,
        idempotency_key: UUID_5,
        message_id: null,
        source_domain_ref: 'm22_payout',
        channel: 'WEBHOOK',
        purpose_code: 'PAYROLL_DISBURSEMENT',
        message_category: 'SYSTEM_SYNC',
        vendor_code: 'PAYROLL_BANK',
        processing_record_id: UUID_6,
        source_resource_type: 'PAYROLL',
        source_resource_id: UUID_7,
        data_classes: ['BANK_ACCOUNT_OR_PAYMENT'],
        payload_provenance: 'INTERNAL_SYSTEM',
        contact_id: null,
        sender_profile_id: null,
        endpoint_lookup_hash: HASH_64,
        hmac_key_version: 'v1',
        endpoint_hashes_by_version: [{ hmac_key_version: 'v1', hash: HASH_64 }],
        endpoint_masked_redacted: 'bank://***',
        risk_class: 'PAYROLL_DISBURSEMENT',
        allow_auto_retry: true,
        queue_lane: 'STANDARD_INTERACTIVE',
        scheduled_at: null,
        expires_at: '2026-12-17T00:00:00Z',
        external_task_id: null,
        external_version: null,
        echo_operation_key: null,
        domain_send_guard: { salary_payment_batch_id: UUID_7 },
        payload_ref: 'vault://payload/1',
        correlation_id: UUID_6,
      });
      expect(badRetry.success).toBe(false);

      expect(
        CancelStaleDomainOutboundIntentsInputSchema.parse({
          tenant_id: UUID_1,
          workspace_id: UUID_2,
          caller_module: 'M03',
          conversation_id: UUID_3,
          invalidation_reason: 'ASSIGNMENT_CHANGED',
          current_assignment_version: 4,
          current_episode_no: 1,
          unlinked_subject_ids: [],
          actor_id: UUID_4,
          correlation_id: UUID_6,
        }).caller_module,
      ).toBe('M03');
    });
  });

  describe('C20 Suppression & Privacy Gate', () => {
    it('validates canonical EvaluateOutboundCompliance, DetokenizePlaceholderVault and DR gate invariant', () => {
      expect(
        EvaluateOutboundComplianceInputSchema.parse({
          tenant_id: UUID_2,
          workspace_id: UUID_3,
          actor_id: UUID_1,
          actor_type: 'SERVICE_PRINCIPAL',
          check_stage: 'DISPATCH_AUTHORITATIVE',
          channel: 'EMAIL',
          purpose_code: 'MARKETING_NEWSLETTER',
          message_category: 'MARKETING_PROMO',
          contact_id: UUID_4,
          endpoint_lookup_hash: HASH_64,
          hmac_key_version: 'kv-2026-11-active',
          endpoint_hashes_by_version: [
            { hmac_key_version: 'kv-2026-11-active', hash: HASH_64 },
          ],
          sender_profile_id: UUID_5,
          connection_id: UUID_7,
          correlation_id: UUID_6,
        }).check_stage,
      ).toBe('DISPATCH_AUTHORITATIVE');

      expect(
        OutboundComplianceDecisionSchema.parse({
          decision: 'BLOCK',
          block_reason_code: 'OUTBOUND_SUPPRESSED_CONSENT_REVOKED',
          suppression_id: UUID_4,
          matched_hmac_key_version: 'kv-2026-11-active',
          consent_state_version: 3,
          evaluated_at: '2026-11-16T10:00:00Z',
          audit_ref: UUID_5,
        }).decision,
      ).toBe('BLOCK');

      expect(
        DetokenizePlaceholderVaultInputSchema.parse({
          tenant_id: UUID_1,
          workspace_id: UUID_2,
          caller_id: UUID_3,
          caller_permission_version: 14,
          session_correlation_id: UUID_4,
          placeholder_tokens: ['[PII_PHONE_1]'],
          correlation_id: UUID_5,
        }).placeholder_tokens,
      ).toEqual(['[PII_PHONE_1]']);

      const badDlp = EvaluateVendorAndAiTransferInputSchema.safeParse({
        tenant_id: UUID_1,
        workspace_id: UUID_2,
        actor_id: UUID_3,
        actor_type: 'USER',
        feature_code: 'LEARNING_SANITIZATION_DLP',
        source_provider: null,
        vendor_code: 'INTERNAL_AGENCY_KNOWLEDGE_BASE',
        processing_record_id: UUID_4,
        source_resource_type: 'LEARNING_ITEM',
        source_resource_id: UUID_5,
        data_classes: ['INTERNAL_NOTES'],
        payload_text_or_ref: 'Sanitized case notes',
        payload_provenance: 'INTERNAL_SYSTEM',
        allow_placeholder_pseudonymization: true,
        correlation_id: UUID_6,
      });
      expect(badDlp.success).toBe(false);

      const badDrPass = PostRestoreComplianceGateResultSchema.safeParse({
        restore_run_id: UUID_1,
        gate_status: 'PASSED',
        reapplied_erasure_count: 1,
        reapplied_suppression_count: 0,
        reapplied_consent_revokes_count: 0,
        reapplied_legal_holds_count: 0,
        reapplied_vendor_freezes_count: 0,
        cancelled_outbound_intents_count: 0,
        cancelled_internal_outbox_count: 0,
        cancelled_internal_notifications_count: 0,
        pending_reapply_count: 2,
        hmac_keys_verified: true,
        blocked_reason: null,
        verified_at: '2026-12-16T01:00:00Z',
      });
      expect(badDrPass.success).toBe(false);
    });
  });

  describe('C23 Platform Governance & Outbox', () => {
    it('validates canonical PublishInternalOutboxEvent and rejects non-finite monetary_delta & missing export_request_id', () => {
      expect(
        PublishInternalOutboxEventInputSchema.parse({
          tenant_id: UUID_2,
          workspace_id: UUID_3,
          lane: 'STANDARD_INTERACTIVE',
          aggregate_type: 'TASK',
          aggregate_id: UUID_4,
          aggregate_version: 2,
          event_type: 'M16.TaskCompleted',
          envelope_schema_version: '1.0',
          contract_version: '1.0',
          payload_json: { task_id: UUID_4, status: 'DONE' },
          idempotency_key: 'm16-task-done-v2-dddddddd',
          correlation_id: UUID_5,
          causation_id: null,
          available_at: '2026-11-16T10:05:00Z',
        }).event_type,
      ).toBe('M16.TaskCompleted');

      expect(
        PublishInternalOutboxEventOutputSchema.parse({
          outbox_event_id: UUID_6,
          lane: 'STANDARD_INTERACTIVE',
          status: 'PENDING',
          idempotent_replay: false,
          envelope_schema_version: '1.0',
          contract_version: '1.0',
          correlation_id: UUID_5,
          enqueued_at: '2026-11-16T10:05:00Z',
        }).status,
      ).toBe('PENDING');

      const badMonetary = EvaluateApprovalMatrixInputSchema.safeParse({
        tenant_id: UUID_1,
        workspace_id: UUID_2,
        domain_module: 'M09',
        action_type: 'PAYMENT_REFUND_APPROVAL',
        legal_entity_id: UUID_3,
        branch_id: null,
        currency: 'VND',
        monetary_delta: 'NaN',
        schedule_delta_days: null,
        requester_id: UUID_4,
        target_resource_type: 'PAYMENT',
        target_resource_id: UUID_5,
        correlation_id: UUID_6,
      });
      expect(badMonetary.success).toBe(false);

      const missingExportId = DownloadGatewayStep3InputSchema.safeParse({
        tenant_id: UUID_1,
        workspace_id: UUID_2,
        target_workspace_id: null,
        actor_id: UUID_3,
        actor_type: 'USER',
        expected_permission_version: 1,
        asset_id: UUID_4,
        asset_version_id: UUID_5,
        asset_domain: 'EXPORT_BUNDLE',
        owner_resource_type: 'EXPORT_REQUEST',
        owner_resource_id: UUID_6,
        export_request_id: null,
        http_method: 'GET',
        range_header: null,
        step1_m14_decision: 'ALLOW',
        step2_m20_decision: 'ALLOW',
        requires_watermark: true,
        correlation_id: UUID_7,
      });
      expect(missingExportId.success).toBe(false);
    });
  });

  describe('C24 Productivity, Cache & Queue', () => {
    it('validates canonical BulkCommand and enforces INV-25 forbidden domains + DR rollback 401 fail-closed', () => {
      expect(
        ExecuteDryRunAndCommitBulkCommandInputSchema.parse({
          tenant_id: UUID_2,
          workspace_id: UUID_3,
          actor_id: UUID_1,
          expected_permission_version: 42,
          mode: 'COMMIT',
          dry_run_batch_id: UUID_4,
          domain_module: 'M16',
          command_type: 'ASSIGN_OWNER',
          items: [
            {
              resource_type: 'TASK',
              resource_id: UUID_5,
              expected_row_version: 3,
            },
          ],
          command_params: {
            target_owner_id: UUID_6,
            tag_codes: [],
            new_due_at: null,
            target_status: null,
            reason_code: null,
            reason: 'Phan cong lai dau viec tuan 46',
          },
          idempotency_key: UUID_7,
          correlation_id: UUID_6,
        }).mode,
      ).toBe('COMMIT');

      expect(
        ExecuteDryRunAndCommitBulkCommandOutputSchema.parse({
          batch_id: UUID_4,
          mode: 'COMMIT',
          status: 'COMPLETED',
          total_items: 1,
          eligible_or_succeeded_count: 1,
          blocked_or_conflict_count: 0,
          item_results: [
            {
              resource_id: UUID_5,
              item_status: 'SUCCEEDED',
              error_code: null,
            },
          ],
          audit_log_id: UUID_7,
          idempotent_replay: false,
          processed_at: '2026-11-16T10:10:00Z',
          correlation_id: UUID_6,
          schema_version: '1.0',
        }).status,
      ).toBe('COMPLETED');

      const forbiddenDealClose = ExecuteDryRunAndCommitBulkCommandInputSchema.safeParse({
        tenant_id: UUID_2,
        workspace_id: UUID_3,
        actor_id: UUID_1,
        expected_permission_version: 42,
        mode: 'DRY_RUN',
        dry_run_batch_id: null,
        domain_module: 'M02',
        command_type: 'CLOSE_NON_FINANCIAL',
        items: [
          {
            resource_type: 'DEAL',
            resource_id: UUID_5,
            expected_row_version: 1,
          },
        ],
        command_params: {
          target_owner_id: null,
          tag_codes: [],
          new_due_at: null,
          target_status: null,
          reason_code: 'NO_RESPONSE',
          reason: 'Should be blocked by INV-25',
        },
        idempotency_key: UUID_7,
        correlation_id: UUID_6,
      });
      expect(forbiddenDealClose.success).toBe(false);

      const forbiddenM22 = ExecuteDryRunAndCommitBulkCommandInputSchema.safeParse({
        tenant_id: UUID_2,
        workspace_id: UUID_3,
        actor_id: UUID_1,
        expected_permission_version: 42,
        mode: 'DRY_RUN',
        dry_run_batch_id: null,
        domain_module: 'M22',
        command_type: 'ASSIGN_OWNER',
        items: [
          {
            resource_type: 'TASK',
            resource_id: UUID_5,
            expected_row_version: 1,
          },
        ],
        command_params: {
          target_owner_id: UUID_6,
          tag_codes: [],
          new_due_at: null,
          target_status: null,
          reason_code: null,
          reason: 'Forbidden M22 bulk',
        },
        idempotency_key: UUID_7,
        correlation_id: UUID_6,
      });
      expect(forbiddenM22.success).toBe(false);

      const badRollbackReload = QueryOrInvalidatePermissionCacheOutputSchema.safeParse({
        cache_status: 'BLOCK_DR_ROLLBACK_401',
        principal_type: 'USER',
        principal_id: UUID_1,
        effective_cache_version: 10,
        effective_acl_epoch: 2,
        requires_primary_db_reload: true,
        requires_session_revoke_401: true,
        wiped_entries_count: null,
        evaluated_at: '2026-12-16T01:00:00Z',
        correlation_id: UUID_6,
        schema_version: '1.0',
      });
      expect(badRollbackReload.success).toBe(false);
    });
  });
});
