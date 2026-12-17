-- ============================================================================
-- Migration: 0003_sl00_m23_governance_audit_outbox.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:     15 Runtime-Active DDL tables for M23 (5 deferred to SL02 §4.3:
--            Assets, Asset_Versions, Shared_Dictionaries, Shared_Templates,
--            Export_Requests — NOT created in SL00).
--            Includes Declarative Monthly RANGE Partitioning on Audit_Logs.
-- Authority: M23 §4.2, ADR-004, ADR-005, ADR-007, ADR-010 §3 & §5, SL00 §4.2-4.3
-- ============================================================================

-- [27/60] M23.System_Calendars — @adr004-group: GROUP_B_CATALOG @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.system_calendars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  calendar_code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  timezone varchar(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  working_days jsonb NOT NULL,
  shifts jsonb NOT NULL,
  holidays jsonb NOT NULL DEFAULT '[]'::jsonb,
  quiet_hours jsonb NULL,
  version_no int NOT NULL,
  effective_from timestamptz NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_system_calendars_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_system_calendars_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_system_calendars_code_ver UNIQUE (tenant_id, calendar_code, version_no),
  CONSTRAINT chk_system_calendars_ver CHECK (version_no > 0 AND row_version > 0),
  CONSTRAINT chk_system_calendars_status CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED'))
);

-- [28/60] M23.Policy_Definitions — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.policy_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  policy_code varchar(80) NOT NULL,
  domain_module varchar(20) NOT NULL,
  scope_type varchar(30) NOT NULL,
  owner_role_id uuid NOT NULL,
  description text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_policy_definitions_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_policy_definitions_owner_role FOREIGN KEY (tenant_id, owner_role_id) REFERENCES public.roles (tenant_id, id),
  CONSTRAINT uq_policy_definitions_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_policy_definitions_code UNIQUE (tenant_id, policy_code),
  CONSTRAINT chk_policy_definitions_scope CHECK (scope_type IN ('TENANT', 'WORKSPACE', 'BRANCH', 'LEGAL_ENTITY')),
  CONSTRAINT chk_policy_definitions_row_version CHECK (row_version > 0)
);

-- [29/60] M23.Policy_Versions — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.policy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  policy_definition_id uuid NOT NULL,
  version_no int NOT NULL,
  config_payload jsonb NOT NULL,
  status varchar(20) NOT NULL,
  effective_from timestamptz NULL,
  approved_by uuid NULL,
  approved_at timestamptz NULL,
  source_reference text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_policy_versions_def FOREIGN KEY (tenant_id, policy_definition_id)
    REFERENCES public.policy_definitions (tenant_id, id),
  CONSTRAINT uq_policy_versions_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_policy_versions_def_ver UNIQUE (tenant_id, policy_definition_id, version_no),
  CONSTRAINT chk_policy_versions_ver CHECK (version_no > 0 AND row_version > 0),
  CONSTRAINT chk_policy_versions_status CHECK (status IN ('DRAFT', 'REVIEWED', 'ACTIVE', 'SUPERSEDED'))
);

CREATE UNIQUE INDEX uq_policy_versions_single_active_per_scope
  ON public.policy_versions (tenant_id, policy_definition_id, workspace_id, branch_id, legal_entity_id)
  NULLS NOT DISTINCT
  WHERE status = 'ACTIVE';

-- [30/60] M23.Approval_Matrix_Rules — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.approval_matrix_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  policy_version_id uuid NULL,
  domain_module varchar(20) NOT NULL,
  action_type varchar(60) NOT NULL,
  currency char(3) NULL,
  threshold_min numeric(18,2) NULL,
  threshold_max numeric(18,2) NULL,
  schedule_delta_min_days int NULL,
  approver_chain jsonb NOT NULL,
  sla_hours int NOT NULL,
  version_no int NOT NULL,
  status varchar(20) NOT NULL,
  effective_from timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_amr_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_amr_policy_version FOREIGN KEY (tenant_id, policy_version_id) REFERENCES public.policy_versions (tenant_id, id),
  CONSTRAINT uq_amr_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT chk_amr_threshold_min_finite CHECK (
    threshold_min IS NULL OR threshold_min NOT IN ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)
  ),
  CONSTRAINT chk_amr_threshold_max_finite CHECK (
    threshold_max IS NULL OR threshold_max NOT IN ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)
  ),
  CONSTRAINT chk_amr_threshold_bounds CHECK (
    threshold_max IS NULL OR threshold_max >= coalesce(threshold_min, 0)
  ),
  CONSTRAINT chk_amr_vnd_integer CHECK (
    currency IS NULL OR currency <> 'VND'
    OR (
      (threshold_min IS NULL OR threshold_min % 1 = 0)
      AND (threshold_max IS NULL OR threshold_max % 1 = 0)
    )
  ),
  CONSTRAINT chk_amr_sla_ver CHECK (sla_hours > 0 AND version_no > 0 AND row_version > 0),
  CONSTRAINT chk_amr_status CHECK (status IN ('DRAFT', 'REVIEWED', 'ACTIVE', 'SUPERSEDED'))
);

