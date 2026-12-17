import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { C14PrincipalAccessDecisionPort } from '@crm/contracts/c14';
import {
  CancelStaleDomainOutboundIntentsInputSchema,
  DispatchOutboundIntentInputSchema,
  EnqueueOutboundIntentInputSchema,
  ListOpenIntentsForPrincipalInputSchema,
  type C19DurableIngestOutboxPort,
  type CancelStaleDomainOutboundIntentsInput,
  type CancelStaleDomainOutboundIntentsOutput,
  type DispatchOutboundIntentInput,
  type EnqueueOutboundIntentInput,
  type EnqueueOutboundIntentOutput,
  type ExecuteSafeRemoteFetchInput,
  type InboundIngestAck,
  type IngestWebhookEventInput,
  type ListOpenIntentsForPrincipalInput,
  type ListOpenIntentsForPrincipalOutput,
  type OutboundDispatchResult,
  type RemoteFetchResult,
  type ReplayConnectionEventsInput,
  type ReplayConnectionEventsOutput,
} from '@crm/contracts/c19';
import type { C20SuppressionPrivacyGatePort } from '@crm/contracts/c20';
import { evaluateNonProdSendGuard } from '@crm/policy';
import {
  ExternalSideEffectLeaseRunner,
  OUTBOUND_INTENT_LEASE_DESCRIPTOR,
  ScopedDbTransactionRunner,
  WorkerLeaseIdentity,
  type ReapedIntentRecord,
  type ScopedDbContext,
} from '@crm/shared-kernel';
import { sql } from 'kysely';
import {
  conflictError,
  DI_TOKENS,
  nonDisclosureNotFound,
  unprocessableError,
  type MockOutboundTransport,
  type Sl00RuntimeConfig,
} from '../../../common/index.js';

@Injectable()
export class M19OutboxService implements C19DurableIngestOutboxPort, OnModuleInit {
  private readonly workerIdentity = new WorkerLeaseIdentity('sl00-m19-api');
  private readonly leaseRunner: ExternalSideEffectLeaseRunner;
  private c14Port: C14PrincipalAccessDecisionPort | undefined;
  private c20Port: C20SuppressionPrivacyGatePort | undefined;

  constructor(
    @Inject(DI_TOKENS.SCOPED_DB_RUNNER)
    private readonly dbRunner: ScopedDbTransactionRunner,
    @Inject(DI_TOKENS.RUNTIME_CONFIG)
    private readonly runtimeConfig: Sl00RuntimeConfig,
    @Inject(DI_TOKENS.MOCK_OUTBOUND_TRANSPORT)
    private readonly outboundTransport: MockOutboundTransport,
    @Inject(ModuleRef)
    private readonly moduleRef: ModuleRef,
  ) {
    this.leaseRunner = new ExternalSideEffectLeaseRunner(
      this.dbRunner,
      this.workerIdentity,
      OUTBOUND_INTENT_LEASE_DESCRIPTOR,
    );
  }

  public onModuleInit(): void {
    try {
      this.c14Port = this.moduleRef.get<C14PrincipalAccessDecisionPort>(DI_TOKENS.C14_PORT, {
        strict: false,
      });
    } catch {
      this.c14Port = undefined;
    }
    try {
      this.c20Port = this.moduleRef.get<C20SuppressionPrivacyGatePort>(DI_TOKENS.C20_PORT, {
        strict: false,
      });
    } catch {
      this.c20Port = undefined;
    }
  }

  public async ingestWebhookEvent(input: IngestWebhookEventInput): Promise<InboundIngestAck> {
    // M19 live webhook ingest is deferred to SL02 after PoC (SL00 §4.1, RV20)
    throw nonDisclosureNotFound(input.correlation_id, 'CAPABILITY_DISABLED');
  }

