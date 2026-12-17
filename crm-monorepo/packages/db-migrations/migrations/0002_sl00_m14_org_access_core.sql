-- ============================================================================
-- Migration: 0002_sl00_m14_org_access_core.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:     26 DDL tables for M14 (21 Runtime-Active + 5 Dormant) +
--            6-GUC fail-closed helper functions + 2 SECURITY DEFINER ports.
-- Authority: M14 §4.2, ADR-002, ADR-003, ADR-004, ADR-009, ADR-010, SL00 §4.2-4.3
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Section A: 6 Canonical Fail-Closed GUC Helper Functions (ADR-002, ADR-010 §2)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.app_current_tenant_id()
RETURNS uuid
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_tenant_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION public.app_current_workspace_id()
RETURNS uuid
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_workspace_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION public.app_current_workspace_type()
RETURNS text
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_workspace_type', true), '');
$$;

CREATE OR REPLACE FUNCTION public.app_current_principal_id()
RETURNS uuid
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_principal_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION public.app_current_permission_version()
RETURNS bigint
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_permission_version', true), '')::bigint;
$$;

CREATE OR REPLACE FUNCTION public.app_current_acting_mode()
RETURNS text
LANGUAGE sql
STABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT nullif(current_setting('app.current_acting_mode', true), '');
$$;

-- ----------------------------------------------------------------------------
-- Section B: 26 M14 Tables (6 B-Catalog, 9 B-Gov, 10 A, 1 C)
-- ----------------------------------------------------------------------------

-- [1/60] M14.Tenants — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  operating_mode varchar(16) NOT NULL DEFAULT 'SOLO_PILOT',
  default_timezone varchar(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT uq_tenants_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_tenants_code UNIQUE (code),
  CONSTRAINT chk_tenants_self_tenant CHECK (tenant_id = id),
  CONSTRAINT chk_tenants_operating_mode CHECK (operating_mode IN ('SOLO_PILOT', 'TEAM')),
  CONSTRAINT chk_tenants_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
  CONSTRAINT chk_tenants_row_version CHECK (row_version > 0)
);

-- [2/60] M14.Principals — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.principals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL,
  status varchar(30) NOT NULL,
  display_label_redacted varchar(255) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_principals_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_principals_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_principals_tenant_type_id UNIQUE (tenant_id, principal_type, id),
  CONSTRAINT chk_principals_type CHECK (principal_type IN ('USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT')),
  CONSTRAINT chk_principals_status CHECK (
    status IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'OFFBOARDING_LOCKED', 'OFFBOARDED', 'REVOKED', 'EXPIRED', 'CANCELLED')
  ),
  CONSTRAINT chk_principals_row_version CHECK (row_version > 0)
);

-- [3/60] M14.Legal_Entities — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.legal_entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  legal_name varchar(255) NOT NULL,
  tax_code varchar(50) NOT NULL,
  default_currency char(3) NOT NULL DEFAULT 'VND',
  representative_user_id uuid NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_legal_entities_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_legal_entities_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_legal_entities_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT uq_legal_entities_tenant_tax_code UNIQUE (tenant_id, tax_code),
  CONSTRAINT chk_legal_entities_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT chk_legal_entities_row_version CHECK (row_version > 0)
);

-- [4/60] M14.Branches — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  parent_branch_id uuid NULL,
  default_legal_entity_id uuid NULL,
  manager_user_id uuid NULL,
  status varchar(20) NOT NULL,
  effective_from date NOT NULL,
  effective_to date NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_branches_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_branches_parent FOREIGN KEY (tenant_id, parent_branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_branches_default_le FOREIGN KEY (tenant_id, default_legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_branches_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_branches_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_branches_effective CHECK (effective_to IS NULL OR effective_to >= effective_from),
  CONSTRAINT chk_branches_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT chk_branches_row_version CHECK (row_version > 0)
);

-- [5/60] M14.Business_Lines — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.business_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_business_lines_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_business_lines_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_business_lines_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_business_lines_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT chk_business_lines_row_version CHECK (row_version > 0)
);

