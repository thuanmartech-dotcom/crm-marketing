-- ============================================================================
-- Migration: 0006_sl00_rls_grants_and_gm08_seed.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:
--   1. ENABLE + FORCE ROW LEVEL SECURITY + fail-closed 6-GUC policies on
--      ALL 60/60 SL00 tables (including B-Gov workspace_type IN ('AGENCY','SYSTEM')
--      lock, Users Membership RLS, 2-way Contract_Workspace_Grants RLS,
--      Deletion_Ledger scope_tenant_wide RLS, Internal_Notifications recipient RLS).
--   2. Explicit role privileges & REVOKE UPDATE, DELETE on ALL 7 Nhóm C tables
--      for ALL 4 runtime roles.
--   3. Reusable INV-27 Multi-Subject PII Erasure trigger guard function.
--   4. Idempotent GM-08 bootstrap seed (1 Legal Entity, 2 Branches HCM/HN,
--      SOLO_PILOT, TEAM >= 3 approvers, Break-Glass <= 240p, hmac_key_version='v1',
--      System_Calendars = DRAFT Fail-Closed [GAP-16], open policies = DRAFT,
--      ALL SL01..SL11 Feature_Flag_Configs = OFF [RV20]).
-- Authority: ADR-002, ADR-003, ADR-004, ADR-007, ADR-010, SL00 §2.3 & §4.3, GM-08
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Section A: ENABLE + FORCE ROW LEVEL SECURITY on ALL 60/60 SL00 Tables
-- ----------------------------------------------------------------------------

-- M14 (26 tables)
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.principals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.principals FORCE ROW LEVEL SECURITY;
ALTER TABLE public.legal_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_entities FORCE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches FORCE ROW LEVEL SECURITY;
ALTER TABLE public.business_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_lines FORCE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands FORCE ROW LEVEL SECURITY;
ALTER TABLE public.business_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_units FORCE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces FORCE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;
ALTER TABLE public.service_principals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_principals FORCE ROW LEVEL SECURITY;
ALTER TABLE public.principal_permission_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.principal_permission_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams FORCE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE public.role_bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_bindings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.entity_team_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entity_team_grants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.break_glass_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.break_glass_grants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.delegations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delegations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_account_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_account_links FORCE ROW LEVEL SECURITY;
ALTER TABLE public.contract_workspace_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contract_workspace_grants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.portal_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_clients FORCE ROW LEVEL SECURITY;
ALTER TABLE public.offboarding_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offboarding_cases FORCE ROW LEVEL SECURITY;
ALTER TABLE public.offboarding_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offboarding_checklist_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.legal_hold_scope_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_hold_scope_registry FORCE ROW LEVEL SECURITY;
ALTER TABLE public.security_revocation_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_revocation_ledger FORCE ROW LEVEL SECURITY;

-- M23 (15 tables)
ALTER TABLE public.system_calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_calendars FORCE ROW LEVEL SECURITY;
ALTER TABLE public.policy_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_definitions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.approval_matrix_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_matrix_rules FORCE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.approval_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_decisions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.auth_session_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_session_policies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.break_glass_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.break_glass_requests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.security_anomaly_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_anomaly_alerts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flag_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flag_configs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.internal_outbox_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_outbox_events FORCE ROW LEVEL SECURITY;
ALTER TABLE public.internal_dead_letter_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_dead_letter_queue FORCE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.backup_drill_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_drill_logs FORCE ROW LEVEL SECURITY;

-- M20 (12 tables)
ALTER TABLE public.retention_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retention_policies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.legal_deadline_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_deadline_policies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.processing_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processing_records FORCE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_data_flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_data_flows FORCE ROW LEVEL SECURITY;
ALTER TABLE public.legal_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_holds FORCE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_requests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.data_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_incidents FORCE ROW LEVEL SECURITY;
ALTER TABLE public.consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.consent_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_state FORCE ROW LEVEL SECURITY;
ALTER TABLE public.endpoint_suppressions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.endpoint_suppressions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.deletion_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deletion_ledger FORCE ROW LEVEL SECURITY;
ALTER TABLE public.placeholder_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placeholder_vault FORCE ROW LEVEL SECURITY;

-- M19 (3 tables) + M24 (4 tables)
ALTER TABLE public.channel_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_connections FORCE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_intents FORCE ROW LEVEL SECURITY;
ALTER TABLE public.send_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.send_attempts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.permission_cache_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permission_cache_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.queue_lane_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_lane_configs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.read_model_projections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.read_model_projections FORCE ROW LEVEL SECURITY;
ALTER TABLE public.internal_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_notifications FORCE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Section B: Fail-Closed 6-GUC RLS Policies (ADR-002, ADR-004, OC03)
-- Every policy evaluates nullif(current_setting('app.current_tenant_id', true), '')::uuid
-- via public.app_current_tenant_id() -> NULL fails closed with 0 rows.
-- ----------------------------------------------------------------------------