  public async executeSafeRemoteFetch(
    input: ExecuteSafeRemoteFetchInput,
  ): Promise<RemoteFetchResult> {
    throw nonDisclosureNotFound(input.correlation_id, 'CAPABILITY_DISABLED');
  }

  public async replayConnectionEvents(
    input: ReplayConnectionEventsInput,
  ): Promise<ReplayConnectionEventsOutput> {
    throw nonDisclosureNotFound(input.correlation_id, 'CAPABILITY_DISABLED');
  }

  /**
   * Registers a Channel Connection in SL00 skeleton mode; maps PG unique constraint
   * `uq_cc_global_anti_hijack` to 409 `CONNECTION_OWNERSHIP_CONFLICT` (SEC-U02, non-disclosure).
   */
  public async registerChannelConnection(params: {
    ctx: ScopedDbContext;
    provider: string;
    providerCategory:
      | 'MESSAGING'
      | 'EMAIL'
      | 'VOIP'
      | 'PMS'
      | 'PARTNER_POS_READ'
      | 'ERP_FINANCE'
      | 'HRM_DEVICE_OR_BANK';
    providerNamespace: string;
    externalAccountId: string;
    webhookEndpointToken: string;
    displayName: string;
    capabilityProfile?: 'STANDARD' | 'READ_ONLY_PARTNER_SYNC';
    apiVersion?: string;
    status?: 'PENDING_AUTHORIZATION' | 'ACTIVE' | 'PAUSED';
    ownerUserId: string;
  }) {
    if (!params.ctx.workspaceId) {
      throw unprocessableError('WORKSPACE_REQUIRED', 'workspace_id is required for Channel_Connections', {
        correlationId: params.ctx.correlationId,
      });
    }
    const workspaceId = params.ctx.workspaceId;

    try {
      return await this.dbRunner.run(params.ctx, async ({ db }) => {
        return db
          .insertInto('channel_connections')
          .values({
            tenant_id: params.ctx.tenantId,
            workspace_id: workspaceId,
            provider: params.provider,
            provider_category: params.providerCategory,
            provider_namespace: params.providerNamespace,
            external_account_id: params.externalAccountId,
            webhook_endpoint_token: params.webhookEndpointToken,
            display_name: params.displayName,
            capability_profile: params.capabilityProfile ?? 'STANDARD',
            api_version: params.apiVersion ?? 'v1',
            status: params.status ?? 'ACTIVE',
            owner_user_id: params.ownerUserId,
            created_by: params.ctx.principalId,
            updated_by: params.ctx.principalId,
          })
          .returningAll()
          .executeTakeFirstOrThrow();
      });
    } catch (err) {
      const pgErr = err as { code?: string; constraint?: string };
      if (pgErr?.code === '23505' && pgErr.constraint === 'uq_cc_global_anti_hijack') {
        throw conflictError(
          'CONNECTION_OWNERSHIP_CONFLICT',
          'Channel connection endpoint is already bound to another active connection',
          params.ctx.correlationId,
        );
      }
      throw err;
    }
  }