-- [31/60] M23.Approval_Requests — @adr004-group: GROUP_A @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.approval_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  rule_id uuid NULL,
  locked_policy_version_id uuid NULL,
  domain_module varchar(20) NOT NULL,
  action_type varchar(60) NOT NULL,
  target_resource_type varchar(40) NOT NULL,
  target_resource_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  current_approver_id uuid NULL,
  custodian_user_id uuid NULL,
  current_step_no int NOT NULL DEFAULT 1,
  total_steps int NOT NULL DEFAULT 1,
  status varchar(30) NOT NULL,
  context_snapshot_redacted jsonb NOT NULL DEFAULT '{}'::jsonb,
  due_at timestamptz NULL,
  idempotency_key uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_approval_requests_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_approval_requests_rule FOREIGN KEY (tenant_id, rule_id) REFERENCES public.approval_matrix_rules (tenant_id, id),
  CONSTRAINT fk_approval_requests_pv FOREIGN KEY (tenant_id, locked_policy_version_id) REFERENCES public.policy_versions (tenant_id, id),
  CONSTRAINT uq_approval_requests_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_approval_requests_tenant_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_approval_requests_idemp UNIQUE (
    tenant_id, workspace_id, domain_module, target_resource_type, target_resource_id, idempotency_key
  ),
  CONSTRAINT chk_approval_requests_steps CHECK (current_step_no >= 1 AND total_steps >= current_step_no),
  CONSTRAINT chk_approval_requests_status CHECK (
    status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'RETURNED_FOR_INFO', 'CANCELLED', 'EXPIRED')
  ),
  CONSTRAINT chk_approval_requests_row_version CHECK (row_version > 0)
);

-- [32/60] M23.Approval_Decisions — @adr004-group: GROUP_C @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.approval_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  approval_request_id uuid NOT NULL,
  decision_step_no int NOT NULL,
  approver_id uuid NOT NULL,
  decision varchar(30) NOT NULL,
  reason text NOT NULL,
  evidence_asset_id uuid NULL, -- Logical UUID reference to M23.Assets (deferred DDL to SL02 §4.3)
  self_approved_in_pilot_mode boolean NOT NULL DEFAULT false,
  idempotency_key uuid NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_approval_decisions_req FOREIGN KEY (tenant_id, workspace_id, approval_request_id)
    REFERENCES public.approval_requests (tenant_id, workspace_id, id),
  CONSTRAINT uq_approval_decisions_idemp UNIQUE (
    tenant_id, workspace_id, approval_request_id, decision_step_no, idempotency_key
  ),
  CONSTRAINT chk_approval_decisions_step CHECK (decision_step_no >= 1),
  CONSTRAINT chk_approval_decisions_val CHECK (decision IN ('APPROVED', 'REJECTED', 'RETURNED_FOR_INFO'))
);

CREATE TRIGGER trg_approval_decisions_append_only
  BEFORE UPDATE OR DELETE ON public.approval_decisions
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- [33/60] M23.Auth_Session_Policies — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.auth_session_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  policy_version_id uuid NULL,
  role_scope varchar(30) NOT NULL,
  mfa_required boolean NOT NULL DEFAULT true,
  idle_timeout_minutes int NOT NULL,
  absolute_timeout_hours int NOT NULL,
  max_concurrent_sessions int NOT NULL,
  ip_allowlist jsonb NULL,
  effective_from timestamptz NOT NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_asp_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_asp_policy_version FOREIGN KEY (tenant_id, policy_version_id) REFERENCES public.policy_versions (tenant_id, id),
  CONSTRAINT uq_asp_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT chk_asp_timeouts CHECK (
    idle_timeout_minutes > 0 AND absolute_timeout_hours > 0 AND max_concurrent_sessions >= 1
  ),
  CONSTRAINT chk_asp_mfa_privileged CHECK (
    role_scope NOT IN ('TECH_ADMIN', 'FINANCE', 'MANAGER', 'EXEC') OR mfa_required = true
  ),
  CONSTRAINT chk_asp_status CHECK (status IN ('DRAFT', 'ACTIVE', 'SUPERSEDED')),
  CONSTRAINT chk_asp_row_version CHECK (row_version > 0)
);

