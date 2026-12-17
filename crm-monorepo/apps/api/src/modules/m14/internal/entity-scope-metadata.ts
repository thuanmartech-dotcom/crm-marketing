import type { C14ResourceType, EntityScopeMetadata } from '@crm/contracts/c14';

const CATALOG_RESOURCES = new Set<C14ResourceType>([
  'BRANCH',
  'LEGAL_ENTITY',
  'BUSINESS_LINE',
  'BRAND',
  'BUSINESS_UNIT',
  'DEPARTMENT',
  'SYSTEM_CALENDAR',
  'SHARED_DICTIONARY',
  'SHARED_TEMPLATE',
]);

const TENANT_WIDE_GOV_RESOURCES = new Set<C14ResourceType>([
  'TENANT',
  'WORKSPACE',
  'PRINCIPAL',
  'USER',
  'SERVICE_PRINCIPAL',
  'ROLE',
  'OFFBOARDING_CASE',
  'LEGAL_HOLD_SCOPE_REGISTRY',
  'SECURITY_REVOCATION_LEDGER',
  'POLICY_DEFINITION',
  'POLICY_VERSION',
  'APPROVAL_MATRIX_RULE',
  'AUTH_SESSION_POLICY',
  'USER_SESSION',
  'BREAK_GLASS_REQUEST',
  'SECURITY_ANOMALY_ALERT',
  'FEATURE_FLAG_CONFIG',
  'INTERNAL_OUTBOX_EVENT',
  'INTERNAL_DEAD_LETTER_QUEUE',
  'AUDIT_LOG',
  'BACKUP_DRILL_LOG',
  'RETENTION_POLICY',
  'LEGAL_DEADLINE_POLICY',
  'PROCESSING_RECORD',
  'VENDOR_DATA_FLOW',
  'LEGAL_HOLD',
  'PRIVACY_REQUEST',
  'DATA_INCIDENT',
  'DELETION_LEDGER',
  'PERMISSION_CACHE_VERSION',
  'QUEUE_LANE_CONFIG',
  'INTERNAL_NOTIFICATION',
]);

/**
 * SEC06 Resources strictly forbidden to TECH_ADMIN unless covered by an active Break-Glass grant.
 */
export const SEC06_BUSINESS_AND_PAYROLL_RESOURCES = new Set<C14ResourceType>([
  'CONTACT',
  'ACCOUNT',
  'CONTACT_POINT',
  'LEAD',
  'DEAL',
  'ACTIVITY',
  'CONVERSATION',
  'MESSAGE',
  'QUOTE',
  'QUOTE_REVISION',
  'ORDER',
  'CONTRACT',
  'PAYMENT',
  'PAYMENT_OBLIGATION',
  'PAYMENT_ALLOCATION',
  'BANK_ACCOUNT',
  'COMMISSION',
  'COMMISSION_ENTRY',
  'COMMISSION_PAYOUT_BATCH',
  'TICKET',
  'PROJECT',
  'DELIVERABLE',
  'TASK',
  'EMPLOYEE',
  'EMPLOYMENT_CONTRACT',
  'ATTENDANCE',
  'LEAVE_REQUEST',
  'PAYROLL',
  'PARTNER_DATASET',
  'PARTNER_REPORT',
  'PNL_REPORT',
]);

export const LEGAL_ENTITY_ENFORCED_RESOURCES = new Set<C14ResourceType>([
  'QUOTE',
  'CONTRACT',
  'ORDER',
  'PAYMENT',
  'PAYMENT_OBLIGATION',
  'BANK_ACCOUNT',
  'COMMISSION',
  'EMPLOYEE',
  'EMPLOYMENT_CONTRACT',
  'PAYROLL',
  'DPA_CONTRACT',
]);

export const PAYROLL_SENSITIVE_RESOURCES = new Set<C14ResourceType>([
  'PAYROLL',
  'EMPLOYEE',
  'EMPLOYMENT_CONTRACT',
]);

/**
 * Entity-Mapped Metadata Registry (`ADR-002 §3` & `C14 §2.3`).
 */