  /**
   * C19-P02: Enqueues an external outbound intent after Non-Prod Send Guard & C20 Enqueue Preview.
   */
  public async enqueueOutboundIntent(
    input: EnqueueOutboundIntentInput,
  ): Promise<EnqueueOutboundIntentOutput> {
    const parsed = EnqueueOutboundIntentInputSchema.parse(input);

    // Master 7.5 Non-Prod Send Guard
    const sendGuard = evaluateNonProdSendGuard({
      runtimeEnv: this.runtimeConfig.runtimeEnv,
      policyEnabled: this.runtimeConfig.nonProdSendGuardEnabled,
      blockLiveProviders: this.runtimeConfig.blockLiveProviders,
      isMockTransport: this.outboundTransport.isMockTransport,
      providerName: parsed.vendor_code ?? parsed.channel,
    });
    if (!sendGuard.allowed) {
      throw unprocessableError(
        sendGuard.errorCode ?? 'NON_PROD_SEND_GUARD_BLOCKED',
        sendGuard.message,
        { correlationId: parsed.correlation_id },
      );
    }

    // C20 Enqueue Preview compliance check
    if (this.c20Port) {
      const comp = await this.c20Port.evaluateOutboundCompliance({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        actor_id: parsed.actor_id,
        actor_type: parsed.actor_type,
        check_stage: 'ENQUEUE_PREVIEW',
        channel: parsed.channel,
        purpose_code: parsed.purpose_code,
        message_category: parsed.message_category,
        contact_id: parsed.contact_id,
        endpoint_lookup_hash: parsed.endpoint_lookup_hash,
        hmac_key_version: parsed.hmac_key_version,
        endpoint_hashes_by_version: parsed.endpoint_hashes_by_version,
        sender_profile_id: parsed.sender_profile_id,
        connection_id: parsed.connection_id,
        correlation_id: parsed.correlation_id,
      });

      if (comp.decision === 'BLOCK') {
        throw unprocessableError(
          comp.block_reason_code ?? 'OUTBOUND_COMPLIANCE_BLOCKED',
          `Outbound intent blocked by M20 compliance gate (${comp.block_reason_code})`,
          { correlationId: parsed.correlation_id },
        );
      }
    }

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: parsed.expected_permission_version,
      actingMode: 'DIRECT',
      correlationId: parsed.correlation_id,
    };