-- [34/60] M23.User_Sessions — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  user_id uuid NOT NULL,
  auth_policy_id uuid NULL,
  session_token_hash char(64) NOT NULL,
  device_fingerprint_masked varchar(120) NULL,
  client_ip_masked varchar(64) NULL,
  pwa_offline_cache_epoch bigint NOT NULL DEFAULT 1,
  is_break_glass_session boolean NOT NULL DEFAULT false,
  break_glass_request_id uuid NULL,
  status varchar(20) NOT NULL,
  last_active_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz NULL,
  revoked_reason varchar(60) NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_user_sessions_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_user_sessions_policy FOREIGN KEY (tenant_id, auth_policy_id) REFERENCES public.auth_session_policies (tenant_id, id),
  CONSTRAINT uq_user_sessions_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_user_sessions_token_hash UNIQUE (tenant_id, session_token_hash),
  CONSTRAINT chk_user_sessions_status CHECK (status IN ('ACTIVE', 'REVOKED', 'EXPIRED')),
  CONSTRAINT chk_user_sessions_row_version CHECK (row_version > 0)
);

-- [35/60] M23.Break_Glass_Requests — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.break_glass_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  user_id uuid NOT NULL,
  principal_type varchar(25) NOT NULL DEFAULT 'USER',
  target_workspace_id uuid NULL,
  target_workspace_ids uuid[] NULL,
  approval_request_id uuid NULL,
  incident_ticket_id varchar(80) NOT NULL,
  scope_resource_types jsonb NOT NULL,
  specific_resource_ids uuid[] NULL,
  allowed_actions jsonb NOT NULL,
  hr_payroll_explicitly_approved boolean NOT NULL DEFAULT false,
  operating_mode varchar(20) NOT NULL,
  ttl_minutes int NOT NULL,
  requested_by uuid NOT NULL,
  assigned_approver_id uuid NULL,
  approved_by uuid NULL,
  self_approved_in_pilot_mode boolean NOT NULL DEFAULT false,
  reason text NOT NULL,
  status varchar(30) NOT NULL,
  ttl_expires_at timestamptz NULL,
  revoked_at timestamptz NULL,
  idempotency_key uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_bgr_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_bgr_approval_request FOREIGN KEY (tenant_id, approval_request_id) REFERENCES public.approval_requests (tenant_id, id),
  CONSTRAINT uq_bgr_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_bgr_idemp UNIQUE (tenant_id, idempotency_key),
  CONSTRAINT chk_bgr_principal_type CHECK (principal_type IN ('USER', 'SERVICE_PRINCIPAL')),
  CONSTRAINT chk_bgr_target_ws CHECK (target_workspace_id IS NOT NULL OR coalesce(cardinality(target_workspace_ids), 0) > 0),
  CONSTRAINT chk_bgr_operating_mode CHECK (operating_mode IN ('SOLO_PILOT', 'TEAM')),
  CONSTRAINT chk_bgr_ttl_gm08 CHECK (ttl_minutes > 0 AND ttl_minutes <= 240),
  CONSTRAINT chk_bgr_team_sod CHECK (operating_mode = 'SOLO_PILOT' OR approved_by IS NULL OR approved_by <> requested_by),
  CONSTRAINT chk_bgr_status CHECK (
    status IN ('PENDING_APPROVAL', 'RETURNED_FOR_INFO', 'APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED', 'REVOKED')
  ),
  CONSTRAINT chk_bgr_row_version CHECK (row_version > 0)
);

