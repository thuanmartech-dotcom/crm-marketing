-- ============================================================================
-- Migration: 0005_sl00_m19_m24_kernel_queue.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:     3 M19 Core/Reaper tables (Channel_Connections, Outbound_Intents,
--            Send_Attempts — 13 live-channel tables deferred to SL02 §4.3) +
--            4 M24 Kernel/Queue tables (Permission_Cache_Versions,
--            Queue_Lane_Configs, Read_Model_Projections, Internal_Notifications
--            — 8 UX/Bulk/Export/Cold-Archive tables deferred to SL02..SL06+).
-- Authority: M19 §4.2, M24 §4.2, ADR-004, ADR-005, ADR-007, ADR-008, ADR-010
-- ============================================================================

-- [54/60] M19.Channel_Connections — @adr004-group: GROUP_A @module: M19 @sl00-runtime: ACTIVE
CREATE TABLE public.channel_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  provider varchar(40) NOT NULL,
  provider_category varchar(30) NOT NULL,
  provider_namespace text NOT NULL,
  external_account_id text NULL,
  webhook_endpoint_token char(64) NOT NULL,
  display_name varchar(255) NOT NULL,
  capability_profile varchar(30) NOT NULL,
  processing_record_id uuid NULL,
  dpa_data_mode varchar(30) NULL,
  secret_ref text NULL,
  granted_scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  api_version varchar(40) NOT NULL,
  status varchar(30) NOT NULL,
  requires_reauth boolean NOT NULL DEFAULT false,
  owner_user_id uuid NOT NULL,
  backup_owner_user_id uuid NULL,
  token_expires_at timestamptz NULL,
  last_sync_at timestamptz NULL,
  health_reason_redacted text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_cc_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_cc_processing_record FOREIGN KEY (tenant_id, processing_record_id)
    REFERENCES public.processing_records (tenant_id, id),
  CONSTRAINT fk_cc_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_cc_backup_owner FOREIGN KEY (tenant_id, backup_owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_cc_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_cc_webhook_token UNIQUE (webhook_endpoint_token),
  CONSTRAINT chk_cc_provider_category CHECK (
    provider_category IN ('MESSAGING', 'EMAIL', 'VOIP', 'PMS', 'PARTNER_POS_READ', 'ERP_FINANCE', 'HRM_DEVICE_OR_BANK')
  ),
  CONSTRAINT chk_cc_capability_profile CHECK (capability_profile IN ('STANDARD', 'READ_ONLY_PARTNER_SYNC')),
  CONSTRAINT chk_cc_dpa_mode CHECK (dpa_data_mode IS NULL OR dpa_data_mode IN ('AGGREGATE_ONLY', 'SCOPED_PII_WITH_DPA')),
  CONSTRAINT chk_cc_status CHECK (
    status IN ('PENDING_AUTHORIZATION', 'ACTIVE', 'DEGRADED', 'REAUTHORIZATION_REQUIRED', 'PAUSED', 'DISCONNECTED')
  ),
  CONSTRAINT chk_cc_active_ext_acct CHECK (
    status NOT IN ('ACTIVE', 'PAUSED') OR external_account_id IS NOT NULL
  ),
  CONSTRAINT chk_cc_row_version CHECK (row_version > 0)
);

-- Global cross-tenant anti-hijack unique index (ADR-008, SEC-U02):
-- Prevents Tenant B from connecting the same (provider, provider_namespace, external_account_id)
-- while Tenant A holds an active/degraded/reauth/paused connection.
CREATE UNIQUE INDEX uq_cc_global_anti_hijack
  ON public.channel_connections (provider, provider_namespace, external_account_id)
  WHERE status IN ('ACTIVE', 'DEGRADED', 'REAUTHORIZATION_REQUIRED', 'PAUSED');