-- [6/60] M14.Brands — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: DORMANT
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NOT NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  display_name varchar(255) NOT NULL,
  customer_reference text NULL,
  effective_from date NOT NULL,
  effective_to date NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_brands_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_brands_legal_entity FOREIGN KEY (tenant_id, legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_brands_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_brands_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_brands_effective CHECK (effective_to IS NULL OR effective_to >= effective_from),
  CONSTRAINT chk_brands_row_version CHECK (row_version > 0)
);

-- [7/60] M14.Business_Units — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: DORMANT
CREATE TABLE public.business_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NOT NULL,
  business_line_id uuid NULL,
  brand_id uuid NULL,
  code varchar(50) NOT NULL,
  display_name varchar(255) NOT NULL,
  billing_account_id uuid NULL, -- Logical UUID reference to M01.Accounts (deferred FK at SL02)
  effective_from date NOT NULL,
  effective_to date NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_business_units_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_business_units_brand FOREIGN KEY (tenant_id, brand_id) REFERENCES public.brands (tenant_id, id),
  CONSTRAINT fk_business_units_legal_entity FOREIGN KEY (tenant_id, legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_business_units_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_business_units_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_business_units_effective CHECK (effective_to IS NULL OR effective_to >= effective_from),
  CONSTRAINT chk_business_units_row_version CHECK (row_version > 0)
);

-- [8/60] M14.Departments — @adr004-group: GROUP_B_CATALOG @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  parent_department_id uuid NULL,
  external_hr_dept_ref varchar(100) NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_departments_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_departments_parent FOREIGN KEY (tenant_id, parent_department_id) REFERENCES public.departments (tenant_id, id),
  CONSTRAINT fk_departments_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT uq_departments_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_departments_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_departments_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT chk_departments_row_version CHECK (row_version > 0)
);

-- [9/60] M14.Workspaces — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  workspace_type varchar(16) NOT NULL,
  client_account_id uuid NULL, -- Logical UUID reference to M01.Accounts (deferred FK at SL02)
  default_legal_entity_id uuid NOT NULL,
  controller_name text NULL,
  processing_scope text NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_workspaces_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT fk_workspaces_default_le FOREIGN KEY (tenant_id, default_legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_workspaces_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_workspaces_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_workspaces_type CHECK (workspace_type IN ('AGENCY', 'CLIENT')),
  CONSTRAINT chk_workspaces_client_req CHECK (
    workspace_type <> 'CLIENT' OR (client_account_id IS NOT NULL AND processing_scope IS NOT NULL)
  ),
  CONSTRAINT chk_workspaces_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
  CONSTRAINT chk_workspaces_row_version CHECK (row_version > 0)
);

CREATE UNIQUE INDEX uq_workspaces_single_default_agency
  ON public.workspaces (tenant_id)
  WHERE workspace_type = 'AGENCY' AND status = 'ACTIVE' AND archived_at IS NULL;

-- [10/60] M14.Users — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.users (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL DEFAULT 'USER',
  auth_subject varchar(255) NOT NULL,
  email varchar(255) NOT NULL,
  display_name varchar(255) NOT NULL,
  department_id uuid NULL,
  status varchar(30) NOT NULL,
  mfa_enabled boolean NOT NULL DEFAULT false,
  last_active_at timestamptz NULL,
  offboarded_at timestamptz NULL,
  erased_at timestamptz NULL,
  anonymized_subject_ref varchar(80) NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_users_principal FOREIGN KEY (tenant_id, principal_type, id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_users_department FOREIGN KEY (tenant_id, department_id)
    REFERENCES public.departments (tenant_id, id),
  CONSTRAINT uq_users_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_users_tenant_auth_subject UNIQUE (tenant_id, auth_subject),
  CONSTRAINT uq_users_tenant_email UNIQUE (tenant_id, email),
  CONSTRAINT chk_users_principal_type CHECK (principal_type = 'USER'),
  CONSTRAINT chk_users_status CHECK (
    status IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'OFFBOARDING_LOCKED', 'OFFBOARDED', 'CANCELLED')
  ),
  CONSTRAINT chk_users_row_version CHECK (row_version > 0)
);