export function resolveEntityScopeMetadata(resourceType: C14ResourceType): EntityScopeMetadata {
  const isCatalog = CATALOG_RESOURCES.has(resourceType);
  const allowTenantWide = isCatalog || TENANT_WIDE_GOV_RESOURCES.has(resourceType);

  if (resourceType === 'TASK') {
    return {
      resource_type: resourceType,
      workspace_col: 'workspace_id',
      branch_col: 'branch_id',
      team_col: 'team_id',
      legal_entity_col: 'legal_entity_id',
      sensitivity_col: 'sensitivity_level',
      visibility_col: 'visibility',
      owner_cols: ['assignee_user_id', 'requester_id'],
      reviewer_col: 'reviewer_id',
      collaborator_exists_sql:
        'EXISTS (SELECT 1 FROM task_participants tp WHERE tp.task_id = t.id AND tp.user_id = :principal_id)',
      account_col: 'account_id',
      legal_hold_col: 'active_legal_hold_ids',
      allow_unbranched_records: false,
      allow_tenant_wide_scope: false,
      is_catalog_entity: false,
    };
  }

  if (resourceType === 'PROJECT') {
    return {
      resource_type: resourceType,
      workspace_col: 'workspace_id',
      branch_col: 'branch_id',
      team_col: 'team_id',
      legal_entity_col: 'legal_entity_id',
      sensitivity_col: null,
      visibility_col: 'visibility',
      owner_cols: ['project_owner_id'],
      reviewer_col: null,
      collaborator_exists_sql: null,
      account_col: 'client_account_id',
      legal_hold_col: 'active_legal_hold_ids',
      allow_unbranched_records: false,
      allow_tenant_wide_scope: false,
      is_catalog_entity: false,
    };
  }

  return {
    resource_type: resourceType,
    workspace_col: 'workspace_id',
    branch_col: 'branch_id',
    team_col: null,
    legal_entity_col: 'legal_entity_id',
    sensitivity_col: null,
    visibility_col: null,
    owner_cols: ['created_by'],
    reviewer_col: null,
    collaborator_exists_sql: null,
    account_col: null,
    legal_hold_col: 'active_legal_hold_ids',
    allow_unbranched_records: allowTenantWide,
    allow_tenant_wide_scope: allowTenantWide,
    is_catalog_entity: isCatalog,
  };
}

/**
 * Compiles the 6-layer AND SQL-safe parameterized predicate AST (`ADR-002 §3`, `C14 §2.3`).
 */
export function buildSixLayerScopePredicateAst(meta: EntityScopeMetadata): string {
  const ownerClause =
    meta.owner_cols.length > 0
      ? meta.owner_cols.map((col) => `${col} = :principal_id`).join(' OR ')
      : 'FALSE';

  const reviewerClause = meta.reviewer_col ? `${meta.reviewer_col} = :principal_id` : 'FALSE';
  const collabClause = meta.collaborator_exists_sql ?? 'FALSE';
  const branchGuard = meta.branch_col
    ? `((${meta.branch_col} IS NOT NULL AND ${meta.branch_col} = ANY(:allowed_branch_ids)) OR (${meta.branch_col} IS NULL AND :allow_unbranched_records = true))`
    : 'TRUE';
  const sensitivityGuard = meta.sensitivity_col
    ? `(${meta.sensitivity_col} IS NULL OR ${meta.sensitivity_col} <> 'RESTRICTED')`
    : 'TRUE';
  const accountAllow = meta.account_col
    ? `${meta.account_col} = ANY(:granted_account_ids)`
    : 'FALSE';
  const accountDeny = meta.account_col
    ? `(${meta.account_col} IS NULL OR ${meta.account_col} <> ALL(:explicit_deny_account_ids))`
    : 'TRUE';
  const legalEntityGuard = meta.legal_entity_col
    ? `(:enforced_legal_entity_ids IS NULL OR ${meta.legal_entity_col} = ANY(:enforced_legal_entity_ids))`
    : 'TRUE';

  const visibilityGuard = meta.visibility_col
    ? `(${meta.visibility_col} IS NULL OR ${meta.visibility_col} NOT IN ('PERSONAL', 'PRIVATE', 'EXPLICIT') OR (${ownerClause}) OR (${meta.visibility_col} = 'EXPLICIT' AND (${collabClause} OR id = ANY(:explicit_personal_share_grant_ids))) OR id = ANY(:explicit_personal_share_grant_ids))`
    : 'TRUE';

  const layer1 = `(tenant_id = :tenant_id AND ${legalEntityGuard})`;
  const wsBranch1 = `(${meta.workspace_col} = :workspace_id AND (:scope_mode = 'ALL_WORKSPACE_BY_ROLE' OR (:scope_mode = 'BRANCH_SCOPED_BY_ROLE' AND ${branchGuard} AND ${sensitivityGuard}) OR (${ownerClause}) OR (${reviewerClause}) OR (${collabClause}) OR (${accountAllow}) OR id = ANY(:explicit_allow_entity_ids) OR delegation_match(:active_delegations, ${meta.branch_col ?? 'NULL'}, id, :requested_relation_or_action) OR break_glass_match(:active_break_glass_scopes, :workspace_id, ${meta.branch_col ?? 'NULL'}, :resource_type, id)))`;
  const wsBranch2 = `(${meta.workspace_col} <> :workspace_id AND CONCAT(:resource_type, ':', id::text) = ANY(:verified_bridge_keys) AND :requested_relation_or_action = ANY(:verified_bridge_allowed_relations))`;
  const wsBranch3 = `(${meta.workspace_col} IS NULL AND :allow_tenant_wide_scope = true AND (:is_catalog_entity = true OR :workspace_type IN ('AGENCY', 'SYSTEM')))`;
  const layer2 = `(${wsBranch1} OR ${wsBranch2} OR ${wsBranch3})`;
  const layer3 = `(${visibilityGuard})`;
  const layer6 = `(NOT (:has_matching_role_deny_in_scope) AND (id <> ALL(:explicit_deny_entity_grant_ids)) AND ${accountDeny} AND (cardinality(${meta.legal_hold_col}) = 0 OR :principal_has_legal_hold_read_role = true))`;

  return `${layer1} AND ${layer2} AND ${layer3} AND ${layer6}`;
}