-- [55/60] M19.Outbound_Intents — @adr004-group: GROUP_A @module: M19 @sl00-runtime: ACTIVE
CREATE TABLE public.outbound_intents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  connection_id uuid NOT NULL,
  idempotency_key uuid NOT NULL,
  actor_id uuid NOT NULL, -- Immutable original actor (INT15), not FK Users so SERVICE_PRINCIPAL/PORTAL_CLIENT supported
  actor_type varchar(25) NOT NULL,
  owner_user_id uuid NULL, -- Transferable via M14-F06 for SCHEDULED_INTENT
  expected_permission_version bigint NOT NULL,
  message_id uuid NULL, -- Logical UUID reference to M03.Messages (Master 5.16 L2825; deferred FK at SL02)
  source_domain_ref varchar(80) NOT NULL,
  contact_id uuid NULL, -- Logical UUID reference to M01.Contacts (deferred FK at SL02)
  sender_profile_id uuid NULL,
  channel varchar(30) NOT NULL,
  purpose_code varchar(80) NOT NULL,
  message_category varchar(40) NOT NULL,
  vendor_code varchar(60) NULL,
  processing_record_id uuid NULL,
  source_resource_type varchar(50) NULL,
  source_resource_id uuid NULL,
  data_classes jsonb NULL,
  payload_provenance varchar(40) NULL,
  endpoint_lookup_hash char(64) NOT NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: 6th table carrying hmac_key_version
  endpoint_masked_redacted varchar(120) NULL,
  risk_class varchar(40) NOT NULL,
  allow_auto_retry boolean NOT NULL,
  queue_lane varchar(30) NOT NULL,
  payload_ref text NOT NULL,
  policy_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  domain_send_guard jsonb NULL,
  status varchar(30) NOT NULL,
  lease_owner_id uuid NULL, -- ADR-005 & ADR-010 GM6-05 UUIDv7 worker instance id
  lease_token uuid NULL, -- ADR-005 INV-26 fencing token
  last_attempted_lease_token uuid NULL, -- ADR-005 INV-26 late-merge guard
  lease_expires_at timestamptz NULL,
  http_attempted_at timestamptz NULL, -- Micro-commit CAS pre-socket stamp
  pre_socket_reclaim_count int NOT NULL DEFAULT 0,
  scheduled_at timestamptz NULL,
  provider_message_id text NULL,
  external_task_id text NULL,
  external_version text NULL,
  echo_operation_key text NULL,
  attempt_count int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NULL,
  expires_at timestamptz NOT NULL,
  reconcile_due_at timestamptz NULL,
  block_reason_code varchar(80) NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_oi_connection FOREIGN KEY (tenant_id, workspace_id, connection_id)
    REFERENCES public.channel_connections (tenant_id, workspace_id, id),
  CONSTRAINT fk_oi_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_oi_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_oi_idemp UNIQUE (tenant_id, workspace_id, idempotency_key),
  CONSTRAINT chk_oi_actor_type CHECK (actor_type IN ('USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT')),
  CONSTRAINT chk_oi_channel CHECK (
    channel IN ('EMAIL', 'SMS', 'ZALO', 'FACEBOOK', 'TIKTOK', 'TELEGRAM', 'VOICE_CALL', 'WEBHOOK')
  ),
  CONSTRAINT chk_oi_msg_category CHECK (
    message_category IN (
      'TRANSACTIONAL_TICKET_OR_APPOINTMENT', 'SERVICE_REPLY', 'MARKETING_PROMO',
      'SURVEY_VOC', 'AUTOMATED_JOURNEY', 'TASK_SYNC', 'SYSTEM_SYNC'
    )
  ),
  CONSTRAINT chk_oi_risk_class CHECK (
    risk_class IN (
      'STANDARD_MESSAGE', 'PAID_ZBS_TEMPLATE', 'PAYMENT_EXECUTION',
      'PAYROLL_DISBURSEMENT', 'TAX_FILING', 'IRREVERSIBLE_EXTERNAL_WRITE'
    )
  ),
  CONSTRAINT chk_oi_no_auto_retry_high_risk CHECK (
    risk_class = 'STANDARD_MESSAGE' OR allow_auto_retry = false
  ),
  CONSTRAINT chk_oi_queue_lane CHECK (
    queue_lane IN ('REALTIME_CRITICAL', 'STANDARD_INTERACTIVE', 'HEAVY_BATCH_BACKFILL')
  ),
  CONSTRAINT chk_oi_status CHECK (
    status IN (
      'QUEUED', 'DISPATCHING', 'RETRY_WAITING', 'ACCEPTED', 'CONFLICT',
      'BLOCKED_BY_POLICY', 'EXPIRED_CANCELLED', 'UNKNOWN_OUTCOME', 'FAILED_TERMINAL'
    )
  ),
  CONSTRAINT chk_oi_counts CHECK (
    expected_permission_version > 0 AND pre_socket_reclaim_count >= 0 AND attempt_count >= 0 AND row_version > 0
  )
);