-- [36/60] M23.Security_Anomaly_Alerts — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.security_anomaly_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  alert_code varchar(60) NOT NULL,
  severity varchar(16) NOT NULL,
  source_module varchar(16) NOT NULL,
  actor_id uuid NULL,
  source_ip_masked varchar(64) NULL,
  evidence_summary_redacted jsonb NOT NULL DEFAULT '{}'::jsonb,
  dedup_bucket_key varchar(120) NOT NULL,
  occurrence_count int NOT NULL DEFAULT 1,
  status varchar(25) NOT NULL,
  assigned_owner_id uuid NULL,
  linked_incident_id uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_saa_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_saa_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_saa_dedup UNIQUE (tenant_id, dedup_bucket_key),
  CONSTRAINT chk_saa_severity CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  CONSTRAINT chk_saa_source_mod CHECK (source_module IN ('M06', 'M11', 'M12', 'M14', 'M18', 'M19', 'M20', 'M23', 'M24')),
  CONSTRAINT chk_saa_status CHECK (status IN ('OPEN', 'ACKNOWLEDGED', 'CONTAINED', 'RESOLVED', 'FALSE_POSITIVE')),
  CONSTRAINT chk_saa_counts CHECK (occurrence_count >= 1 AND row_version > 0)
);

-- [37/60] M23.Feature_Flag_Configs — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.feature_flag_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  flag_key varchar(80) NOT NULL,
  scope_type varchar(20) NOT NULL,
  scope_id uuid NOT NULL,
  state varchar(16) NOT NULL,
  dependencies jsonb NOT NULL DEFAULT '[]'::jsonb,
  release_profile varchar(30) NOT NULL,
  last_change_reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_ffc_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_ffc_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_ffc_scope_key UNIQUE (tenant_id, flag_key, scope_type, scope_id),
  CONSTRAINT chk_ffc_scope_type CHECK (scope_type IN ('TENANT', 'WORKSPACE')),
  CONSTRAINT chk_ffc_state CHECK (state IN ('OFF', 'SHADOW', 'PILOT', 'ON')),
  CONSTRAINT chk_ffc_row_version CHECK (row_version > 0)
);

-- [38/60] M23.Internal_Outbox_Events — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.internal_outbox_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  lane varchar(30) NOT NULL,
  aggregate_type varchar(40) NOT NULL,
  aggregate_id uuid NOT NULL,
  event_type varchar(100) NOT NULL,
  schema_version varchar(16) NOT NULL,
  payload_json jsonb NOT NULL,
  status varchar(25) NOT NULL DEFAULT 'PENDING',
  lease_owner_id varchar(80) NULL,
  lease_expires_at timestamptz NULL,
  retry_count int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  idempotency_key varchar(255) NOT NULL,
  correlation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_ioe_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_ioe_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_ioe_idemp UNIQUE (tenant_id, idempotency_key),
  CONSTRAINT chk_ioe_lane CHECK (lane IN ('REALTIME_CRITICAL', 'STANDARD_INTERACTIVE', 'HEAVY_BATCH_BACKFILL')),
  CONSTRAINT chk_ioe_status CHECK (
    status IN ('PENDING', 'LEASED', 'PUBLISHED', 'RETRY_WAITING', 'DEAD_LETTERED', 'SCRUBBED_ERASED', 'CANCELLED_BY_DR_GATE')
  ),
  CONSTRAINT chk_ioe_counts CHECK (retry_count >= 0 AND row_version > 0)
);

CREATE INDEX idx_ioe_poll_lane
  ON public.internal_outbox_events (lane, status, next_attempt_at)
  WHERE status IN ('PENDING', 'RETRY_WAITING', 'LEASED');

-- [39/60] M23.Internal_Dead_Letter_Queue — @adr004-group: GROUP_B_GOV @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.internal_dead_letter_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  outbox_event_id uuid NOT NULL,
  lane varchar(30) NOT NULL,
  event_type varchar(100) NOT NULL,
  payload_redacted_json jsonb NOT NULL,
  failure_reason_code varchar(80) NOT NULL,
  failure_detail_redacted text NULL,
  retry_count int NOT NULL,
  failed_at timestamptz NOT NULL DEFAULT now(),
  status varchar(25) NOT NULL,
  resolved_by uuid NULL,
  resolved_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_idlq_outbox FOREIGN KEY (tenant_id, outbox_event_id) REFERENCES public.internal_outbox_events (tenant_id, id),
  CONSTRAINT uq_idlq_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_idlq_outbox_event UNIQUE (tenant_id, outbox_event_id),
  CONSTRAINT chk_idlq_lane CHECK (lane IN ('REALTIME_CRITICAL', 'STANDARD_INTERACTIVE', 'HEAVY_BATCH_BACKFILL')),
  CONSTRAINT chk_idlq_status CHECK (status IN ('OPEN', 'REPLAY_SCHEDULED', 'RESOLVED', 'SCRUBBED_ERASED')),
  CONSTRAINT chk_idlq_counts CHECK (retry_count >= 0 AND row_version > 0)
);