-- B.1 Nhóm A — Standard Scoped Business Entities (15 tables)
CREATE POLICY rls_teams_scope ON public.teams
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_memberships_scope ON public.memberships
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_role_bindings_scope ON public.role_bindings
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_entity_team_grants_scope ON public.entity_team_grants
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_break_glass_grants_scope ON public.break_glass_grants
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_delegations_scope ON public.delegations
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_workspace_account_links_scope ON public.workspace_account_links
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_portal_clients_scope ON public.portal_clients
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_offboarding_checklist_items_scope ON public.offboarding_checklist_items
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_approval_requests_scope ON public.approval_requests
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_consent_state_scope ON public.consent_state
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_endpoint_suppressions_scope ON public.endpoint_suppressions
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_channel_connections_scope ON public.channel_connections
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_outbound_intents_scope ON public.outbound_intents
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_read_model_projections_scope ON public.read_model_projections
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

-- B.2 Nhóm A — Special Scoped Entities (2 tables: Contract_Workspace_Grants 2-way SELECT, Placeholder_Vault AGENCY/SYSTEM only)
CREATE POLICY rls_contract_workspace_grants_select ON public.contract_workspace_grants
  FOR SELECT
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      workspace_id = public.app_current_workspace_id()
      OR (
        client_workspace_id = public.app_current_workspace_id()
        AND revoked_at IS NULL
        AND now() BETWEEN valid_from AND coalesce(valid_until, 'infinity'::timestamptz)
      )
    )
  );

CREATE POLICY rls_contract_workspace_grants_write ON public.contract_workspace_grants
  FOR ALL
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND workspace_id = public.app_current_workspace_id()
    AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND workspace_id = public.app_current_workspace_id()
    AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')
  );

CREATE POLICY rls_placeholder_vault_scope ON public.placeholder_vault
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND workspace_id = public.app_current_workspace_id()
    AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND workspace_id = public.app_current_workspace_id()
    AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')
  );

-- B.3 Nhóm B-Catalog (7 tables: AGENCY + CLIENT read tenant-wide NULL rows; AGENCY/SYSTEM write)
CREATE POLICY rls_legal_entities_select ON public.legal_entities
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_legal_entities_write ON public.legal_entities
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_branches_select ON public.branches
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_branches_write ON public.branches
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_business_lines_select ON public.business_lines
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_business_lines_write ON public.business_lines
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_brands_select ON public.brands
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_brands_write ON public.brands
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_business_units_select ON public.business_units
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_business_units_write ON public.business_units
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_departments_select ON public.departments
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_departments_write ON public.departments
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_system_calendars_select ON public.system_calendars
  FOR SELECT
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND (workspace_id IS NULL OR workspace_id = public.app_current_workspace_id()));
CREATE POLICY rls_system_calendars_write ON public.system_calendars
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

-- B.4 Nhóm B-Governance-Sensitive (29 tables — strictly locks workspace_id IS NULL to workspace_type IN ('AGENCY', 'SYSTEM'))
CREATE POLICY rls_tenants_gov ON public.tenants
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_workspaces_select ON public.workspaces
  FOR SELECT
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM') OR id = public.app_current_workspace_id())
  );
CREATE POLICY rls_workspaces_write ON public.workspaces
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_principals_gov ON public.principals
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      (workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id())
      OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
      OR id = public.app_current_principal_id()
    )
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')
  );

-- Users: Membership RLS (ADR-002, M14#L574, M21-F13) blocks PORTAL_CLIENT from reading Agency Users
CREATE POLICY rls_users_membership_select ON public.users
  FOR SELECT
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      current_setting('app.current_workspace_type', true) = 'SYSTEM'
      OR id = public.app_current_principal_id()
      OR (
        current_setting('app.current_workspace_type', true) = 'AGENCY'
        AND EXISTS (
          SELECT 1
          FROM public.memberships m
          WHERE m.tenant_id = users.tenant_id
            AND m.workspace_id = public.app_current_workspace_id()
            AND m.principal_id = users.id
            AND m.status = 'ACTIVE'
        )
      )
    )
  );

CREATE POLICY rls_users_gov_write ON public.users
  FOR ALL
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_service_principals_gov ON public.service_principals
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      (workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id())
      OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
    )
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_principal_permission_versions_gov ON public.principal_permission_versions
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM') OR principal_id = public.app_current_principal_id())
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_roles_gov ON public.roles
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_offboarding_cases_gov ON public.offboarding_cases
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_legal_hold_scope_registry_gov ON public.legal_hold_scope_registry
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_policy_definitions_gov ON public.policy_definitions
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_policy_versions_gov ON public.policy_versions
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_approval_matrix_rules_gov ON public.approval_matrix_rules
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_auth_session_policies_gov ON public.auth_session_policies
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_user_sessions_gov ON public.user_sessions
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_break_glass_requests_gov ON public.break_glass_requests
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_security_anomaly_alerts_gov ON public.security_anomaly_alerts
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_feature_flag_configs_gov ON public.feature_flag_configs
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_internal_outbox_events_gov ON public.internal_outbox_events
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  );

CREATE POLICY rls_internal_dead_letter_queue_gov ON public.internal_dead_letter_queue
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_retention_policies_gov ON public.retention_policies
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_legal_deadline_policies_gov ON public.legal_deadline_policies
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_processing_records_gov ON public.processing_records
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_vendor_data_flows_gov ON public.vendor_data_flows
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_legal_holds_gov ON public.legal_holds
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_privacy_requests_gov ON public.privacy_requests
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_data_incidents_gov ON public.data_incidents
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_permission_cache_versions_gov ON public.permission_cache_versions
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_queue_lane_configs_gov ON public.queue_lane_configs
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_internal_notifications_gov ON public.internal_notifications
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      (current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM') AND public.app_current_acting_mode() = 'SYSTEM_WORKER')
      OR (
        recipient_id = public.app_current_principal_id()
        AND (
          (workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id())
          OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
        )
      )
    )
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  );