CREATE INDEX idx_oi_dispatch_queue
  ON public.outbound_intents (status, next_attempt_at);

CREATE INDEX idx_oi_reaper_lease
  ON public.outbound_intents (status, lease_expires_at);

CREATE INDEX idx_oi_pre_socket_conversation_guard
  ON public.outbound_intents ((domain_send_guard->>'conversation_id'))
  WHERE domain_send_guard IS NOT NULL AND http_attempted_at IS NULL;

-- [56/60] M19.Send_Attempts — @adr004-group: GROUP_C @module: M19 @sl00-runtime: ACTIVE
CREATE TABLE public.send_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  outbound_intent_id uuid NOT NULL,
  attempt_no int NOT NULL,
  lease_token uuid NULL,
  request_ref text NOT NULL,
  http_status int NULL,
  provider_response_ref text NULL,
  outcome varchar(30) NOT NULL,
  error_code_redacted text NULL,
  started_at timestamptz NOT NULL,
  completed_at timestamptz NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_sa_outbound_intent FOREIGN KEY (tenant_id, workspace_id, outbound_intent_id)
    REFERENCES public.outbound_intents (tenant_id, workspace_id, id),
  CONSTRAINT uq_sa_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_sa_intent_attempt UNIQUE (tenant_id, workspace_id, outbound_intent_id, attempt_no),
  CONSTRAINT chk_sa_attempt_no CHECK (attempt_no >= 1),
  CONSTRAINT chk_sa_outcome CHECK (
    outcome IN ('ACCEPTED', 'CONFLICT', 'TRANSIENT_ERROR', 'RATE_LIMITED', 'AUTH_ERROR', 'TERMINAL_ERROR', 'TIMEOUT_UNKNOWN')
  ),
  CONSTRAINT chk_sa_timing CHECK (completed_at >= started_at)
);

CREATE TRIGGER trg_send_attempts_append_only
  BEFORE UPDATE OR DELETE ON public.send_attempts
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- [57/60] M24.Permission_Cache_Versions — @adr004-group: GROUP_B_GOV @module: M24 @sl00-runtime: ACTIVE
CREATE TABLE public.permission_cache_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL,
  principal_id uuid NOT NULL,
  permission_version bigint NOT NULL,
  acl_epoch bigint NOT NULL DEFAULT 1,
  cache_status varchar(20) NOT NULL DEFAULT 'VALID',
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_pcv_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_pcv_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_pcv_principal UNIQUE (tenant_id, principal_type, principal_id),
  CONSTRAINT chk_pcv_principal_type CHECK (principal_type IN ('USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT')),
  CONSTRAINT chk_pcv_status CHECK (cache_status IN ('VALID', 'INVALIDATED')),
  CONSTRAINT chk_pcv_positive CHECK (permission_version > 0 AND acl_epoch > 0 AND row_version > 0)
);