-- [11/60] M14.Service_Principals — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.service_principals (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL DEFAULT 'SERVICE_PRINCIPAL',
  code varchar(80) NOT NULL,
  name varchar(255) NOT NULL,
  service_module varchar(30) NOT NULL,
  service_principal_role varchar(40) NULL,
  credential_fingerprint_sha256 char(64) NULL,
  key_status varchar(25) NOT NULL,
  allowed_scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  key_expires_at timestamptz NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_service_principals_principal FOREIGN KEY (tenant_id, principal_type, id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT uq_service_principals_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_service_principals_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_service_principals_type CHECK (principal_type = 'SERVICE_PRINCIPAL'),
  CONSTRAINT chk_service_principals_key_status CHECK (key_status IN ('ACTIVE', 'ROTATING', 'SUSPENDED', 'REVOKED')),
  CONSTRAINT chk_service_principals_row_version CHECK (row_version > 0)
);

-- [12/60] M14.Principal_Permission_Versions — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.principal_permission_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL,
  principal_id uuid NOT NULL,
  acl_epoch bigint NOT NULL DEFAULT 1,
  permission_version bigint NOT NULL DEFAULT 1,
  last_bumped_at timestamptz NOT NULL DEFAULT now(),
  last_bump_reason varchar(100) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_ppv_principal FOREIGN KEY (tenant_id, principal_type, principal_id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT uq_ppv_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_ppv_tenant_principal UNIQUE (tenant_id, principal_type, principal_id),
  CONSTRAINT chk_ppv_positive CHECK (acl_epoch > 0 AND permission_version > 0 AND row_version > 0)
);

-- [13/60] M14.Roles — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  role_category varchar(30) NOT NULL,
  default_data_scope varchar(20) NOT NULL DEFAULT 'OWN_ONLY',
  permissions_matrix jsonb NOT NULL DEFAULT '{}'::jsonb,
  grantable_role_codes jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_system_role boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_roles_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_roles_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_roles_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_roles_category CHECK (
    role_category IN ('EXEC', 'SALES', 'MARKETING', 'AM_CSKH', 'DELIVERY', 'FINANCE', 'PRIVACY', 'TECH_ADMIN', 'LEGAL_AUDITOR', 'PORTAL')
  ),
  CONSTRAINT chk_roles_data_scope CHECK (default_data_scope IN ('OWN_ONLY', 'TEAM', 'BRANCH', 'WORKSPACE')),
  CONSTRAINT chk_roles_row_version CHECK (row_version > 0)
);

-- [14/60] M14.Teams — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  code varchar(50) NOT NULL,
  name varchar(255) NOT NULL,
  lead_user_id uuid NULL,
  status varchar(20) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_teams_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_teams_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_teams_lead FOREIGN KEY (tenant_id, lead_user_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_teams_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_teams_scope_code UNIQUE (tenant_id, workspace_id, code),
  CONSTRAINT chk_teams_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT chk_teams_row_version CHECK (row_version > 0)
);

