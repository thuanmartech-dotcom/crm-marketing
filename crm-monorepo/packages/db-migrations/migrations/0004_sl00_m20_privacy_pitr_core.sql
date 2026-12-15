-- ============================================================================
-- Migration: 0004_sl00_m20_privacy_pitr_core.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:     12 DDL tables for M20 (11 Runtime-Active + 1 Dormant:
--            Placeholder_Vault locked OFF until SL07A per GM-07).
--            Includes hmac_key_version varchar(30) NOT NULL on all 5 M20 tables
--            (ADR-007:26) and PITR #1-#4 tables. Logical UUIDs to M01/M03/M19
--            deferred for physical FKs at SL02.
-- Authority: M20 §4.2, ADR-002, ADR-004, ADR-006, ADR-007, ADR-008, SL00 §4.2-4.3
-- ============================================================================

-- [42/60] M20.Retention_Policies — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.retention_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  data_domain varchar(50) NOT NULL,
  retention_days int NOT NULL,
  expiry_action varchar(30) NOT NULL,
  legal_basis text NOT NULL,
  owner_user_id uuid NOT NULL,
  version_no int NOT NULL,
  status varchar(20) NOT NULL,
  approved_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_retention_policies_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_retention_policies_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_retention_policies_approver FOREIGN KEY (tenant_id, approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_retention_policies_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_retention_policies_domain_ver UNIQUE (tenant_id, data_domain, version_no),
  CONSTRAINT chk_retention_policies_domain CHECK (
    data_domain IN (
      'INACTIVE_LEAD', 'CALL_RECORDING', 'GPS_LOCATION', 'RAW_WEBHOOK_PAYLOAD',
      'SECURITY_AUDIT_LOG', 'CONTRACT_ACCOUNTING', 'PARTNER_DATASET', 'HRM_RECORD',
      'WORK_TASK_ARTIFACTS', 'MERGE_UNDO_SNAPSHOT', 'INTERNAL_OUTBOX_DLQ'
    )
  ),
  CONSTRAINT chk_retention_policies_days CHECK (retention_days > 0 AND version_no > 0 AND row_version > 0),
  CONSTRAINT chk_retention_policies_action CHECK (expiry_action IN ('ANONYMIZE', 'HARD_DELETE', 'ARCHIVE_RESTRICTED')),
  CONSTRAINT chk_retention_policies_status CHECK (status IN ('DRAFT', 'REVIEWED', 'ACTIVE', 'SUPERSEDED'))
);

-- [43/60] M20.Legal_Deadline_Policies — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.legal_deadline_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  policy_code varchar(60) NOT NULL,
  obligation_category varchar(30) NOT NULL,
  request_or_incident_type varchar(40) NOT NULL,
  data_role varchar(20) NOT NULL,
  exact_legal_source text NOT NULL,
  trigger_timestamp_field varchar(40) NOT NULL,
  response_sla_value int NOT NULL,
  action_sla_value int NOT NULL,
  time_unit varchar(20) NOT NULL,
  timezone varchar(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  max_extension_value int NULL,
  status varchar(20) NOT NULL,
  owner_user_id uuid NOT NULL,
  approved_by uuid NULL,
  version_no int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_ldp_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_ldp_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_ldp_approver FOREIGN KEY (tenant_id, approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_ldp_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_ldp_code_ver UNIQUE (tenant_id, policy_code, version_no),
  CONSTRAINT chk_ldp_category CHECK (obligation_category IN ('PRIVACY_REQUEST', 'DATA_INCIDENT')),
  CONSTRAINT chk_ldp_data_role CHECK (data_role IN ('CONTROLLER', 'PROCESSOR')),
  CONSTRAINT chk_ldp_trigger CHECK (trigger_timestamp_field IN ('valid_request_received_at', 'awareness_at')),
  CONSTRAINT chk_ldp_unit CHECK (time_unit IN ('HOURS', 'BUSINESS_DAYS', 'CALENDAR_DAYS')),
  CONSTRAINT chk_ldp_status CHECK (status IN ('DRAFT', 'REVIEWED', 'ACTIVE', 'SUPERSEDED')),
  CONSTRAINT chk_ldp_positive CHECK (response_sla_value > 0 AND action_sla_value > 0 AND version_no > 0 AND row_version > 0)
);

-- [44/60] M20.Processing_Records — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.processing_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  purpose_code varchar(80) NOT NULL,
  title varchar(255) NOT NULL,
  data_role varchar(20) NOT NULL,
  legal_basis varchar(40) NOT NULL,
  data_classes jsonb NOT NULL DEFAULT '[]'::jsonb,
  collection_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  recipients_or_vendors jsonb NOT NULL DEFAULT '[]'::jsonb,
  processing_region varchar(60) NOT NULL,
  dpa_contract_ref uuid NULL,
  retention_policy_id uuid NULL,
  owner_user_id uuid NOT NULL,
  version_no int NOT NULL,
  status varchar(20) NOT NULL,
  approved_by uuid NULL,
  effective_from timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_pr_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_pr_retention FOREIGN KEY (tenant_id, retention_policy_id) REFERENCES public.retention_policies (tenant_id, id),
  CONSTRAINT fk_pr_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_pr_approver FOREIGN KEY (tenant_id, approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_pr_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_pr_scope_purpose_ver UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, purpose_code, version_no),
  CONSTRAINT chk_pr_data_role CHECK (data_role IN ('CONTROLLER', 'PROCESSOR')),
  CONSTRAINT chk_pr_status CHECK (status IN ('DRAFT', 'REVIEWED', 'ACTIVE', 'SUSPENDED', 'SUPERSEDED')),
  CONSTRAINT chk_pr_processor_dpa CHECK (
    NOT (data_role = 'PROCESSOR' AND status = 'ACTIVE') OR (workspace_id IS NOT NULL AND dpa_contract_ref IS NOT NULL)
  ),
  CONSTRAINT chk_pr_ver CHECK (version_no > 0 AND row_version > 0)
);