-- [58/60] M24.Queue_Lane_Configs — @adr004-group: GROUP_B_GOV @module: M24 @sl00-runtime: ACTIVE
CREATE TABLE public.queue_lane_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  lane_code varchar(35) NOT NULL,
  worker_pool_id varchar(60) NOT NULL,
  max_concurrency int NOT NULL,
  backpressure_lag_threshold_ms int NOT NULL,
  circuit_breaker_state varchar(16) NOT NULL DEFAULT 'CLOSED',
  rate_limit_per_min int NOT NULL,
  throttle_ratio numeric(4,2) NOT NULL DEFAULT 1.00,
  policy_version_id uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_qlc_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_qlc_policy_version FOREIGN KEY (tenant_id, policy_version_id) REFERENCES public.policy_versions (tenant_id, id),
  CONSTRAINT uq_qlc_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_qlc_lane UNIQUE (tenant_id, lane_code),
  CONSTRAINT chk_qlc_lane CHECK (
    lane_code IN ('LANE_1_REALTIME_CRITICAL', 'LANE_2_STANDARD_INTERACTIVE', 'LANE_3_HEAVY_BATCH_BACKFILL')
  ),
  CONSTRAINT chk_qlc_cb_state CHECK (circuit_breaker_state IN ('CLOSED', 'OPEN', 'HALF_OPEN')),
  CONSTRAINT chk_qlc_throttle_finite CHECK (
    throttle_ratio NOT IN ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)
    AND throttle_ratio > 0 AND throttle_ratio <= 1.00
  ),
  CONSTRAINT chk_qlc_positive CHECK (
    max_concurrency > 0 AND backpressure_lag_threshold_ms > 0 AND rate_limit_per_min > 0 AND row_version > 0
  )
);

-- [59/60] M24.Read_Model_Projections — @adr004-group: GROUP_A @module: M24 @sl00-runtime: ACTIVE
CREATE TABLE public.read_model_projections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  projection_name varchar(60) NOT NULL,
  entity_type varchar(40) NOT NULL,
  entity_id uuid NOT NULL,
  source_event_version bigint NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  subject_hmac_sha256 char(64) NULL,
  active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}',
  last_refreshed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_rmp_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT uq_rmp_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_rmp_projection_entity UNIQUE (tenant_id, workspace_id, projection_name, entity_type, entity_id),
  CONSTRAINT chk_rmp_projection_name CHECK (
    projection_name IN (
      'CUSTOMER_360_TIMELINE', 'INBOX_CONVERSATION_QUEUE', 'LEAD_PIPELINE_BOARD',
      'DEAL_PIPELINE_BOARD', 'TODAY_SALES_QUEUE', 'TEAM_BOARD_COUNTS',
      'MY_WORK_SUMMARY', 'LEAD_LIST_VIEW', 'BI_KPI_WIDGET', 'PORTFOLIO_LOAD',
      'M18_EXEC_KPI_CARDS', 'M18_PNL_CONSOLIDATED_SUMMARY', 'M18_DATA_QUALITY_COCKPIT'
    )
  ),
  CONSTRAINT chk_rmp_positive CHECK (source_event_version >= 0 AND row_version > 0)
);

CREATE INDEX idx_rmp_keyset_cursor
  ON public.read_model_projections (tenant_id, workspace_id, projection_name, last_refreshed_at DESC, id DESC);

-- [60/60] M24.Internal_Notifications — @adr004-group: GROUP_B_GOV @module: M24 @sl00-runtime: ACTIVE
CREATE TABLE public.internal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  recipient_id uuid NOT NULL,
  source_module varchar(16) NOT NULL,
  source_event_id uuid NOT NULL,
  source_resource_type varchar(40) NOT NULL,
  source_resource_id uuid NOT NULL,
  priority_tier varchar(16) NOT NULL,
  title_redacted varchar(180) NOT NULL,
  deep_link_ref text NOT NULL,
  lease_owner_id varchar(80) NULL,
  lease_expires_at timestamptz NULL,
  dedup_key varchar(255) NOT NULL,
  status varchar(25) NOT NULL DEFAULT 'PENDING',
  retry_count int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  read_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_in_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_in_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_in_dedup UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, dedup_key),
  CONSTRAINT chk_in_priority CHECK (priority_tier IN ('URGENT', 'ACTIONABLE', 'DIGEST')),
  CONSTRAINT chk_in_status CHECK (
    status IN ('PENDING', 'DEFERRED_QUIET_HOURS', 'LEASED', 'DISPATCHED', 'READ', 'BLOCKED_ACL', 'EXPIRED_DR_SKIPPED', 'FAILED')
  ),
  CONSTRAINT chk_in_counts CHECK (retry_count >= 0 AND row_version > 0)
);

CREATE INDEX idx_in_poll_dispatch
  ON public.internal_notifications (status, next_attempt_at, lease_expires_at);