-- B.5 Nhóm C — Append-Only Immutable Ledgers (7 tables)
CREATE POLICY rls_security_revocation_ledger_c ON public.security_revocation_ledger
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_approval_decisions_c ON public.approval_decisions
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_audit_logs_c ON public.audit_logs
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  );

CREATE POLICY rls_backup_drill_logs_c ON public.backup_drill_logs
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND ((workspace_id IS NOT NULL AND workspace_id = public.app_current_workspace_id()) OR (workspace_id IS NULL AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM')))
  )
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'));

CREATE POLICY rls_consent_logs_c ON public.consent_logs
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

CREATE POLICY rls_deletion_ledger_c ON public.deletion_ledger
  USING (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      (scope_tenant_wide = false AND workspace_id = public.app_current_workspace_id())
      OR (scope_tenant_wide = true AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
    )
  )
  WITH CHECK (
    tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
      (scope_tenant_wide = false AND workspace_id = public.app_current_workspace_id())
      OR (scope_tenant_wide = true AND current_setting('app.current_workspace_type', true) IN ('AGENCY', 'SYSTEM'))
    )
  );

CREATE POLICY rls_send_attempts_c ON public.send_attempts
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id())
  WITH CHECK (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid AND workspace_id = public.app_current_workspace_id());

-- ----------------------------------------------------------------------------
-- Section C: Role Privileges & Explicit REVOKE UPDATE, DELETE on ALL Nhóm C Tables
-- ----------------------------------------------------------------------------