-- [45/60] M20.Vendor_Data_Flows — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.vendor_data_flows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  vendor_code varchar(50) NOT NULL,
  vendor_name varchar(255) NOT NULL,
  feature_code varchar(60) NOT NULL,
  processing_record_id uuid NOT NULL,
  allowed_data_classes jsonb NOT NULL DEFAULT '[]'::jsonb,
  prohibited_data_classes jsonb NOT NULL DEFAULT '[]'::jsonb,
  processing_region varchar(60) NOT NULL,
  subprocessors jsonb NULL,
  training_opt_out boolean NOT NULL DEFAULT false,
  zero_data_retention boolean NOT NULL DEFAULT false,
  vendor_log_retention_days int NOT NULL DEFAULT 0,
  cross_border_basis text NULL,
  dpa_signed_ref text NULL,
  fallback_manual_mode text NOT NULL,
  version_no int NOT NULL,
  status varchar(20) NOT NULL,
  approved_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_vdf_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_vdf_processing_record FOREIGN KEY (tenant_id, processing_record_id)
    REFERENCES public.processing_records (tenant_id, id),
  CONSTRAINT fk_vdf_approver FOREIGN KEY (tenant_id, approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_vdf_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_vdf_scope_vendor_ver UNIQUE NULLS NOT DISTINCT (tenant_id, workspace_id, vendor_code, feature_code, version_no),
  CONSTRAINT chk_vdf_status CHECK (status IN ('DRAFT', 'REVIEWED', 'APPROVED', 'SUSPENDED', 'SUPERSEDED')),
  CONSTRAINT chk_vdf_positive CHECK (vendor_log_retention_days >= 0 AND version_no > 0 AND row_version > 0)
);