-- [40/60] M23.Audit_Logs — @adr004-group: GROUP_C @module: M23 @sl00-runtime: ACTIVE
-- Declarative Monthly RANGE Partitioning on occurred_at (ADR-010 §5, SL00 §4.3)
CREATE TABLE public.audit_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  actor_id uuid NOT NULL,
  actor_type varchar(30) NOT NULL,
  impersonator_or_breakglass_id uuid NULL,
  delegated_from_id uuid NULL,
  action varchar(80) NOT NULL,
  target_type varchar(50) NOT NULL,
  target_id uuid NULL,
  before_redacted jsonb NULL,
  after_redacted jsonb NULL,
  reason text NULL,
  client_ip_masked varchar(64) NULL,
  active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}',
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  PRIMARY KEY (tenant_id, occurred_at, id),
  CONSTRAINT fk_audit_logs_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT chk_audit_logs_actor_type CHECK (actor_type IN ('USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT', 'SYSTEM'))
) PARTITION BY RANGE (occurred_at);

CREATE INDEX idx_audit_logs_target
  ON public.audit_logs (tenant_id, occurred_at DESC, target_type, target_id);

CREATE INDEX idx_audit_logs_correlation
  ON public.audit_logs (tenant_id, correlation_id);

CREATE OR REPLACE FUNCTION public.ensure_audit_logs_monthly_partition(p_target_month date)
RETURNS text
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_start date := date_trunc('month', p_target_month)::date;
  v_end date := (date_trunc('month', p_target_month) + interval '1 month')::date;
  v_part_name text := format('audit_logs_%s', to_char(v_start, 'YYYY_MM'));
BEGIN
  IF to_regclass(format('public.%I', v_part_name)) IS NULL THEN
    EXECUTE format(
      'CREATE TABLE public.%I PARTITION OF public.audit_logs FOR VALUES FROM (%L) TO (%L)',
      v_part_name,
      (v_start::timestamp AT TIME ZONE 'UTC'),
      (v_end::timestamp AT TIME ZONE 'UTC')
    );
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_part_name);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', v_part_name);
    EXECUTE format(
      'REVOKE ALL ON TABLE public.%I FROM PUBLIC, app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role',
      v_part_name
    );
  END IF;
  RETURN v_part_name;
END;
$$;

-- Provision 24 monthly partitions (2026-01 through 2027-12) covering SL00 bootstrap + Hot Tier window
DO $$
DECLARE
  v_month date := DATE '2026-01-01';
BEGIN
  WHILE v_month <= DATE '2027-12-01' LOOP
    PERFORM public.ensure_audit_logs_monthly_partition(v_month);
    v_month := (v_month + interval '1 month')::date;
  END LOOP;
END
$$;

CREATE TRIGGER trg_audit_logs_append_only
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- [41/60] M23.Backup_Drill_Logs — @adr004-group: GROUP_C @module: M23 @sl00-runtime: ACTIVE
CREATE TABLE public.backup_drill_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  restore_run_id uuid NOT NULL,
  drill_type varchar(30) NOT NULL,
  backup_point_in_time timestamptz NOT NULL,
  rpo_measured_seconds int NOT NULL,
  rto_measured_seconds int NOT NULL,
  m14_reconciliation_passed boolean NOT NULL,
  m20_gate_status varchar(20) NOT NULL,
  pending_reapply_count int NOT NULL,
  hmac_keys_verified boolean NOT NULL,
  finance_count_reconcile_passed boolean NOT NULL,
  smoke_test_passed boolean NOT NULL,
  executed_by uuid NOT NULL,
  approved_reopen_by uuid NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_bdl_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_bdl_restore_run UNIQUE (tenant_id, restore_run_id),
  CONSTRAINT chk_bdl_drill_type CHECK (drill_type IN ('QUARTERLY_DRILL', 'REAL_INCIDENT_RECOVERY')),
  CONSTRAINT chk_bdl_gate_status CHECK (m20_gate_status IN ('PASSED', 'BLOCKED')),
  CONSTRAINT chk_bdl_non_negative CHECK (rpo_measured_seconds >= 0 AND rto_measured_seconds >= 0 AND pending_reapply_count >= 0)
);

CREATE TRIGGER trg_backup_drill_logs_append_only
  BEFORE UPDATE OR DELETE ON public.backup_drill_logs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();