-- Revoke default PUBLIC access on all SL00 tables & SECURITY DEFINER functions
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.resolve_connection_scope_by_webhook_endpoint(varchar, text, char) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.verify_portal_client_write_grant(uuid, text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.app_current_tenant_id() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.app_current_workspace_id() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.app_current_workspace_type() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.app_current_principal_id() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.app_current_permission_version() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.app_current_acting_mode() TO app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
GRANT EXECUTE ON FUNCTION public.resolve_connection_scope_by_webhook_endpoint(varchar, text, char) TO app_runtime_role, worker_runtime_role;
GRANT EXECUTE ON FUNCTION public.verify_portal_client_write_grant(uuid, text) TO app_runtime_role;

-- Grant standard CRUD on mutable Nhóm A / B-Catalog / B-Gov tables to runtime roles
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public
  TO app_runtime_role, worker_runtime_role, maintenance_compliance_role;

-- Grant SELECT + controlled UPDATE (never DELETE) on mutable tables to privacy_erasure_system_role
GRANT SELECT, UPDATE ON ALL TABLES IN SCHEMA public TO privacy_erasure_system_role;

-- Explicitly enforce Nhóm C Append-Only immutability across ALL 7 Nhóm C tables for ALL 4 runtime roles
REVOKE UPDATE, DELETE ON TABLE public.security_revocation_ledger FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.approval_decisions FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.audit_logs FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.backup_drill_logs FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.consent_logs FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.deletion_ledger FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;
REVOKE UPDATE, DELETE ON TABLE public.send_attempts FROM app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role;

-- Also revoke INSERT on ALL 7 Nhóm C tables from privacy_erasure_system_role (read-only on Nhóm C per ADR-010 §2)
REVOKE INSERT ON TABLE
  public.security_revocation_ledger,
  public.approval_decisions,
  public.audit_logs,
  public.backup_drill_logs,
  public.consent_logs,
  public.deletion_ledger,
  public.send_attempts
FROM privacy_erasure_system_role;

-- Lock down child partitions of public.audit_logs so runtime roles can ONLY access via parent partitioned table
DO $$
DECLARE
  v_child regclass;
BEGIN
  FOR v_child IN
    SELECT inhrelid::regclass
    FROM pg_inherits
    WHERE inhparent = 'public.audit_logs'::regclass
  LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', v_child);
    EXECUTE format('ALTER TABLE %s FORCE ROW LEVEL SECURITY', v_child);
    EXECUTE format(
      'REVOKE ALL ON TABLE %s FROM PUBLIC, app_runtime_role, worker_runtime_role, privacy_erasure_system_role, maintenance_compliance_role',
      v_child
    );
  END LOOP;
END
$$;

-- ----------------------------------------------------------------------------
-- Section D: Reusable INV-27 Multi-Subject PII Erasure Trigger Guard Function
-- Applied to Nhóm A Content-Immutable tables (SL01+ Task_Submissions, Messages,
-- AI_Drafts, Report_Snapshots) & verified in SL00 Gate 4.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_inv27_content_immutable_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  -- 1. Original content_sha256 MUST remain immutable forever (INV-27)
  IF NEW.content_sha256 IS DISTINCT FROM OLD.content_sha256 THEN
    RAISE EXCEPTION 'INV-27 violation: content_sha256 is immutable and cannot be altered'
      USING ERRCODE = '42501';
  END IF;

  -- 2. Only privacy_erasure_system_role may mutate redaction columns on Content-Immutable tables
  IF (
    NEW.redacted_deletion_ledger_ids IS DISTINCT FROM OLD.redacted_deletion_ledger_ids
    OR NEW.privacy_redaction_count IS DISTINCT FROM OLD.privacy_redaction_count
    OR NEW.redacted_content_sha256 IS DISTINCT FROM OLD.redacted_content_sha256
    OR NEW.privacy_redacted_at IS DISTINCT FROM OLD.privacy_redacted_at
  ) THEN
    IF current_user <> 'privacy_erasure_system_role' THEN
      RAISE EXCEPTION 'INV-27 violation: only privacy_erasure_system_role may scrub PII on Content-Immutable tables (caller: %)', current_user
        USING ERRCODE = '42501';
    END IF;

    -- 3. Block PII scrub while any Legal_Hold is active (must queue in pending_erasure_ledger_ids[] instead)
    IF coalesce(cardinality(NEW.active_legal_hold_ids), 0) > 0 THEN
      RAISE EXCEPTION 'INV-27 violation: cannot scrub PII while active_legal_hold_ids is non-empty'
        USING ERRCODE = '42501';
    END IF;

    -- 4. Monotonic per-erasure ledger tracking (never single-shot IS NULL, never shrink array)
    IF NOT (NEW.redacted_deletion_ledger_ids @> OLD.redacted_deletion_ledger_ids)
       OR cardinality(NEW.redacted_deletion_ledger_ids) <= cardinality(OLD.redacted_deletion_ledger_ids) THEN
      RAISE EXCEPTION 'INV-27 violation: redacted_deletion_ledger_ids must grow monotonically per erasure ledger'
        USING ERRCODE = '22023';
    END IF;

    IF NEW.privacy_redaction_count <> cardinality(NEW.redacted_deletion_ledger_ids)
       OR NEW.redacted_content_sha256 IS NULL THEN
      RAISE EXCEPTION 'INV-27 violation: privacy_redaction_count and redacted_content_sha256 must match redacted_deletion_ledger_ids'
        USING ERRCODE = '22023';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- Section E: Idempotent GM-08 Bootstrap Seed (Under FORCE RLS 6-GUC Context)
-- 1 Legal Entity, 2 Branches (HCM/HN), SOLO_PILOT, Break-Glass <= 240p,
-- TEAM >= 3 approvers, hmac_key_version = 'v1', System_Calendars = DRAFT
-- (GAP-16), open Policy_Versions = DRAFT, ALL SL01..SL11 Feature Flags = OFF.
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  v_tenant_id constant uuid := '00000000-0000-4000-8000-000000000001';
  v_actor_id  constant uuid := '00000000-0000-4000-8000-000000000002';
  v_le_id     constant uuid := '00000000-0000-4000-8000-000000000010';
  v_br_hcm_id constant uuid := '00000000-0000-4000-8000-000000000011';
  v_br_hn_id  constant uuid := '00000000-0000-4000-8000-000000000012';
  v_ws_id     constant uuid := '00000000-0000-4000-8000-000000000020';
  v_role_exec constant uuid := '00000000-0000-4000-8000-000000000031';
  v_role_ops  constant uuid := '00000000-0000-4000-8000-000000000032';
  v_role_priv constant uuid := '00000000-0000-4000-8000-000000000033';
  v_role_tech constant uuid := '00000000-0000-4000-8000-000000000034';
  v_pd_org    constant uuid := '00000000-0000-4000-8000-000000000041';
  v_pd_mode   constant uuid := '00000000-0000-4000-8000-000000000042';
  v_pd_hmac   constant uuid := '00000000-0000-4000-8000-000000000043';
  v_pd_curr   constant uuid := '00000000-0000-4000-8000-000000000044';
  v_pd_guard  constant uuid := '00000000-0000-4000-8000-000000000045';
  v_pd_dlp    constant uuid := '00000000-0000-4000-8000-000000000046';
  v_pd_o06    constant uuid := '00000000-0000-4000-8000-000000000047';
  v_pd_cal    constant uuid := '00000000-0000-4000-8000-000000000048';
  v_flag_key  text;
  v_off_flags constant text[] := ARRAY[
    -- 5 Umbrella Slice Flags (SL00 §2.3)
    'SL01_INTERNAL_WORK',
    'SL02_OMNICHANNEL_INBOX_MOCK',
    'SL03_PIPELINE_APPOINTMENT_CORE_BI',
    'SL04_COMMERCIAL_DELIVERY_CX',
    'SL05_FINANCE_CORE',
    -- Platform / M14 / M19 / M20 Dormant
    'ENABLE_M14_SCORECARD_P2',
    'FLAG_CHANNEL_TIKTOK',
    'FLAG_M21_PANCAKE_SYNC',
    'FLAG_M16_PMS_SYNC',
    'FLAG_M06_AI',
    'ENABLE_M20_PLACEHOLDER_VAULT',
    -- M16 Extended P1/P2
    'TASK_BOARD_STAGES_DRAG_DROP',
    'M16_RESOURCE_CAPACITY_P1',
    'M16_TIMESHEET_P1',
    'M16_GANTT_P1',
    'M16_PORTFOLIO_P1',
    'M16_GOALS_OKR_P2',
    'M16_AI_WORK_ASSIST_P2',
    -- Wave 3-4 (SL04-SL05)
    'ENABLE_M07_PORTAL_QUOTE_ACCEPT_UI_P1',
    'ENABLE_M08_EXTERNAL_ESIGN_P1',
    'ENABLE_M09_INVOICE_MAPPING',
    'ENABLE_M09_BANK_API_P1',
    'ENABLE_M09_ERP_MISA_SYNC_P1',
    'ENABLE_M09_REFUND_GATEWAY_P1',
    'ENABLE_M10_DIRECT_PAYOUT_BANK_P1',
    'ENABLE_M10_M22_PAYROLL_ROUTE',
    'ENABLE_M17_AD_PLATFORM_WRITE_KILL_SWITCH_P1',
    'ENABLE_M15_ADS_API_SYNC_P1',
    'ENABLE_M15_AD_GROUPS_P1',
    'ENABLE_M15_EXPERIMENTS_P1',
    'ENABLE_M15_LEARNING_LIBRARY_P1',
    'ENABLE_M11_REMEDY_LEDGER_SL07',
    'ENABLE_M11_MAJOR_INCIDENTS_SL07',
    'ENABLE_M12_AUTOMATED_SURVEY_SL07',
    -- Wave 5 (SL06-SL07B & P2)
    'ENABLE_M04_AUDIENCE_SEGMENTS_P1',
    'ENABLE_M04_MULTI_BRANCH_ENGINE_P1',
    'ENABLE_M05_EXTERNAL_BANK_PAYOUT_P1',
    'ENABLE_M05_LOYALTY_POINTS_P2',
    'ENABLE_M05_ADVOCATE_REVIEWS_P2',
    'ENABLE_M06_AI_COPILOT_P1',
    'ENABLE_M06_RULE_SCORING_P1',
    'ENABLE_M06_RAG_KNOWLEDGE_P1',
    'ENABLE_M06_PREDICTIVE_OR_AGENTIC_P2',
    'ENABLE_M18_CLOSED_LOOP_ADS_EXPORT_P1',
    'ENABLE_M18_ADHOC_QUERY_BUILDER_P1',
    'ENABLE_M18_CH_EXPORT_SHADOW_P2',
    'ENABLE_M18_MULTITOUCH_ATTRIBUTION_P2',
    'ENABLE_M18_ATTRIBUTION_ENGINE_P1',
    'ENABLE_M18_SCHEDULED_REPORTS_P1',
    -- Wave 6 (SL08 M21 & SL09-11 M22)
    'ENABLE_M21_CORE_P0',
    'ENABLE_M21_FILE_IMPORT_P0',
    'ENABLE_M21_FILE_XLSX_P0',
    'ENABLE_M21_API_READ_P1',
    'ENABLE_M21_ORDER_DRILLDOWN_P1',
    'ENABLE_M21_EXCEPTION_TASK_P0',
    'ENABLE_M22_HR_A_CORE',
    'ENABLE_M22_HR_B_SHIFT_OT',
    'ENABLE_M22_HR_B_DEVICE_SYNC',
    'ENABLE_M22_HR_C_PAYROLL_INTERNAL',
    'ENABLE_M22_HR_C_PAYROLL_EXTERNAL',
    'ENABLE_M22_HR_C_BANK_API_PAYOUT',
    -- M24 UX/Scale outside SL00
    'ENABLE_M24_COMMAND_PALETTE',
    'ENABLE_M24_SPLIT_VIEW',
    'ENABLE_M24_BULK_ACTIONS',
    'ENABLE_M24_QUICK_REPLIES',
    'ENABLE_M24_ASYNC_EXPORT',
    'ENABLE_M24_COLD_ARCHIVE'
  ];
BEGIN
  -- Bind canonical 6 GUCs locally so seed executes cleanly under FORCE RLS
  PERFORM
    set_config('app.current_tenant_id', v_tenant_id::text, true),
    set_config('app.current_workspace_id', v_ws_id::text, true),
    set_config('app.current_workspace_type', 'SYSTEM', true),
    set_config('app.current_principal_id', v_actor_id::text, true),
    set_config('app.current_permission_version', '1', true),
    set_config('app.current_acting_mode', 'SYSTEM_WORKER', true);

  -- 1. Bootstrap Tenant (SOLO_PILOT, Asia/Ho_Chi_Minh)
  INSERT INTO public.tenants (id, tenant_id, code, name, operating_mode, default_timezone, status, created_by, updated_by)
  VALUES (v_tenant_id, v_tenant_id, 'AGENCY_DEFAULT', 'Default Agency Tenant (GM-08)', 'SOLO_PILOT', 'Asia/Ho_Chi_Minh', 'ACTIVE', v_actor_id, v_actor_id)
  ON CONFLICT (code) DO NOTHING;

  -- 2. Bootstrap System Orchestrator Principal & Service Principal + Permission Version
  INSERT INTO public.principals (id, tenant_id, principal_type, status, display_label_redacted, created_by, updated_by)
  VALUES (v_actor_id, v_tenant_id, 'SERVICE_PRINCIPAL', 'ACTIVE', 'SYSTEM_ORCHESTRATOR', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, id) DO NOTHING;

  INSERT INTO public.service_principals (id, tenant_id, principal_type, code, name, service_module, key_status, allowed_scopes, created_by, updated_by)
  VALUES (v_actor_id, v_tenant_id, 'SERVICE_PRINCIPAL', 'SYS_SL00_ORCHESTRATOR', 'SL00 System Orchestrator', 'SYSTEM_ORCHESTRATOR', 'ACTIVE', '["SYSTEM_BOOTSTRAP"]'::jsonb, v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, code) DO NOTHING;

  INSERT INTO public.principal_permission_versions (tenant_id, principal_type, principal_id, acl_epoch, permission_version, last_bump_reason, created_by, updated_by)
  VALUES (v_tenant_id, 'SERVICE_PRINCIPAL', v_actor_id, 1, 1, 'SL00_GM08_BOOTSTRAP', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, principal_type, principal_id) DO NOTHING;

  -- 3. GM-08: 1 Legal Entity (VND) + 2 Branches (HCM, HN) + 1 Default AGENCY Workspace
  INSERT INTO public.legal_entities (id, tenant_id, code, legal_name, tax_code, default_currency, status, created_by, updated_by)
  VALUES (v_le_id, v_tenant_id, 'LE_VN_MAIN', 'Pháp nhân Chính (GM-08 O08a)', 'PENDING-TAX-CODE-GM08', 'VND', 'ACTIVE', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, code) DO NOTHING;

  INSERT INTO public.branches (id, tenant_id, code, name, default_legal_entity_id, status, effective_from, created_by, updated_by)
  VALUES
    (v_br_hcm_id, v_tenant_id, 'HCM', 'Chi nhánh TP. Hồ Chí Minh', v_le_id, 'ACTIVE', DATE '2026-12-16', v_actor_id, v_actor_id),
    (v_br_hn_id,  v_tenant_id, 'HN',  'Chi nhánh Hà Nội',          v_le_id, 'ACTIVE', DATE '2026-12-16', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, code) DO NOTHING;

  INSERT INTO public.workspaces (id, tenant_id, code, name, workspace_type, default_legal_entity_id, status, created_by, updated_by)
  VALUES (v_ws_id, v_tenant_id, 'WS_AGENCY_MAIN', 'Agency Main Workspace', 'AGENCY', v_le_id, 'ACTIVE', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, code) DO NOTHING;

  -- 4. Core System Roles (SEC06 separates TECH_ADMIN from business/payroll data)
  INSERT INTO public.roles (id, tenant_id, code, name, role_category, default_data_scope, permissions_matrix, grantable_role_codes, is_system_role, created_by, updated_by)
  VALUES
    (v_role_exec, v_tenant_id, 'OWNER_CEO', 'Owner / CEO', 'EXEC', 'WORKSPACE', '{"*":{"actions":["READ","CREATE","UPDATE","APPROVE","MANAGE_POLICY","VIEW_AUDIT"]}}'::jsonb, '["OPS_SECURITY_ADMIN","PRIVACY_OWNER","TECH_ADMIN"]'::jsonb, true, v_actor_id, v_actor_id),
    (v_role_ops,  v_tenant_id, 'OPS_SECURITY_ADMIN', 'Ops & Security Admin', 'PRIVACY', 'WORKSPACE', '{"POLICY_VERSION":{"actions":["READ","CREATE","UPDATE"]},"FEATURE_FLAG_CONFIG":{"actions":["READ","UPDATE"]},"BREAK_GLASS_REQUEST":{"actions":["READ","CREATE"]}}'::jsonb, '[]'::jsonb, true, v_actor_id, v_actor_id),
    (v_role_priv, v_tenant_id, 'PRIVACY_OWNER', 'Privacy Owner', 'PRIVACY', 'WORKSPACE', '{"PRIVACY_REQUEST":{"actions":["READ","CREATE","UPDATE","APPROVE"]},"LEGAL_HOLD":{"actions":["READ","CREATE","UPDATE"]},"ENDPOINT_SUPPRESSION":{"actions":["READ","CREATE","UPDATE"]}}'::jsonb, '[]'::jsonb, true, v_actor_id, v_actor_id),
    (v_role_tech, v_tenant_id, 'TECH_ADMIN', 'Technical Admin (SEC06 Restricted)', 'TECH_ADMIN', 'OWN_ONLY', '{"QUEUE_LANE_CONFIG":{"actions":["READ","UPDATE"]},"BACKUP_DRILL_LOG":{"actions":["READ","CREATE"]},"AUDIT_LOG":{"actions":["VIEW_AUDIT"]}}'::jsonb, '[]'::jsonb, true, v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, code) DO NOTHING;

  -- 5. System_Calendars seeded strictly as DRAFT Fail-Closed (GAP-16 confirmed per DEC-20261216-STAGE-GATE-SL00)
  INSERT INTO public.system_calendars (
    tenant_id, calendar_code, name, timezone, working_days, shifts, holidays, quiet_hours,
    version_no, effective_from, is_default, status, created_by, updated_by
  )
  VALUES (
    v_tenant_id, 'VN_DEFAULT', 'Vietnam Business Calendar (DRAFT Fail-Closed GAP-16)', 'Asia/Ho_Chi_Minh',
    '["MON","TUE","WED","THU","FRI"]'::jsonb,
    '[{"start":"08:30","end":"12:00"},{"start":"13:30","end":"17:30"}]'::jsonb,
    '[]'::jsonb,
    NULL,
    1, TIMESTAMPTZ '2026-12-16T00:00:00Z', true, 'DRAFT', v_actor_id, v_actor_id
  )
  ON CONFLICT (tenant_id, calendar_code, version_no) DO NOTHING;

  -- 6. Policy_Definitions & Policy_Versions (GM-08 ACTIVE vs Open GAPs DRAFT Fail-Closed)
  INSERT INTO public.policy_definitions (id, tenant_id, policy_code, domain_module, scope_type, owner_role_id, description, created_by, updated_by)
  VALUES
    (v_pd_org,   v_tenant_id, 'M14_ORG_STRUCTURE',            'M14', 'TENANT', v_role_exec, 'GM-08 O08a: 1 Legal Entity / 2 Branches', v_actor_id, v_actor_id),
    (v_pd_mode,  v_tenant_id, 'M23_OPERATING_MODE_GOVERNANCE','M23', 'TENANT', v_role_exec, 'GM-08 GAP-15: TEAM >= 3 approvers, Break-Glass <= 240m', v_actor_id, v_actor_id),
    (v_pd_hmac,  v_tenant_id, 'M20_HMAC_KEY_POLICY',          'M20', 'TENANT', v_role_priv, 'ADR-007: Active hmac_key_version = v1 (SL00)', v_actor_id, v_actor_id),
    (v_pd_curr,  v_tenant_id, 'M23_CURRENCY_ALLOWLIST',       'M23', 'TENANT', v_role_exec, 'SL00 currency allowlist (VND)', v_actor_id, v_actor_id),
    (v_pd_guard, v_tenant_id, 'M23_NON_PROD_SEND_GUARD',      'M23', 'TENANT', v_role_ops,  'Master 7.5 Non-Prod Send Guard', v_actor_id, v_actor_id),
    (v_pd_dlp,   v_tenant_id, 'M23_DLP_THRESHOLDS',           'M23', 'TENANT', v_role_ops,  'OPEN-GAP GAP-17: Quantitative DLP thresholds (DRAFT Fail-Closed)', v_actor_id, v_actor_id),
    (v_pd_o06,   v_tenant_id, 'M14_CLIENT_WORKSPACE_DATA_MODE','M14','TENANT', v_role_priv, 'OPEN-GAP GAP-M14-02 (O06): CLIENT workspace AGGREGATE_ONLY (DRAFT)', v_actor_id, v_actor_id),
    (v_pd_cal,   v_tenant_id, 'M23_SHARED_CALENDAR_QUIET_HOURS','M23','TENANT',v_role_ops,  'OPEN-GAP GAP-16: Calendar & Quiet Hours (DRAFT Fail-Closed)', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, policy_code) DO NOTHING;

  INSERT INTO public.policy_versions (tenant_id, policy_definition_id, version_no, config_payload, status, effective_from, approved_by, approved_at, source_reference, created_by, updated_by)
  VALUES
    (v_tenant_id, v_pd_org,   1, '{"multi_branch_mode":true,"multi_legal_entity_mode":false,"branch_count":2,"legal_entity_count":1}'::jsonb, 'ACTIVE', TIMESTAMPTZ '2026-12-16T00:00:00Z', v_actor_id, TIMESTAMPTZ '2026-12-16T00:00:00Z', 'DEC-20261118-WAVE1-2-GRILL-ME (GM-08)', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_mode,  1, '{"initial_operating_mode":"SOLO_PILOT","team_mode_min_approvers":3,"break_glass_max_ttl_minutes":240}'::jsonb, 'ACTIVE', TIMESTAMPTZ '2026-12-16T00:00:00Z', v_actor_id, TIMESTAMPTZ '2026-12-16T00:00:00Z', 'DEC-20261118-WAVE1-2-GRILL-ME (GM-08)', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_hmac,  1, '{"active_hmac_key_version":"v1","verify_only_versions":[],"endpoint_lookup_key_ref":"kms://crm/endpoint-lookup/v1","deletion_ledger_key_ref":"kms://crm/deletion-ledger/v1"}'::jsonb, 'ACTIVE', TIMESTAMPTZ '2026-12-16T00:00:00Z', v_actor_id, TIMESTAMPTZ '2026-12-16T00:00:00Z', 'ADR-007 & SL00 §2.1', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_curr,  1, '{"currencies":["VND"],"vnd_integer_only":true}'::jsonb, 'ACTIVE', TIMESTAMPTZ '2026-12-16T00:00:00Z', v_actor_id, TIMESTAMPTZ '2026-12-16T00:00:00Z', 'SL00 §5.1', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_guard, 1, '{"non_prod_send_guard_enabled":true,"block_live_providers":true}'::jsonb, 'ACTIVE', TIMESTAMPTZ '2026-12-16T00:00:00Z', v_actor_id, TIMESTAMPTZ '2026-12-16T00:00:00Z', 'Master 7.5 & SL00 §2.3', v_actor_id, v_actor_id),
    -- Open GAP policies MUST remain DRAFT Fail-Closed (INV-14)
    (v_tenant_id, v_pd_dlp,   1, '{"status_note":"DRAFT Fail-Closed pending GAP-17"}'::jsonb, 'DRAFT', NULL, NULL, NULL, 'OPEN-GAP: GAP-17', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_o06,   1, '{"client_workspace_allowed_data_mode":"AGGREGATE_ONLY"}'::jsonb, 'DRAFT', NULL, NULL, NULL, 'OPEN-GAP: GAP-M14-02', v_actor_id, v_actor_id),
    (v_tenant_id, v_pd_cal,   1, '{"timezone":"Asia/Ho_Chi_Minh","quiet_hours_active":false}'::jsonb, 'DRAFT', NULL, NULL, NULL, 'OPEN-GAP: GAP-16 (DEC-20261216-STAGE-GATE-SL00)', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, policy_definition_id, version_no) DO NOTHING;

  -- 7. M20 Policy Tables seeded strictly as DRAFT Fail-Closed (GAP-M20-01, GAP-M20-02)
  INSERT INTO public.legal_deadline_policies (
    tenant_id, policy_code, obligation_category, request_or_incident_type, data_role,
    exact_legal_source, trigger_timestamp_field, response_sla_value, action_sla_value,
    time_unit, timezone, status, owner_user_id, version_no, created_by, updated_by
  )
  VALUES (
    v_tenant_id, 'VN_DSAR_ERASURE_DRAFT', 'PRIVACY_REQUEST', 'ERASE', 'CONTROLLER',
    'DRAFT Fail-Closed pending Legal/Privacy sign-off (GAP-M20-01)', 'valid_request_received_at',
    1, 1, 'BUSINESS_DAYS', 'Asia/Ho_Chi_Minh', 'DRAFT', v_actor_id, 1, v_actor_id, v_actor_id
  )
  ON CONFLICT (tenant_id, policy_code, version_no) DO NOTHING;

  INSERT INTO public.retention_policies (
    tenant_id, data_domain, retention_days, expiry_action, legal_basis,
    owner_user_id, version_no, status, created_by, updated_by
  )
  VALUES
    (v_tenant_id, 'RAW_WEBHOOK_PAYLOAD', 30,  'HARD_DELETE',       'DRAFT Fail-Closed pending Privacy sign-off (GAP-M20-02 / Master 6.4)', v_actor_id, 1, 'DRAFT', v_actor_id, v_actor_id),
    (v_tenant_id, 'SECURITY_AUDIT_LOG',  730, 'ARCHIVE_RESTRICTED','DRAFT Fail-Closed pending Privacy sign-off (GAP-M20-02 / ADR-010 Hot 24m)', v_actor_id, 1, 'DRAFT', v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, data_domain, version_no) DO NOTHING;

  -- 8. M24 3-Lane Queue Configs (ADR-005 & ADR-010 §4: Lane 1 threshold 500ms -> Lane 3 throttles to 25%)
  INSERT INTO public.queue_lane_configs (
    tenant_id, lane_code, worker_pool_id, max_concurrency, backpressure_lag_threshold_ms,
    circuit_breaker_state, rate_limit_per_min, throttle_ratio, created_by, updated_by
  )
  VALUES
    (v_tenant_id, 'LANE_1_REALTIME_CRITICAL',     'worker_lane1_pool', 10, 500,  'CLOSED', 3000, 1.00, v_actor_id, v_actor_id),
    (v_tenant_id, 'LANE_2_STANDARD_INTERACTIVE',  'worker_lane2_pool',  8, 1000, 'CLOSED', 1500, 1.00, v_actor_id, v_actor_id),
    (v_tenant_id, 'LANE_3_HEAVY_BATCH_BACKFILL',  'worker_lane3_pool',  6, 5000, 'CLOSED',  300, 1.00, v_actor_id, v_actor_id)
  ON CONFLICT (tenant_id, lane_code) DO NOTHING;

  -- 9. Feature_Flag_Configs: SL00_CORE_KERNEL = ON; ALL SL01..SL11 flags = OFF (RV20)
  INSERT INTO public.feature_flag_configs (
    tenant_id, flag_key, scope_type, scope_id, state, dependencies, release_profile, last_change_reason, created_by, updated_by
  )
  VALUES (
    v_tenant_id, 'SL00_CORE_KERNEL', 'TENANT', v_tenant_id, 'ON', '[]'::jsonb, 'SL00',
    'DEC-20261216-STAGE-GATE-SL00: SL00 Core Kernel authorized', v_actor_id, v_actor_id
  )
  ON CONFLICT (tenant_id, flag_key, scope_type, scope_id) DO NOTHING;

  FOREACH v_flag_key IN ARRAY v_off_flags LOOP
    INSERT INTO public.feature_flag_configs (
      tenant_id, flag_key, scope_type, scope_id, state, dependencies, release_profile, last_change_reason, created_by, updated_by
    )
    VALUES (
      v_tenant_id, v_flag_key, 'TENANT', v_tenant_id, 'OFF', '[]'::jsonb, 'SL01_TO_SL11_LOCKED',
      'RV20 Fail-Closed: locked OFF in SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00)', v_actor_id, v_actor_id
    )
    ON CONFLICT (tenant_id, flag_key, scope_type, scope_id) DO NOTHING;
  END LOOP;
END
$$;