    return this.dbRunner.run(ctx, async ({ db }) => {
      const existing = await db
        .selectFrom('outbound_intents')
        .select(['id', 'payload_ref', 'endpoint_lookup_hash', 'created_at'])
        .where('tenant_id', '=', parsed.tenant_id)
        .where('workspace_id', '=', parsed.workspace_id)
        .where('idempotency_key', '=', parsed.idempotency_key)
        .executeTakeFirst();

      if (existing) {
        if (
          existing.payload_ref !== parsed.payload_ref ||
          existing.endpoint_lookup_hash !== parsed.endpoint_lookup_hash
        ) {
          throw conflictError(
            'IDEMPOTENCY_PAYLOAD_CONFLICT',
            'Idempotency-Key reused with different outbound payload',
            parsed.correlation_id,
          );
        }
        return {
          outbound_intent_id: existing.id,
          status: 'QUEUED' as const,
          enqueue_compliance_decision: 'ALLOW' as const,
          idempotent_replay: true,
          queued_at: new Date(existing.created_at).toISOString(),
        };
      }

      const inserted = await db
        .insertInto('outbound_intents')
        .values({
          tenant_id: parsed.tenant_id,
          workspace_id: parsed.workspace_id,
          connection_id: parsed.connection_id,
          idempotency_key: parsed.idempotency_key,
          actor_id: parsed.actor_id,
          actor_type: parsed.actor_type,
          owner_user_id: parsed.owner_user_id,
          expected_permission_version: String(parsed.expected_permission_version),
          message_id: parsed.message_id,
          source_domain_ref: parsed.source_domain_ref,
          contact_id: parsed.contact_id,
          sender_profile_id: parsed.sender_profile_id,
          channel: parsed.channel,
          purpose_code: parsed.purpose_code,
          message_category: parsed.message_category,
          vendor_code: parsed.vendor_code,
          processing_record_id: parsed.processing_record_id,
          source_resource_type: parsed.source_resource_type,
          source_resource_id: parsed.source_resource_id,
          data_classes: JSON.stringify(parsed.data_classes),
          payload_provenance: parsed.payload_provenance,
          endpoint_lookup_hash: parsed.endpoint_lookup_hash,
          hmac_key_version: parsed.hmac_key_version,
          endpoint_masked_redacted: parsed.endpoint_masked_redacted,
          risk_class: parsed.risk_class,
          allow_auto_retry: parsed.allow_auto_retry,
          queue_lane: parsed.queue_lane,
          payload_ref: parsed.payload_ref,
          domain_send_guard: parsed.domain_send_guard
            ? JSON.stringify(parsed.domain_send_guard)
            : null,
          status: 'QUEUED',
          scheduled_at: parsed.scheduled_at ? new Date(parsed.scheduled_at) : null,
          expires_at: new Date(parsed.expires_at),
          external_task_id: parsed.external_task_id,
          external_version: parsed.external_version,
          echo_operation_key: parsed.echo_operation_key,
          created_by: parsed.actor_id,
          updated_by: parsed.actor_id,
        })
        .returning(['id', 'created_at'])
        .executeTakeFirstOrThrow();

      return {
        outbound_intent_id: inserted.id,
        status: 'QUEUED' as const,
        enqueue_compliance_decision: 'ALLOW' as const,
        idempotent_replay: false,
        queued_at: new Date(inserted.created_at).toISOString(),
      };
    });
  }

  /**
   * C19-P03: Executes 3-Phase CAS Lease Dispatch (`INV-26`) with authoritative C14/C20/Non-Prod checks.
   */
  public async dispatchOutboundIntent(
    input: DispatchOutboundIntentInput,
  ): Promise<OutboundDispatchResult> {
    const parsed = DispatchOutboundIntentInputSchema.parse(input);
    const now = new Date();

    // Non-Prod Send Guard
    const sendGuard = evaluateNonProdSendGuard({
      runtimeEnv: this.runtimeConfig.runtimeEnv,
      policyEnabled: this.runtimeConfig.nonProdSendGuardEnabled,
      blockLiveProviders: this.runtimeConfig.blockLiveProviders,
      isMockTransport: this.outboundTransport.isMockTransport,
      providerName: parsed.vendor_code ?? parsed.channel,
    });
    if (!sendGuard.allowed) {
      return {
        outbound_intent_id: parsed.outbound_intent_id,
        status: 'BLOCKED_BY_POLICY',
        lease_token: parsed.lease_token,
        source_domain_ref: parsed.source_domain_ref,
        external_task_id: parsed.external_task_id,
        external_version: parsed.external_version,
        echo_operation_key: parsed.echo_operation_key,
        provider_message_id: null,
        block_or_error_code: sendGuard.errorCode,
        next_attempt_at: null,
        reconcile_due_at: null,
        dispatched_at: now.toISOString(),
      };
    }

    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: parsed.expected_permission_version,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    // Authoritative C14 GUARDED_EXECUTION check
    if (this.c14Port) {
      const acl = await this.c14Port.evaluateAccessDecision({
        principal_id: parsed.actor_id,
        principal_type: parsed.actor_type,
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        workspace_type: 'AGENCY',
        execution_mode: 'GUARDED_EXECUTION',
        expected_permission_version: parsed.expected_permission_version,
        resource_type: 'OUTBOUND_INTENT',
        resource_id: parsed.outbound_intent_id,
        action: 'DISPATCH',
        requested_fields: [],
        context_flags: {
          target_workspace_id: parsed.workspace_id,
          target_branch_id: null,
          target_legal_entity_id: null,
          target_owner_id: parsed.actor_id,
          target_account_id: null,
          target_team_id: null,
          target_project_id: null,
          target_visibility_scope: null,
          target_active_legal_hold_ids: [],
          target_legal_hold_status: null,
          target_deliverable_status: null,
          target_published_to_client_workspace_id: null,
          target_requester_verification_state: null,
          maker_id: null,
          delegated_from_id: null,
          delivery_channel: parsed.channel,
          is_download_range_request: false,
          break_glass_grant_id: null,
          delegation_id: null,
        },
        correlation_id: parsed.correlation_id,
      });

      if (acl.decision === 'DENY') {
        await this.markBlockedInDb(ctx, parsed.outbound_intent_id, acl.internal_reason_code);
        return {
          outbound_intent_id: parsed.outbound_intent_id,
          status: 'BLOCKED_BY_POLICY',
          lease_token: null,
          source_domain_ref: parsed.source_domain_ref,
          external_task_id: parsed.external_task_id,
          external_version: parsed.external_version,
          echo_operation_key: parsed.echo_operation_key,
          provider_message_id: null,
          block_or_error_code: acl.internal_reason_code,
          next_attempt_at: null,
          reconcile_due_at: null,
          dispatched_at: now.toISOString(),
        };
      }
    }

    // Authoritative C20 Primary DB compliance check
    if (this.c20Port) {
      const comp = await this.c20Port.evaluateOutboundCompliance({
        tenant_id: parsed.tenant_id,
        workspace_id: parsed.workspace_id,
        actor_id: parsed.actor_id,
        actor_type: parsed.actor_type,
        check_stage: 'DISPATCH_AUTHORITATIVE',
        channel: parsed.channel,
        purpose_code: parsed.purpose_code,
        message_category: parsed.message_category,
        contact_id: parsed.contact_id,
        endpoint_lookup_hash: parsed.endpoint_lookup_hash,
        hmac_key_version: parsed.hmac_key_version,
        endpoint_hashes_by_version: parsed.endpoint_hashes_by_version,
        sender_profile_id: parsed.sender_profile_id,
        connection_id: parsed.connection_id,
        correlation_id: parsed.correlation_id,
      });
      if (comp.decision === 'BLOCK') {
        await this.markBlockedInDb(
          ctx,
          parsed.outbound_intent_id,
          comp.block_reason_code ?? 'OUTBOUND_COMPLIANCE_BLOCKED',
        );
        return {
          outbound_intent_id: parsed.outbound_intent_id,
          status: 'BLOCKED_BY_POLICY',
          lease_token: null,
          source_domain_ref: parsed.source_domain_ref,
          external_task_id: parsed.external_task_id,
          external_version: parsed.external_version,
          echo_operation_key: parsed.echo_operation_key,
          provider_message_id: null,
          block_or_error_code: comp.block_reason_code,
          next_attempt_at: null,
          reconcile_due_at: null,
          dispatched_at: now.toISOString(),
        };
      }
    }

    // Read current row version for Phase 1 CAS Claim
    const currentRow = await this.dbRunner.run(ctx, async ({ db }) =>
      db
        .selectFrom('outbound_intents')
        .select(['id', 'row_version', 'status', 'expires_at'])
        .where('id', '=', parsed.outbound_intent_id)
        .executeTakeFirst(),
    );

    if (!currentRow) {
      throw nonDisclosureNotFound(parsed.correlation_id);
    }

    if (Date.now() >= new Date(currentRow.expires_at).getTime()) {
      await this.markExpiredInDb(ctx, parsed.outbound_intent_id);
      return {
        outbound_intent_id: parsed.outbound_intent_id,
        status: 'EXPIRED_CANCELLED',
        lease_token: null,
        source_domain_ref: parsed.source_domain_ref,
        external_task_id: parsed.external_task_id,
        external_version: parsed.external_version,
        echo_operation_key: parsed.echo_operation_key,
        provider_message_id: null,
        block_or_error_code: 'INTENT_TTL_EXPIRED_BEFORE_SOCKET',
        next_attempt_at: null,
        reconcile_due_at: null,
        dispatched_at: now.toISOString(),
      };
    }

    // Phase 1: Claim Lease (short tx, releases DB lock)
    const claim = await this.leaseRunner.claimLease({
      ctx,
      intentId: parsed.outbound_intent_id,
      expectedRowVersion: Number(currentRow.row_version),
      leaseTtlSeconds: 30,
    });

    if (!claim.claimed || !claim.leaseOwnerId || !claim.leaseToken) {
      throw conflictError(
        'OUTBOUND_LEASE_CONFLICT',
        'Outbound intent could not be claimed (already dispatching or version changed)',
        parsed.correlation_id,
      );
    }

    // Phase 2: Pre-Socket Micro-Commit CAS (MUST succeed before opening external socket!)
    const stamp = await this.leaseRunner.stampPreSocketMicroCommit({
      ctx,
      intentId: parsed.outbound_intent_id,
      leaseOwnerId: claim.leaseOwnerId,
      leaseToken: claim.leaseToken,
    });

    if (!stamp.stamped) {
      throw conflictError(
        'OUTBOUND_LEASE_LOST_PRE_SOCKET',
        'Lease expired or reclaimed before socket open; aborted safely without duplicate send',
        parsed.correlation_id,
      );
    }

    // External HTTP call happens strictly OUTSIDE any DB transaction (INV-06)
    const startedAt = new Date();
    const sendRes = await this.outboundTransport.send({
      intentId: parsed.outbound_intent_id,
      channel: parsed.channel,
      payloadRef: parsed.payload_ref,
      leaseToken: claim.leaseToken,
    });
    const completedAt = new Date();

    let targetStatus: OutboundDispatchResult['status'];
    let reconcileDueAt: Date | null = null;
    let nextAttemptAt: Date | null = null;

    if (sendRes.outcome === 'ACCEPTED') {
      targetStatus = 'ACCEPTED';
    } else if (sendRes.outcome === 'CONFLICT') {
      targetStatus = 'CONFLICT';
    } else if (sendRes.outcome === 'TIMEOUT_UNKNOWN') {
      // INV-26: ambiguous outcome MUST lock UNKNOWN_OUTCOME (never blind retry)
      targetStatus = 'UNKNOWN_OUTCOME';
      reconcileDueAt = new Date(completedAt.getTime() + 15 * 60_000);
    } else if (
      (sendRes.outcome === 'TRANSIENT_ERROR' || sendRes.outcome === 'RATE_LIMITED') &&
      parsed.allow_auto_retry
    ) {
      targetStatus = 'RETRY_WAITING';
      nextAttemptAt = new Date(completedAt.getTime() + 30_000);
    } else {
      targetStatus = 'FAILED_TERMINAL';
    }

    // Phase 3: Commit result + append immutable Send_Attempts (Nhóm C)
    await this.leaseRunner.commitResultOrLateMerge({
      ctx,
      intentId: parsed.outbound_intent_id,
      leaseToken: claim.leaseToken,
      attemptNo: parsed.attempt_no,
      requestRef: parsed.payload_ref,
      httpStatus: sendRes.httpStatus,
      providerResponseRef: sendRes.providerMessageId,
      outcome: sendRes.outcome,
      targetIntentStatus: targetStatus,
      providerMessageId: sendRes.providerMessageId,
      errorCodeRedacted: sendRes.errorCodeRedacted,
      nextAttemptAt,
      reconcileDueAt,
      startedAt,
      completedAt,
    });

    return {
      outbound_intent_id: parsed.outbound_intent_id,
      status: targetStatus,
      lease_token: claim.leaseToken,
      source_domain_ref: parsed.source_domain_ref,
      external_task_id: parsed.external_task_id,
      external_version: parsed.external_version,
      echo_operation_key: parsed.echo_operation_key,
      provider_message_id: sendRes.providerMessageId,
      block_or_error_code: sendRes.errorCodeRedacted,
      next_attempt_at: nextAttemptAt ? nextAttemptAt.toISOString() : null,
      reconcile_due_at: reconcileDueAt ? reconcileDueAt.toISOString() : null,
      dispatched_at: completedAt.toISOString(),
    };
  }

  public async reapExpiredOutboundIntents(
    ctx: ScopedDbContext,
    now?: Date,
  ): Promise<ReapedIntentRecord[]> {
    return this.leaseRunner.reapExpiredLeases({
      ctx,
      ...(now ? { now } : {}),
    });
  }

  public async listOpenIntentsForPrincipal(
    input: ListOpenIntentsForPrincipalInput,
  ): Promise<ListOpenIntentsForPrincipalOutput> {
    const parsed = ListOpenIntentsForPrincipalInputSchema.parse(input);
    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: parsed.workspace_id ? 'AGENCY' : 'SYSTEM',
      principalId: parsed.principal_id,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    return this.dbRunner.run(ctx, async ({ db }) => {
      const items: ListOpenIntentsForPrincipalOutput['items'] = [];

      if (parsed.include_categories.includes('SCHEDULED_INTENT') && parsed.workspace_id) {
        const intents = await db
          .selectFrom('outbound_intents')
          .select([
            'id',
            'workspace_id',
            'branch_id',
            'connection_id',
            'status',
            'actor_id',
            'owner_user_id',
            'scheduled_at',
          ])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('status', 'in', ['QUEUED', 'RETRY_WAITING', 'DISPATCHING'])
          .where((eb) =>
            eb.or([
              eb('owner_user_id', '=', parsed.principal_id),
              eb('actor_id', '=', parsed.principal_id),
            ]),
          )
          .limit(parsed.limit)
          .execute();

        for (const row of intents) {
          items.push({
            item_category: 'SCHEDULED_INTENT',
            item_id: row.id,
            workspace_id: row.workspace_id,
            branch_id: row.branch_id,
            connection_id: row.connection_id,
            current_status: row.status,
            original_actor_id: row.actor_id,
            current_owner_user_id: row.owner_user_id,
            scheduled_or_due_at: row.scheduled_at ? new Date(row.scheduled_at).toISOString() : null,
            recommended_custodian_id: parsed.principal_id,
          });
        }
      }

      if (parsed.include_categories.includes('CHANNEL_CONNECTION_OWNER') && parsed.workspace_id) {
        const conns = await db
          .selectFrom('channel_connections')
          .select(['id', 'workspace_id', 'branch_id', 'status', 'owner_user_id', 'backup_owner_user_id'])
          .where('tenant_id', '=', parsed.tenant_id)
          .where('workspace_id', '=', parsed.workspace_id)
          .where('owner_user_id', '=', parsed.principal_id)
          .where('status', '!=', 'DISCONNECTED')
          .limit(parsed.limit)
          .execute();

        for (const row of conns) {
          items.push({
            item_category: 'CHANNEL_CONNECTION_OWNER',
            item_id: row.id,
            workspace_id: row.workspace_id,
            branch_id: row.branch_id,
            connection_id: row.id,
            current_status: row.status,
            original_actor_id: null,
            current_owner_user_id: row.owner_user_id,
            scheduled_or_due_at: null,
            recommended_custodian_id: row.backup_owner_user_id ?? parsed.principal_id,
          });
        }
      }

      return {
        offboarding_case_id: parsed.offboarding_case_id,
        principal_id: parsed.principal_id,
        total_open_items: items.length,
        items,
        next_cursor: null,
      };
    });
  }

  public async cancelStaleDomainOutboundIntents(
    input: CancelStaleDomainOutboundIntentsInput,
  ): Promise<CancelStaleDomainOutboundIntentsOutput> {
    const parsed = CancelStaleDomainOutboundIntentsInputSchema.parse(input);
    const ctx: ScopedDbContext = {
      tenantId: parsed.tenant_id,
      workspaceId: parsed.workspace_id,
      workspaceType: 'AGENCY',
      principalId: parsed.actor_id,
      permissionVersion: 1,
      actingMode: 'SYSTEM_WORKER',
      correlationId: parsed.correlation_id,
    };

    const targetKey =
      parsed.caller_module === 'M03'
        ? { jsonKey: 'conversation_id', value: parsed.conversation_id ?? '' }
        : parsed.caller_module === 'M12'
          ? { jsonKey: 'survey_invitation_id', value: parsed.survey_invitation_id ?? '' }
          : parsed.caller_module === 'M04'
            ? { jsonKey: 'journey_instance_id', value: parsed.journey_instance_id ?? '' }
            : parsed.caller_module === 'M05'
              ? {
                  jsonKey: parsed.referral_id ? 'referral_id' : 'attestation_id',
                  value: parsed.referral_id ?? parsed.attestation_id ?? '',
                }
              : parsed.caller_module === 'M18'
                ? {
                    jsonKey: parsed.platform_export_intent_id
                      ? 'platform_export_intent_id'
                      : 'report_schedule_id',
                    value: parsed.platform_export_intent_id ?? parsed.report_schedule_id ?? '',
                  }
                : { jsonKey: 'salary_payment_batch_id', value: parsed.salary_payment_batch_id ?? '' };

    return this.dbRunner.run(ctx, async ({ db }) => {
      const candidates = await sql<{ id: string; http_attempted_at: Date | null }>`
        SELECT id, http_attempted_at
        FROM public.outbound_intents
        WHERE tenant_id = ${parsed.tenant_id}::uuid
          AND workspace_id = ${parsed.workspace_id}::uuid
          AND status IN ('QUEUED', 'RETRY_WAITING', 'DISPATCHING')
          AND domain_send_guard IS NOT NULL
          AND domain_send_guard ->> ${targetKey.jsonKey} = ${targetKey.value}
        FOR UPDATE
      `.execute(db);

      const cancelledIds: string[] = [];
      const inFlightIds: string[] = [];

      for (const row of candidates.rows) {
        if (row.http_attempted_at !== null) {
          inFlightIds.push(row.id);
        } else {
          await db
            .updateTable('outbound_intents')
            .set({
              status: 'BLOCKED_BY_POLICY',
              block_reason_code: 'CANCELLED_STALE_ASSIGNMENT_OR_EPISODE',
              lease_owner_id: null,
              lease_token: null,
              lease_expires_at: null,
              updated_at: new Date(),
              updated_by: parsed.actor_id,
              row_version: sql`row_version + 1`,
            })
            .where('id', '=', row.id)
            .execute();
          cancelledIds.push(row.id);
        }
      }

      return {
        conversation_id: parsed.conversation_id ?? null,
        survey_invitation_id: parsed.survey_invitation_id ?? null,
        journey_instance_id: parsed.journey_instance_id ?? null,
        referral_id: parsed.referral_id ?? null,
        attestation_id: parsed.attestation_id ?? null,
        platform_export_intent_id: parsed.platform_export_intent_id ?? null,
        report_schedule_id: parsed.report_schedule_id ?? null,
        salary_payment_batch_id: parsed.salary_payment_batch_id ?? null,
        cancelled_intent_ids: cancelledIds,
        in_flight_uninterruptible_intent_ids: inFlightIds,
        block_reason_code: 'CANCELLED_STALE_ASSIGNMENT_OR_EPISODE' as const,
      };
    });
  }

  private async markBlockedInDb(
    ctx: ScopedDbContext,
    intentId: string,
    reasonCode: string,
  ): Promise<void> {
    await this.dbRunner.run(ctx, async ({ db }) => {
      await db
        .updateTable('outbound_intents')
        .set({
          status: 'BLOCKED_BY_POLICY',
          block_reason_code: reasonCode,
          updated_at: new Date(),
          updated_by: ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', intentId)
        .execute();
    });
  }

  private async markExpiredInDb(ctx: ScopedDbContext, intentId: string): Promise<void> {
    await this.dbRunner.run(ctx, async ({ db }) => {
      await db
        .updateTable('outbound_intents')
        .set({
          status: 'EXPIRED_CANCELLED',
          block_reason_code: 'INTENT_TTL_EXPIRED_BEFORE_SOCKET',
          updated_at: new Date(),
          updated_by: ctx.principalId,
          row_version: sql`row_version + 1`,
        })
        .where('id', '=', intentId)
        .execute();
    });
  }
}