-- [46/60] M20.Legal_Holds — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE (PITR #4)
CREATE TABLE public.legal_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  hold_code varchar(40) NOT NULL,
  target_scope_type varchar(30) NOT NULL,
  target_id uuid NOT NULL,
  hold_reason text NOT NULL,
  legal_basis text NOT NULL,
  status varchar(20) NOT NULL,
  authority_user_id uuid NOT NULL,
  review_due_at timestamptz NOT NULL,
  released_at timestamptz NULL,
  released_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_legal_holds_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_legal_holds_authority FOREIGN KEY (tenant_id, authority_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_legal_holds_released_by FOREIGN KEY (tenant_id, released_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_legal_holds_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_legal_holds_code UNIQUE (tenant_id, hold_code),
  CONSTRAINT chk_legal_holds_status CHECK (status IN ('ACTIVE', 'RELEASED')),
  CONSTRAINT chk_legal_holds_review_due CHECK (review_due_at > created_at),
  CONSTRAINT chk_legal_holds_row_version CHECK (row_version > 0)
);

-- [47/60] M20.Privacy_Requests — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.privacy_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  request_code varchar(40) NOT NULL,
  scope_tenant_wide boolean NOT NULL DEFAULT false,
  subject_type varchar(20) NOT NULL,
  subject_id uuid NULL,
  endpoint_lookup_hash char(64) NOT NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: endpoint_lookup_hmac_key version
  request_type varchar(30) NOT NULL,
  data_role varchar(20) NOT NULL,
  status varchar(40) NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  valid_request_received_at timestamptz NULL,
  verified_at timestamptz NULL,
  verified_by uuid NULL,
  erasure_approved_by uuid NULL,
  verification_evidence_ref text NULL,
  legal_policy_version_id uuid NULL,
  response_due_at timestamptz NULL,
  action_due_at timestamptz NULL,
  extension_reason text NULL,
  extension_notice_evidence_ref text NULL,
  legal_refusal_basis text NULL,
  owner_user_id uuid NOT NULL,
  resolution_summary text NULL,
  retained_legal_hold_reason text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_priv_req_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_priv_req_ldp FOREIGN KEY (tenant_id, legal_policy_version_id) REFERENCES public.legal_deadline_policies (tenant_id, id),
  CONSTRAINT fk_priv_req_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_priv_req_verified_by FOREIGN KEY (tenant_id, verified_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_priv_req_erasure_approver FOREIGN KEY (tenant_id, erasure_approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_priv_req_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_priv_req_code UNIQUE (tenant_id, request_code),
  CONSTRAINT chk_priv_req_subject_type CHECK (subject_type IN ('CONTACT', 'EMPLOYEE', 'PARTNER_BUYER', 'UNKNOWN')),
  CONSTRAINT chk_priv_req_type CHECK (request_type IN ('ACCESS', 'RECTIFY', 'ERASE', 'RESTRICT', 'WITHDRAW_CONSENT')),
  CONSTRAINT chk_priv_req_data_role CHECK (data_role IN ('CONTROLLER', 'PROCESSOR')),
  CONSTRAINT chk_priv_req_status CHECK (
    status IN (
      'RECEIVED', 'VALIDATING_IDENTITY', 'IN_PROGRESS', 'EXTENDED_WITH_NOTICE',
      'COMPLETED', 'PARTIALLY_COMPLETED_LEGAL_HOLD', 'REFUSED_BY_LAW', 'REJECTED_UNVERIFIED'
    )
  ),
  CONSTRAINT chk_priv_req_verified CHECK (verified_at IS NULL OR valid_request_received_at IS NOT NULL),
  CONSTRAINT chk_priv_req_row_version CHECK (row_version > 0)
);

-- [48/60] M20.Data_Incidents — @adr004-group: GROUP_B_GOV @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.data_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  incident_code varchar(40) NOT NULL,
  severity varchar(10) NOT NULL,
  status varchar(30) NOT NULL,
  detected_at timestamptz NOT NULL,
  awareness_at timestamptz NOT NULL,
  confirmed_at timestamptz NULL,
  legal_policy_version_id uuid NULL,
  affected_data_classes jsonb NOT NULL DEFAULT '[]'::jsonb,
  estimated_subjects_count int NULL,
  containment_actions jsonb NULL,
  evidence_hold_id uuid NULL,
  notification_due_at timestamptz NULL,
  owner_user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_di_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_di_ldp FOREIGN KEY (tenant_id, legal_policy_version_id) REFERENCES public.legal_deadline_policies (tenant_id, id),
  CONSTRAINT fk_di_hold FOREIGN KEY (tenant_id, evidence_hold_id) REFERENCES public.legal_holds (tenant_id, id),
  CONSTRAINT fk_di_owner FOREIGN KEY (tenant_id, owner_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_di_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_di_code UNIQUE (tenant_id, incident_code),
  CONSTRAINT chk_di_severity CHECK (severity IN ('S1', 'S2', 'S3')),
  CONSTRAINT chk_di_status CHECK (status IN ('DETECTED', 'CONTAINED_ASSESSING', 'CONFIRMED', 'NOTIFIED', 'CLOSED')),
  CONSTRAINT chk_di_awareness CHECK (awareness_at >= detected_at),
  CONSTRAINT chk_di_row_version CHECK (row_version > 0)
);

-- [49/60] M20.Consent_Logs — @adr004-group: GROUP_C @module: M20 @sl00-runtime: ACTIVE (PITR #3)
CREATE TABLE public.consent_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  contact_id uuid NULL, -- Logical UUID reference to M01.Contacts (deferred FK at SL02)
  contact_point_id uuid NULL, -- Logical UUID reference to M01.Contact_Points (deferred FK at SL02)
  source_channel_identity_id uuid NULL, -- Logical UUID reference (deferred FK at SL02)
  origin_contact_id uuid NULL,
  channel varchar(30) NOT NULL,
  endpoint_lookup_hash char(64) NOT NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: endpoint_lookup_hmac_key version
  endpoint_masked varchar(120) NULL,
  purpose_code varchar(80) NOT NULL,
  action varchar(20) NOT NULL,
  legal_basis varchar(40) NOT NULL,
  policy_version varchar(50) NOT NULL,
  source varchar(50) NOT NULL,
  evidence_asset_id uuid NULL, -- Logical UUID reference to M23.Assets (deferred DDL at SL02)
  evidence_null_reason varchar(80) NULL,
  actor_type varchar(20) NOT NULL,
  idempotency_key varchar(255) NOT NULL,
  supersedes_id uuid NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_consent_logs_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_consent_logs_supersedes FOREIGN KEY (tenant_id, workspace_id, supersedes_id)
    REFERENCES public.consent_logs (tenant_id, workspace_id, id),
  CONSTRAINT uq_consent_logs_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_consent_logs_idemp UNIQUE (tenant_id, idempotency_key),
  CONSTRAINT chk_consent_logs_channel CHECK (
    channel IN ('EMAIL', 'SMS', 'ZALO', 'FACEBOOK', 'TIKTOK', 'TELEGRAM', 'VOICE_CALL', 'WEBHOOK')
  ),
  CONSTRAINT chk_consent_logs_action CHECK (action IN ('GRANT', 'REVOKE', 'EXPIRE')),
  CONSTRAINT chk_consent_logs_evidence CHECK (evidence_asset_id IS NOT NULL OR evidence_null_reason IS NOT NULL),
  CONSTRAINT chk_consent_logs_contact CHECK (contact_id IS NOT NULL OR source = 'SYSTEM_WEBHOOK')
);

CREATE INDEX idx_consent_logs_contact_lookup
  ON public.consent_logs (tenant_id, contact_id, purpose_code, channel, occurred_at DESC);

CREATE INDEX idx_consent_logs_endpoint_lookup
  ON public.consent_logs (tenant_id, workspace_id, channel, hmac_key_version, endpoint_lookup_hash, purpose_code, occurred_at DESC);

CREATE TRIGGER trg_consent_logs_append_only
  BEFORE UPDATE OR DELETE ON public.consent_logs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- [50/60] M20.Consent_State — @adr004-group: GROUP_A @module: M20 @sl00-runtime: ACTIVE
CREATE TABLE public.consent_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  contact_id uuid NULL, -- Logical UUID reference to M01.Contacts (deferred FK at SL02)
  contact_point_id uuid NULL,
  channel varchar(30) NOT NULL,
  endpoint_lookup_hash char(64) NOT NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: endpoint_lookup_hmac_key version
  purpose_code varchar(80) NOT NULL,
  status varchar(20) NOT NULL,
  last_log_id uuid NOT NULL,
  policy_version varchar(50) NOT NULL,
  effective_occurred_at timestamptz NOT NULL,
  state_version bigint NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_consent_state_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_consent_state_last_log FOREIGN KEY (tenant_id, workspace_id, last_log_id)
    REFERENCES public.consent_logs (tenant_id, workspace_id, id),
  CONSTRAINT uq_consent_state_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_consent_state_endpoint UNIQUE (
    tenant_id, workspace_id, channel, hmac_key_version, endpoint_lookup_hash, purpose_code
  ),
  CONSTRAINT chk_consent_state_channel CHECK (
    channel IN ('EMAIL', 'SMS', 'ZALO', 'FACEBOOK', 'TIKTOK', 'TELEGRAM', 'VOICE_CALL', 'WEBHOOK')
  ),
  CONSTRAINT chk_consent_state_status CHECK (status IN ('GRANTED', 'REVOKED', 'EXPIRED', 'UNKNOWN')),
  CONSTRAINT chk_consent_state_versions CHECK (state_version > 0 AND row_version > 0)
);

-- [51/60] M20.Endpoint_Suppressions — @adr004-group: GROUP_A @module: M20 @sl00-runtime: ACTIVE (PITR #2)
CREATE TABLE public.endpoint_suppressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  channel varchar(30) NOT NULL,
  endpoint_lookup_hash char(64) NOT NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: endpoint_lookup_hmac_key version
  endpoint_masked varchar(120) NULL,
  scope_tenant_wide boolean NOT NULL DEFAULT false,
  parent_suppression_group_id uuid NULL,
  contact_point_id uuid NULL, -- Logical UUID reference to M01.Contact_Points (deferred FK at SL02)
  connection_id uuid NULL, -- Logical UUID reference to M19.Channel_Connections (deferred FK at SL02)
  message_id uuid NULL, -- Logical UUID reference to M03.Messages (deferred FK at SL02)
  sender_scope varchar(60) NULL,
  purpose_scope jsonb NOT NULL DEFAULT '["ALL"]'::jsonb,
  reason_code varchar(40) NOT NULL,
  source varchar(40) NOT NULL,
  source_event_id text NULL,
  evidence_ref text NULL,
  status varchar(30) NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  effective_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NULL,
  released_at timestamptz NULL,
  released_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_es_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_es_released_by FOREIGN KEY (tenant_id, released_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_es_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_es_channel CHECK (
    channel IN ('EMAIL', 'SMS', 'ZALO', 'FACEBOOK', 'TIKTOK', 'TELEGRAM', 'VOICE_CALL', 'WEBHOOK')
  ),
  CONSTRAINT chk_es_reason CHECK (
    reason_code IN (
      'UNSUBSCRIBE', 'CONSENT_REVOKED', 'HARD_BOUNCE', 'SOFT_BOUNCE_COOLDOWN',
      'SPAM_COMPLAINT', 'REFUSED_CALLBACK', 'MANUAL_DNC'
    )
  ),
  CONSTRAINT chk_es_status CHECK (status IN ('ACTIVE', 'RELEASED_BY_VERIFIED_PROOF')),
  CONSTRAINT chk_es_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_es_lookup
  ON public.endpoint_suppressions (tenant_id, workspace_id, channel, hmac_key_version, endpoint_lookup_hash, status);

CREATE INDEX idx_es_parent_group
  ON public.endpoint_suppressions (tenant_id, parent_suppression_group_id)
  WHERE parent_suppression_group_id IS NOT NULL;

-- [52/60] M20.Deletion_Ledger — @adr004-group: GROUP_C @module: M20 @sl00-runtime: ACTIVE (PITR #1)
CREATE TABLE public.deletion_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  privacy_request_id uuid NULL,
  retention_policy_id uuid NULL,
  scope_tenant_wide boolean NOT NULL DEFAULT false,
  subject_hmac_sha256 char(64) NOT NULL, -- Hashed via deletion_ledger_hmac_key
  endpoint_hmac_hashes jsonb NOT NULL DEFAULT '[]'::jsonb,
  erased_scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  retained_legal_hold_scopes jsonb NULL,
  hmac_key_version varchar(30) NOT NULL, -- ADR-007: deletion_ledger_hmac_key version
  executed_by uuid NOT NULL,
  executed_at timestamptz NOT NULL DEFAULT now(),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_dl_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_dl_privacy_req FOREIGN KEY (tenant_id, privacy_request_id) REFERENCES public.privacy_requests (tenant_id, id),
  CONSTRAINT fk_dl_retention FOREIGN KEY (tenant_id, retention_policy_id) REFERENCES public.retention_policies (tenant_id, id),
  CONSTRAINT fk_dl_executor FOREIGN KEY (tenant_id, executed_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT chk_dl_scope_ws CHECK (
    (scope_tenant_wide = true AND workspace_id IS NULL)
    OR (scope_tenant_wide = false AND workspace_id IS NOT NULL)
  )
);

CREATE INDEX idx_dl_subject_hmac
  ON public.deletion_ledger (tenant_id, hmac_key_version, subject_hmac_sha256);

CREATE TRIGGER trg_deletion_ledger_append_only
  BEFORE UPDATE OR DELETE ON public.deletion_ledger
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- [53/60] M20.Placeholder_Vault — @adr004-group: GROUP_A @module: M20 @sl00-runtime: DORMANT (Locked OFF until SL07A)
CREATE TABLE public.placeholder_vault (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  vendor_flow_id uuid NOT NULL,
  session_correlation_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  source_resource_type varchar(40) NOT NULL,
  source_resource_id uuid NOT NULL,
  placeholder_token varchar(40) NOT NULL,
  original_value_encrypted bytea NOT NULL,
  data_class varchar(30) NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_pv_ws FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_pv_vendor_flow FOREIGN KEY (tenant_id, vendor_flow_id) REFERENCES public.vendor_data_flows (tenant_id, id),
  CONSTRAINT fk_pv_actor FOREIGN KEY (tenant_id, actor_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_pv_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_pv_session_token UNIQUE (tenant_id, workspace_id, session_correlation_id, placeholder_token),
  CONSTRAINT chk_pv_row_version CHECK (row_version > 0)
);