-- [15/60] M14.Memberships — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_id uuid NOT NULL,
  principal_type varchar(30) NOT NULL,
  team_id uuid NULL,
  is_primary_branch boolean NOT NULL DEFAULT false,
  status varchar(20) NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_memberships_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_memberships_principal FOREIGN KEY (tenant_id, principal_type, principal_id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_memberships_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_memberships_team FOREIGN KEY (tenant_id, workspace_id, team_id) REFERENCES public.teams (tenant_id, workspace_id, id),
  CONSTRAINT uq_memberships_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_memberships_status CHECK (status IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED')),
  CONSTRAINT chk_memberships_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_memberships_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_memberships_lookup
  ON public.memberships (tenant_id, workspace_id, principal_id, status);

-- [16/60] M14.Role_Bindings — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.role_bindings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  membership_id uuid NOT NULL,
  principal_id uuid NOT NULL,
  principal_type varchar(30) NOT NULL,
  role_id uuid NOT NULL,
  effect varchar(10) NOT NULL DEFAULT 'ALLOW',
  grantor_id uuid NOT NULL,
  approval_ref uuid NULL,
  self_approved_in_pilot_mode boolean NOT NULL DEFAULT false,
  reason text NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_role_bindings_membership FOREIGN KEY (tenant_id, workspace_id, membership_id)
    REFERENCES public.memberships (tenant_id, workspace_id, id),
  CONSTRAINT fk_role_bindings_principal FOREIGN KEY (tenant_id, principal_type, principal_id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_role_bindings_role FOREIGN KEY (tenant_id, role_id) REFERENCES public.roles (tenant_id, id),
  CONSTRAINT fk_role_bindings_grantor FOREIGN KEY (tenant_id, grantor_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_role_bindings_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_role_bindings_le FOREIGN KEY (tenant_id, legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_role_bindings_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_role_bindings_effect CHECK (effect IN ('ALLOW', 'DENY')),
  CONSTRAINT chk_role_bindings_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_role_bindings_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_role_bindings_active
  ON public.role_bindings (tenant_id, workspace_id, principal_id, effect)
  WHERE revoked_at IS NULL;

-- [17/60] M14.Entity_Team_Grants — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.entity_team_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  resource_type varchar(40) NOT NULL,
  resource_id uuid NOT NULL,
  grantee_principal_id uuid NULL,
  grantee_principal_type varchar(30) NULL,
  grantee_team_id uuid NULL,
  effect varchar(10) NOT NULL DEFAULT 'ALLOW',
  allowed_actions jsonb NOT NULL DEFAULT '[]'::jsonb,
  allowed_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  masked_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  forbidden_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  grantor_id uuid NOT NULL,
  approval_ref uuid NULL,
  reason text NOT NULL,
  status varchar(30) NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_etg_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_etg_grantee_principal FOREIGN KEY (tenant_id, grantee_principal_type, grantee_principal_id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_etg_grantee_team FOREIGN KEY (tenant_id, workspace_id, grantee_team_id)
    REFERENCES public.teams (tenant_id, workspace_id, id),
  CONSTRAINT fk_etg_grantor FOREIGN KEY (tenant_id, grantor_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_entity_team_grants_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_etg_single_grantee CHECK (num_nonnulls(grantee_principal_id, grantee_team_id) = 1),
  CONSTRAINT chk_etg_principal_type_pair CHECK (
    (grantee_principal_id IS NULL AND grantee_principal_type IS NULL)
    OR (grantee_principal_id IS NOT NULL AND grantee_principal_type IS NOT NULL)
  ),
  CONSTRAINT chk_etg_effect CHECK (effect IN ('ALLOW', 'DENY')),
  CONSTRAINT chk_etg_status CHECK (
    status IN ('DRAFT_PENDING_APPROVAL', 'SCHEDULED', 'ACTIVE', 'REJECTED', 'EXPIRED', 'REVOKED')
  ),
  CONSTRAINT chk_etg_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_etg_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_entity_team_grants_lookup
  ON public.entity_team_grants (tenant_id, workspace_id, resource_type, resource_id, status);

-- [18/60] M14.Break_Glass_Grants — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.break_glass_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  break_glass_request_id uuid NOT NULL,
  user_id uuid NOT NULL,
  principal_type varchar(30) NOT NULL DEFAULT 'USER',
  approval_request_id uuid NOT NULL,
  incident_ticket_id varchar(80) NOT NULL,
  scope_resource_types jsonb NOT NULL,
  specific_resource_ids jsonb NULL,
  allowed_actions jsonb NOT NULL,
  hr_payroll_explicitly_approved boolean NOT NULL DEFAULT false,
  operating_mode varchar(16) NOT NULL,
  self_approved_in_pilot_mode boolean NOT NULL DEFAULT false,
  approved_by uuid NOT NULL,
  reason text NOT NULL,
  status varchar(20) NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  ttl_expires_at timestamptz NOT NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_bgg_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_bgg_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_bgg_principal FOREIGN KEY (tenant_id, principal_type, user_id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_bgg_approver FOREIGN KEY (tenant_id, approved_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_break_glass_grants_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_break_glass_grants_req UNIQUE (tenant_id, workspace_id, break_glass_request_id),
  CONSTRAINT chk_bgg_ttl CHECK (ttl_expires_at > granted_at),
  CONSTRAINT chk_bgg_mode CHECK (operating_mode IN ('SOLO_PILOT', 'TEAM')),
  CONSTRAINT chk_bgg_sod CHECK (operating_mode = 'SOLO_PILOT' OR approved_by <> user_id),
  CONSTRAINT chk_bgg_status CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED')),
  CONSTRAINT chk_bgg_row_version CHECK (row_version > 0)
);

-- [19/60] M14.Delegations — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.delegations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  delegator_id uuid NOT NULL,
  delegatee_id uuid NOT NULL,
  scope_resource_types jsonb NOT NULL,
  allowed_actions jsonb NOT NULL,
  specific_resource_ids jsonb NULL,
  approval_ref uuid NULL,
  reason text NOT NULL,
  status varchar(30) NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_delegations_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_delegations_branch FOREIGN KEY (tenant_id, branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_delegations_delegator FOREIGN KEY (tenant_id, delegator_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_delegations_delegatee FOREIGN KEY (tenant_id, delegatee_id) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT uq_delegations_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_delegations_distinct_and_window CHECK (delegator_id <> delegatee_id AND valid_until > valid_from),
  CONSTRAINT chk_delegations_status CHECK (
    status IN ('DRAFT_PENDING_APPROVAL', 'SCHEDULED', 'ACTIVE', 'REJECTED', 'EXPIRED', 'REVOKED')
  ),
  CONSTRAINT chk_delegations_row_version CHECK (row_version > 0)
);

-- [20/60] M14.Workspace_Account_Links — @adr004-group: GROUP_A @module: M14 @sl00-runtime: DORMANT
CREATE TABLE public.workspace_account_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  source_workspace_id uuid NOT NULL,
  target_workspace_id uuid NOT NULL,
  client_account_id uuid NOT NULL, -- Logical UUID reference to M01.Accounts (deferred FK at SL02)
  billing_legal_entity_id uuid NOT NULL,
  relation_type varchar(30) NOT NULL,
  authority_approval_ref uuid NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_wal_source_ws FOREIGN KEY (tenant_id, source_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_wal_target_ws FOREIGN KEY (tenant_id, target_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_wal_billing_le FOREIGN KEY (tenant_id, billing_legal_entity_id) REFERENCES public.legal_entities (tenant_id, id),
  CONSTRAINT uq_workspace_account_links_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT chk_wal_workspace_owner CHECK (workspace_id = source_workspace_id AND source_workspace_id <> target_workspace_id),
  CONSTRAINT chk_wal_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_wal_row_version CHECK (row_version > 0)
);

-- [21/60] M14.Contract_Workspace_Grants — @adr004-group: GROUP_A @module: M14 @sl00-runtime: DORMANT
CREATE TABLE public.contract_workspace_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  contract_id uuid NOT NULL, -- Logical UUID reference to M08.Contracts (deferred FK at SL04)
  agency_workspace_id uuid NOT NULL,
  client_workspace_id uuid NOT NULL,
  project_id uuid NULL, -- Logical UUID reference to M16.Projects (deferred FK at SL04)
  allowed_relations jsonb NOT NULL DEFAULT '[]'::jsonb,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_cwg_agency_ws FOREIGN KEY (tenant_id, agency_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_cwg_client_ws FOREIGN KEY (tenant_id, client_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT uq_contract_workspace_grants_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_contract_workspace_grants_tenant_id UNIQUE (tenant_id, id),
  CONSTRAINT chk_cwg_owner CHECK (workspace_id = agency_workspace_id AND agency_workspace_id <> client_workspace_id),
  CONSTRAINT chk_cwg_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_cwg_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_cwg_client_lookup
  ON public.contract_workspace_grants (tenant_id, client_workspace_id, agency_workspace_id)
  WHERE revoked_at IS NULL;

-- [22/60] M14.Portal_Clients — @adr004-group: GROUP_A @module: M14 @sl00-runtime: DORMANT
CREATE TABLE public.portal_clients (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  principal_type varchar(30) NOT NULL DEFAULT 'PORTAL_CLIENT',
  contact_id uuid NULL, -- Logical UUID reference to M01.Contacts via Workspace_Account_Links (SL02)
  auth_subject varchar(255) NOT NULL,
  email_masked varchar(255) NULL,
  display_name varchar(255) NOT NULL,
  contract_grant_id uuid NULL,
  portal_grant_status varchar(25) NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NULL,
  revoked_at timestamptz NULL,
  erased_at timestamptz NULL,
  anonymized_subject_ref varchar(80) NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_portal_clients_principal FOREIGN KEY (tenant_id, principal_type, id)
    REFERENCES public.principals (tenant_id, principal_type, id),
  CONSTRAINT fk_portal_clients_workspace FOREIGN KEY (tenant_id, workspace_id)
    REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_portal_clients_grant FOREIGN KEY (tenant_id, contract_grant_id)
    REFERENCES public.contract_workspace_grants (tenant_id, id),
  CONSTRAINT uq_portal_clients_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_portal_clients_scope_subject UNIQUE (tenant_id, workspace_id, auth_subject),
  CONSTRAINT chk_portal_clients_type CHECK (principal_type = 'PORTAL_CLIENT'),
  CONSTRAINT chk_portal_clients_status CHECK (portal_grant_status IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED')),
  CONSTRAINT chk_portal_clients_valid CHECK (valid_until IS NULL OR valid_until > valid_from),
  CONSTRAINT chk_portal_clients_row_version CHECK (row_version > 0)
);

-- [23/60] M14.Offboarding_Cases — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.offboarding_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  user_id uuid NOT NULL,
  case_type varchar(20) NOT NULL,
  from_branch_id uuid NULL,
  to_branch_id uuid NULL,
  from_workspace_id uuid NULL,
  to_workspace_id uuid NULL,
  to_role_ids jsonb NULL,
  effective_at timestamptz NOT NULL,
  status varchar(30) NOT NULL,
  default_custodian_id uuid NOT NULL,
  initiated_by uuid NOT NULL,
  custodian_sla_alerted_at timestamptz NULL,
  completed_at timestamptz NULL,
  cancelled_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_offboarding_cases_user FOREIGN KEY (tenant_id, user_id) REFERENCES public.users (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_custodian FOREIGN KEY (tenant_id, default_custodian_id) REFERENCES public.users (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_initiator FOREIGN KEY (tenant_id, initiated_by) REFERENCES public.principals (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_from_br FOREIGN KEY (tenant_id, from_branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_to_br FOREIGN KEY (tenant_id, to_branch_id) REFERENCES public.branches (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_from_ws FOREIGN KEY (tenant_id, from_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_offboarding_cases_to_ws FOREIGN KEY (tenant_id, to_workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT uq_offboarding_cases_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT chk_offboarding_case_type CHECK (case_type IN ('OFFBOARD', 'BRANCH_TRANSFER', 'ROLE_CHANGE')),
  CONSTRAINT chk_offboarding_case_status CHECK (status IN ('SCHEDULED', 'LOCKED_IN_HANDOVER', 'COMPLETED', 'CANCELLED')),
  CONSTRAINT chk_offboarding_cases_row_version CHECK (row_version > 0)
);

-- [24/60] M14.Offboarding_Checklist_Items — @adr004-group: GROUP_A @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.offboarding_checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  offboarding_case_id uuid NOT NULL,
  item_category varchar(30) NOT NULL,
  item_id uuid NOT NULL,
  custodian_user_id uuid NOT NULL,
  proposed_recipient_id uuid NULL,
  handover_status varchar(25) NOT NULL,
  recipient_decided_at timestamptz NULL,
  rejection_reason text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_oci_case FOREIGN KEY (tenant_id, offboarding_case_id) REFERENCES public.offboarding_cases (tenant_id, id),
  CONSTRAINT fk_oci_workspace FOREIGN KEY (tenant_id, workspace_id) REFERENCES public.workspaces (tenant_id, id),
  CONSTRAINT fk_oci_custodian FOREIGN KEY (tenant_id, custodian_user_id) REFERENCES public.users (tenant_id, id),
  CONSTRAINT fk_oci_recipient FOREIGN KEY (tenant_id, proposed_recipient_id) REFERENCES public.users (tenant_id, id),
  CONSTRAINT uq_oci_scope_id UNIQUE (tenant_id, workspace_id, id),
  CONSTRAINT uq_oci_case_item UNIQUE (offboarding_case_id, item_category, item_id),
  CONSTRAINT chk_oci_category CHECK (
    item_category IN (
      'LEAD', 'DEAL', 'CONVERSATION', 'TICKET', 'PROMISE', 'APPOINTMENT',
      'TASK', 'TASK_OFFER', 'TASK_REVIEW', 'RECURRING_TEMPLATE',
      'QUEUE_MANAGER', 'SCHEDULED_INTENT', 'PENDING_APPROVAL'
    )
  ),
  CONSTRAINT chk_oci_handover_status CHECK (
    handover_status IN ('CUSTODIAN_HOLD', 'PENDING_ACCEPT', 'CONFIRMED', 'REJECTED', 'CANCELLED_BY_MANAGER')
  ),
  CONSTRAINT chk_oci_row_version CHECK (row_version > 0)
);

-- [25/60] M14.Legal_Hold_Scope_Registry — @adr004-group: GROUP_B_GOV @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.legal_hold_scope_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  legal_hold_id uuid NOT NULL,
  target_scope_type varchar(30) NOT NULL,
  target_id uuid NOT NULL,
  target_workspace_id uuid NULL,
  hold_status varchar(20) NOT NULL,
  active_legal_hold_ids uuid[] NOT NULL DEFAULT '{}',
  legal_hold_read_roles jsonb NOT NULL DEFAULT '["FINANCE","PRIVACY","LEGAL_AUDITOR"]'::jsonb,
  review_due_at timestamptz NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now(),
  released_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  row_version bigint NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  CONSTRAINT fk_lhsr_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT uq_lhsr_tenant_id_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_lhsr_hold_target UNIQUE (tenant_id, legal_hold_id, target_scope_type, target_id),
  CONSTRAINT chk_lhsr_status CHECK (hold_status IN ('ACTIVE', 'RELEASED')),
  CONSTRAINT chk_lhsr_row_version CHECK (row_version > 0)
);

CREATE INDEX idx_lhsr_lookup
  ON public.legal_hold_scope_registry (tenant_id, target_scope_type, target_id, hold_status);

-- [26/60] M14.Security_Revocation_Ledger — @adr004-group: GROUP_C @module: M14 @sl00-runtime: ACTIVE
CREATE TABLE public.security_revocation_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  workspace_id uuid NULL,
  branch_id uuid NULL,
  legal_entity_id uuid NULL,
  business_line_id uuid NULL,
  event_kind varchar(40) NOT NULL,
  principal_type varchar(30) NOT NULL,
  principal_id uuid NOT NULL,
  revoked_grant_id uuid NULL,
  acl_epoch bigint NOT NULL,
  permission_version_at_event bigint NOT NULL,
  pre_crash_max_version bigint NULL,
  reason_redacted varchar(500) NOT NULL,
  source_event_id uuid NULL,
  restore_run_id uuid NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL,
  correlation_id uuid NOT NULL,
  CONSTRAINT fk_srl_tenant FOREIGN KEY (tenant_id) REFERENCES public.tenants (id),
  CONSTRAINT chk_srl_event_kind CHECK (
    event_kind IN (
      'USER_SUSPENDED', 'USER_OFFBOARDED', 'MEMBERSHIP_REVOKED', 'ROLE_BINDING_REVOKED',
      'ENTITY_GRANT_REVOKED', 'DELEGATION_REVOKED', 'BREAK_GLASS_REVOKED',
      'PORTAL_CLIENT_REVOKED', 'SERVICE_KEY_REVOKED', 'ACL_EPOCH_JUMP'
    )
  ),
  CONSTRAINT chk_srl_principal_type CHECK (
    principal_type IN ('USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT', 'TENANT_EPOCH')
  ),
  CONSTRAINT chk_srl_epochs CHECK (acl_epoch > 0 AND permission_version_at_event > 0)
);

CREATE INDEX idx_srl_tenant_occurred
  ON public.security_revocation_ledger (tenant_id, occurred_at DESC);

CREATE INDEX idx_srl_principal_epoch
  ON public.security_revocation_ledger (tenant_id, principal_id, acl_epoch, permission_version_at_event);

CREATE TRIGGER trg_srl_append_only
  BEFORE UPDATE OR DELETE ON public.security_revocation_ledger
  FOR EACH ROW EXECUTE FUNCTION public.enforce_append_only_nhom_c();

-- ----------------------------------------------------------------------------
-- Section C: 2 Minimal SECURITY DEFINER Ports (ADR-002, ADR-010 §2)
-- ----------------------------------------------------------------------------

-- Port 1: ResolveConnectionScopeByWebhookEndpoint (M19 Webhook Bootstrap before 6-GUC)
CREATE OR REPLACE FUNCTION public.resolve_connection_scope_by_webhook_endpoint(
  p_provider varchar,
  p_provider_namespace text,
  p_webhook_endpoint_token char(64)
)
RETURNS TABLE (
  connection_id uuid,
  tenant_id uuid,
  workspace_id uuid,
  workspace_type varchar,
  connection_status varchar,
  acting_principal_id uuid,
  permission_version bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    cc.id AS connection_id,
    cc.tenant_id,
    cc.workspace_id,
    ws.workspace_type,
    cc.status AS connection_status,
    sp.id AS acting_principal_id,
    coalesce(ppv.permission_version, 1::bigint) AS permission_version
  FROM public.channel_connections cc
  JOIN public.workspaces ws
    ON ws.tenant_id = cc.tenant_id AND ws.id = cc.workspace_id
  JOIN public.service_principals sp
    ON sp.tenant_id = cc.tenant_id
   AND sp.service_module = 'M19'
   AND sp.key_status = 'ACTIVE'
  LEFT JOIN public.principal_permission_versions ppv
    ON ppv.tenant_id = cc.tenant_id
   AND ppv.principal_type = 'SERVICE_PRINCIPAL'
   AND ppv.principal_id = sp.id
  WHERE cc.provider = p_provider
    AND cc.provider_namespace = p_provider_namespace
    AND (p_webhook_endpoint_token IS NULL OR cc.webhook_endpoint_token = p_webhook_endpoint_token)
    AND cc.status <> 'DISCONNECTED'
  ORDER BY sp.created_at ASC
  LIMIT 1;
END;
$$;

-- Port 2: PORTAL_CLIENT Controlled Write Verification Port (ADR-002, ADR-009)
CREATE OR REPLACE FUNCTION public.verify_portal_client_write_grant(
  p_contract_grant_id uuid,
  p_required_relation text
)
RETURNS TABLE (
  authorized boolean,
  agency_workspace_id uuid,
  client_workspace_id uuid,
  portal_principal_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_tenant_id uuid := public.app_current_tenant_id();
  v_ws_id uuid := public.app_current_workspace_id();
  v_ws_type text := public.app_current_workspace_type();
  v_principal_id uuid := public.app_current_principal_id();
BEGIN
  IF v_tenant_id IS NULL OR v_ws_id IS NULL OR v_principal_id IS NULL OR v_ws_type <> 'CLIENT' THEN
    RETURN QUERY SELECT false, NULL::uuid, NULL::uuid, NULL::uuid;
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    true AS authorized,
    cwg.agency_workspace_id,
    cwg.client_workspace_id,
    pc.id AS portal_principal_id
  FROM public.portal_clients pc
  JOIN public.contract_workspace_grants cwg
    ON cwg.tenant_id = pc.tenant_id
   AND cwg.id = p_contract_grant_id
   AND cwg.client_workspace_id = pc.workspace_id
  WHERE pc.tenant_id = v_tenant_id
    AND pc.workspace_id = v_ws_id
    AND pc.id = v_principal_id
    AND pc.portal_grant_status = 'ACTIVE'
    AND pc.revoked_at IS NULL
    AND now() BETWEEN pc.valid_from AND coalesce(pc.valid_until, 'infinity'::timestamptz)
    AND cwg.revoked_at IS NULL
    AND now() BETWEEN cwg.valid_from AND coalesce(cwg.valid_until, 'infinity'::timestamptz)
    AND cwg.allowed_relations ? p_required_relation
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::uuid, NULL::uuid, NULL::uuid;
  END IF;
END;
$$;
