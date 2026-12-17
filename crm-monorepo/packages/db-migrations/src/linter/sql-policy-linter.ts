import fs from 'node:fs';
import path from 'node:path';

export type Adr004Group = 'GROUP_A' | 'GROUP_B_CAT' | 'GROUP_B_GOV' | 'GROUP_C';

export interface SqlMigrationFile {
  filename: string;
  content: string;
}

export interface SqlLintViolation {
  ruleId: string;
  severity: 'error';
  file: string;
  table?: string;
  message: string;
}

export interface SqlLintResult {
  passed: boolean;
  filesChecked: number;
  tablesChecked: number;
  violations: SqlLintViolation[];
  groupCounts: Record<Adr004Group, number>;
}

export interface SqlLintOptions {
  strictSl00Catalog?: boolean;
}

export const EXPECTED_SL00_TABLES: Readonly<Record<string, Adr004Group>> = {
  // M14 (26)
  tenants: 'GROUP_B_GOV',
  principals: 'GROUP_B_GOV',
  legal_entities: 'GROUP_B_CAT',
  branches: 'GROUP_B_CAT',
  business_lines: 'GROUP_B_CAT',
  brands: 'GROUP_B_CAT',
  business_units: 'GROUP_B_CAT',
  departments: 'GROUP_B_CAT',
  workspaces: 'GROUP_B_GOV',
  users: 'GROUP_B_GOV',
  service_principals: 'GROUP_B_GOV',
  principal_permission_versions: 'GROUP_B_GOV',
  roles: 'GROUP_B_GOV',
  teams: 'GROUP_A',
  memberships: 'GROUP_A',
  role_bindings: 'GROUP_A',
  entity_team_grants: 'GROUP_A',
  break_glass_grants: 'GROUP_A',
  delegations: 'GROUP_A',
  workspace_account_links: 'GROUP_A',
  contract_workspace_grants: 'GROUP_A',
  portal_clients: 'GROUP_A',
  offboarding_cases: 'GROUP_B_GOV',
  offboarding_checklist_items: 'GROUP_A',
  legal_hold_scope_registry: 'GROUP_B_GOV',
  security_revocation_ledger: 'GROUP_C',
  // M23 (15)
  system_calendars: 'GROUP_B_CAT',
  policy_definitions: 'GROUP_B_GOV',
  policy_versions: 'GROUP_B_GOV',
  approval_matrix_rules: 'GROUP_B_GOV',
  approval_requests: 'GROUP_A',
  approval_decisions: 'GROUP_C',
  auth_session_policies: 'GROUP_B_GOV',
  user_sessions: 'GROUP_B_GOV',
  break_glass_requests: 'GROUP_B_GOV',
  security_anomaly_alerts: 'GROUP_B_GOV',
  feature_flag_configs: 'GROUP_B_GOV',
  internal_outbox_events: 'GROUP_B_GOV',
  internal_dead_letter_queue: 'GROUP_B_GOV',
  audit_logs: 'GROUP_C',
  backup_drill_logs: 'GROUP_C',
  // M20 (12)
  retention_policies: 'GROUP_B_GOV',
  legal_deadline_policies: 'GROUP_B_GOV',
  processing_records: 'GROUP_B_GOV',
  vendor_data_flows: 'GROUP_B_GOV',
  legal_holds: 'GROUP_B_GOV',
  privacy_requests: 'GROUP_B_GOV',
  data_incidents: 'GROUP_B_GOV',
  consent_logs: 'GROUP_C',
  consent_state: 'GROUP_A',
  endpoint_suppressions: 'GROUP_A',
  deletion_ledger: 'GROUP_C',
  placeholder_vault: 'GROUP_A',
  // M19 (3)
  channel_connections: 'GROUP_A',
  outbound_intents: 'GROUP_A',
  send_attempts: 'GROUP_C',
  // M24 (4)
  permission_cache_versions: 'GROUP_B_GOV',
  queue_lane_configs: 'GROUP_B_GOV',
  read_model_projections: 'GROUP_A',
  internal_notifications: 'GROUP_B_GOV',
};

export const SL00_HMAC_TRACKED_TABLES = new Set([
  'outbound_intents',
  'endpoint_suppressions',
  'consent_logs',
  'consent_state',
  'privacy_requests',
  'deletion_ledger',
]);

export const ALLOWED_SL00_EXTENSIONS = new Set([
  'pgcrypto',
  'btree_gist',
  'pg_trgm',
  'unaccent',
]);

export const REQUIRED_RUNTIME_ROLES = [
  'app_runtime_role',
  'worker_runtime_role',
  'privacy_erasure_system_role',
  'maintenance_compliance_role',
] as const;

const MUTABLE_BASE_COLUMNS = [
  'id',
  'tenant_id',
  'workspace_id',
  'branch_id',
  'legal_entity_id',
  'business_line_id',
  'created_at',
  'updated_at',
  'created_by',
  'updated_by',
  'row_version',
  'archived_at',
] as const;

const GROUP_C_REQUIRED_COLUMNS = [
  'id',
  'tenant_id',
  'workspace_id',
  'branch_id',
  'legal_entity_id',
  'business_line_id',
  'occurred_at',
  'received_at',
  'created_at',
  'created_by',
  'correlation_id',
] as const;

const GROUP_C_FORBIDDEN_COLUMNS = [
  'updated_at',
  'updated_by',
  'row_version',
  'archived_at',
] as const;

interface ParsedTable {
  name: string;
  file: string;
  group: Adr004Group | null;
  body: string;
  trailingClause: string;
  columns: Map<string, string>;
}

function stripSqlLineComments(sql: string): string {
  return sql
    .split(/\r?\n/)
    .map((line) => {
      const idx = line.indexOf('--');
      return idx >= 0 ? line.slice(0, idx) : line;
    })
    .join('\n');
}

function parseCreateTables(files: SqlMigrationFile[]): ParsedTable[] {
  const tables: ParsedTable[] = [];

  for (const file of files) {
    const createRegex =
      /(?:[ \t]*--[^\r\n]*@adr004-group:\s*(GROUP_A|GROUP_B_CAT|GROUP_B_GOV|GROUP_C)[^\r\n]*\r?\n(?:[ \t]*--[^\r\n]*\r?\n){0,3})?[ \t]*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-z_][a-z0-9_]*)\s*\(/gi;

    let match: RegExpExecArray | null;
    while ((match = createRegex.exec(file.content)) !== null) {
      const groupRaw = match[1];
      const tableName = match[2]?.toLowerCase();
      if (!tableName) continue;

      // Ignore dynamic partition CREATE TABLE inside PL/pgSQL format strings
      const openParenPos = createRegex.lastIndex - 1;
      let depth = 0;
      let closeParenPos = -1;
      for (let i = openParenPos; i < file.content.length; i++) {
        const ch = file.content[i];
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0) {
            closeParenPos = i;
            break;
          }
        }
      }
      if (closeParenPos === -1) continue;

      const semicolonPos = file.content.indexOf(';', closeParenPos);
      const body = file.content.slice(openParenPos + 1, closeParenPos);
      const trailingClause =
        semicolonPos >= 0
          ? file.content.slice(closeParenPos + 1, semicolonPos)
          : '';

      const columns = new Map<string, string>();
      for (const rawLine of body.split(/\r?\n/)) {
        const clean = rawLine.replace(/--.*$/, '').trim();
        if (!clean) continue;
        if (
          /^(CONSTRAINT|PRIMARY\s+KEY|UNIQUE|FOREIGN\s+KEY|CHECK|EXCLUDE)\b/i.test(clean)
        ) {
          continue;
        }
        const colMatch = /^([a-z_][a-z0-9_]*)\s+(.+)$/i.exec(clean);
        if (colMatch?.[1] && colMatch[2]) {
          columns.set(colMatch[1].toLowerCase(), colMatch[2]);
        }
      }

      tables.push({
        name: tableName,
        file: file.filename,
        group: (groupRaw as Adr004Group | undefined) ?? null,
        body,
        trailingClause,
        columns,
      });
    }
  }

  return tables;
}

export function lintMigrationFiles(
  files: SqlMigrationFile[],
  options: SqlLintOptions = {},
): SqlLintResult {
  const strictSl00Catalog = options.strictSl00Catalog ?? true;
  const violations: SqlLintViolation[] = [];
  const combinedSql = files.map((f) => f.content).join('\n');
  const combinedNoComments = files
    .map((f) => stripSqlLineComments(f.content))
    .join('\n');

  // Rule 1: Extensions (only 4 allowed in SL00; vector explicitly forbidden until SL07B)
  for (const file of files) {
    const noComments = stripSqlLineComments(file.content);
    const extRegex = /CREATE\s+EXTENSION\s+(?:IF\s+NOT\s+EXISTS\s+)?["']?([a-z0-9_]+)["']?/gi;
    let extMatch: RegExpExecArray | null;
    while ((extMatch = extRegex.exec(noComments)) !== null) {
      const extName = extMatch[1]?.toLowerCase() ?? '';
      if (extName === 'vector' || extName === 'pgvector') {
        violations.push({
          ruleId: 'SL00-FORBIDDEN-VECTOR-EXTENSION',
          severity: 'error',
          file: file.filename,
          message:
            'pgvector extension ("vector") is strictly forbidden in SL00 (deferred until SL07B per ADR-010 & DEC-20261216-STAGE-GATE-SL00)',
        });
      } else if (!ALLOWED_SL00_EXTENSIONS.has(extName)) {
        violations.push({
          ruleId: 'SL00-UNAUTHORIZED-EXTENSION',
          severity: 'error',
          file: file.filename,
          message: `Extension "${extName}" is outside the 4 authorized SL00 extensions (pgcrypto, btree_gist, pg_trgm, unaccent)`,
        });
      }
    }
  }

  // Rule 2: Roles security (NOSUPERUSER NOBYPASSRLS; NOINHERIT for maintenance_compliance_role)
  for (const file of files) {
    const noComments = stripSqlLineComments(file.content);
    const roleStmtRegex = /(?:CREATE|ALTER)\s+ROLE\s+([a-z_][a-z0-9_]*)\b([^;]*);/gi;
    let roleMatch: RegExpExecArray | null;
    while ((roleMatch = roleStmtRegex.exec(noComments)) !== null) {
      const roleName = roleMatch[1]?.toLowerCase() ?? '';
      const opts = roleMatch[2] ?? '';
      if (/\b(?<!NO)SUPERUSER\b/i.test(opts) || /\b(?<!NO)BYPASSRLS\b/i.test(opts)) {
        violations.push({
          ruleId: 'ADR002-FORBIDDEN-ROLE-PRIVILEGE',
          severity: 'error',
          file: file.filename,
          message: `Role "${roleName}" MUST NEVER grant SUPERUSER or BYPASSRLS (INV-13)`,
        });
      }
      if (
        (REQUIRED_RUNTIME_ROLES as readonly string[]).includes(roleName) &&
        (!/\bNOSUPERUSER\b/i.test(opts) || !/\bNOBYPASSRLS\b/i.test(opts))
      ) {
        violations.push({
          ruleId: 'ADR002-RUNTIME-ROLE-HARDENING',
          severity: 'error',
          file: file.filename,
          message: `Runtime role "${roleName}" must explicitly specify NOSUPERUSER and NOBYPASSRLS`,
        });
      }
      if (
        roleName === 'maintenance_compliance_role' &&
        !/\bNOINHERIT\b/i.test(opts)
      ) {
        violations.push({
          ruleId: 'ADR007-MAINTENANCE-ROLE-NOINHERIT',
          severity: 'error',
          file: file.filename,
          message:
            'maintenance_compliance_role must explicitly specify NOINHERIT (ADR-007 & SL00 §4.3)',
        });
      }
    }
  }

  if (strictSl00Catalog) {
    for (const requiredRole of ['migration_owner_role', ...REQUIRED_RUNTIME_ROLES]) {
      const rolePattern = new RegExp(`CREATE\\s+ROLE\\s+${requiredRole}\\b`, 'i');
      if (!rolePattern.test(combinedNoComments)) {
        violations.push({
          ruleId: 'SL00-MISSING-ROLE',
          severity: 'error',
          file: 'migrations',
          message: `Missing required SL00 PostgreSQL role "${requiredRole}"`,
        });
      }
    }
  }

  // Parse all CREATE TABLE statements
  const parsedTables = parseCreateTables(files);
  const seenTables = new Map<string, ParsedTable>();
  const groupCounts: Record<Adr004Group, number> = {
    GROUP_A: 0,
    GROUP_B_CAT: 0,
    GROUP_B_GOV: 0,
    GROUP_C: 0,
  };

  for (const table of parsedTables) {
    if (seenTables.has(table.name)) {
      violations.push({
        ruleId: 'SL00-DUPLICATE-TABLE',
        severity: 'error',
        file: table.file,
        table: table.name,
        message: `Duplicate CREATE TABLE definition for "${table.name}"`,
      });
      continue;
    }
    seenTables.set(table.name, table);

    const group = table.group ?? EXPECTED_SL00_TABLES[table.name] ?? null;
    if (!table.group) {
      violations.push({
        ruleId: 'ADR004-MISSING-GROUP-TAG',
        severity: 'error',
        file: table.file,
        table: table.name,
        message: `Table "${table.name}" is missing required @adr004-group metadata header`,
      });
    } else {
      groupCounts[table.group]++;
    }

    if (strictSl00Catalog) {
      const expectedGroup = EXPECTED_SL00_TABLES[table.name];
      if (!expectedGroup) {
        violations.push({
          ruleId: 'SL00-OUT-OF-SCOPE-TABLE',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `Table "${table.name}" is NOT in the authorized 60-table SL00 Core Kernel catalog (DEC-20261216-STAGE-GATE-SL00)`,
        });
      } else if (table.group && table.group !== expectedGroup) {
        violations.push({
          ruleId: 'ADR004-GROUP-MISMATCH',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `Table "${table.name}" declared as ${table.group} but SL00 spec requires ${expectedGroup}`,
        });
      }
    }

    // Rule 4: ADR-004 base columns & unique constraints
    const bodyNoComments = stripSqlLineComments(table.body);
    if (group === 'GROUP_A' || group === 'GROUP_B_CAT' || group === 'GROUP_B_GOV') {
      for (const col of MUTABLE_BASE_COLUMNS) {
        if (!table.columns.has(col)) {
          violations.push({
            ruleId: 'ADR004-MISSING-BASE-COLUMN',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `${group} table "${table.name}" is missing required ADR-004 base column "${col}"`,
          });
        }
      }
      if (group === 'GROUP_A') {
        const wsCol = table.columns.get('workspace_id') ?? '';
        if (!/\bNOT\s+NULL\b/i.test(wsCol)) {
          violations.push({
            ruleId: 'ADR004-GROUP-A-WORKSPACE-NOT-NULL',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `GROUP_A table "${table.name}" must define workspace_id NOT NULL`,
          });
        }
        if (!/UNIQUE\s*\(\s*tenant_id\s*,\s*workspace_id\s*,\s*id\s*\)/i.test(bodyNoComments)) {
          violations.push({
            ruleId: 'ADR004-GROUP-A-COMPOSITE-UNIQUE',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `GROUP_A table "${table.name}" must define UNIQUE (tenant_id, workspace_id, id)`,
          });
        }
      } else {
        if (!/UNIQUE\s*\(\s*tenant_id\s*,\s*id\s*\)/i.test(bodyNoComments)) {
          violations.push({
            ruleId: 'ADR004-GROUP-B-COMPOSITE-UNIQUE',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `${group} table "${table.name}" must define UNIQUE (tenant_id, id)`,
          });
        }
      }
    } else if (group === 'GROUP_C') {
      for (const col of GROUP_C_REQUIRED_COLUMNS) {
        if (!table.columns.has(col)) {
          violations.push({
            ruleId: 'ADR004-GROUP-C-MISSING-COLUMN',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `GROUP_C table "${table.name}" is missing required append-only base column "${col}"`,
          });
        }
      }
      for (const forbidden of GROUP_C_FORBIDDEN_COLUMNS) {
        if (table.columns.has(forbidden)) {
          violations.push({
            ruleId: 'ADR004-GROUP-C-MUTABLE-COLUMN',
            severity: 'error',
            file: table.file,
            table: table.name,
            message: `GROUP_C append-only table "${table.name}" MUST NOT contain mutable column "${forbidden}"`,
          });
        }
      }
    }

    // Rule 5: ENABLE + FORCE RLS + Fail-Closed Policy
    const enableRlsRegex = new RegExp(
      `ALTER\\s+TABLE\\s+(?:public\\.)?${table.name}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`,
      'i',
    );
    const forceRlsRegex = new RegExp(
      `ALTER\\s+TABLE\\s+(?:public\\.)?${table.name}\\s+FORCE\\s+ROW\\s+LEVEL\\s+SECURITY`,
      'i',
    );
    if (!enableRlsRegex.test(combinedNoComments)) {
      violations.push({
        ruleId: 'ADR002-MISSING-ENABLE-RLS',
        severity: 'error',
        file: table.file,
        table: table.name,
        message: `Table "${table.name}" is missing ALTER TABLE ... ENABLE ROW LEVEL SECURITY`,
      });
    }
    if (!forceRlsRegex.test(combinedNoComments)) {
      violations.push({
        ruleId: 'ADR002-MISSING-FORCE-RLS',
        severity: 'error',
        file: table.file,
        table: table.name,
        message: `Table "${table.name}" is missing ALTER TABLE ... FORCE ROW LEVEL SECURITY`,
      });
    }

    const policyRegex = new RegExp(
      `CREATE\\s+POLICY\\s+[a-z_][a-z0-9_]*\\s+ON\\s+(?:public\\.)?${table.name}\\b([^;]*);`,
      'gi',
    );
    const policyBodies: string[] = [];
    let polMatch: RegExpExecArray | null;
    while ((polMatch = policyRegex.exec(combinedNoComments)) !== null) {
      if (polMatch[1]) policyBodies.push(polMatch[1]);
    }
    if (policyBodies.length === 0) {
      violations.push({
        ruleId: 'ADR002-MISSING-RLS-POLICY',
        severity: 'error',
        file: table.file,
        table: table.name,
        message: `Table "${table.name}" has no CREATE POLICY definition`,
      });
    } else {
      const allPoliciesText = policyBodies.join('\n');
      if (
        !/nullif\s*\(\s*current_setting\s*\(\s*'app\.current_tenant_id'\s*,\s*true\s*\)\s*,\s*''\s*\)\s*::\s*uuid/i.test(
          allPoliciesText,
        )
      ) {
        violations.push({
          ruleId: 'ADR002-POLICY-NOT-FAIL-CLOSED',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `RLS policy on "${table.name}" must use fail-closed nullif(current_setting('app.current_tenant_id', true), '')::uuid`,
        });
      }
      if (
        group === 'GROUP_B_GOV' &&
        !/current_setting\s*\(\s*'app\.current_workspace_type'\s*,\s*true\s*\)\s*IN\s*\(\s*'AGENCY'\s*,\s*'SYSTEM'\s*\)/i.test(
          allPoliciesText,
        )
      ) {
        violations.push({
          ruleId: 'ADR002-GROUP-B-GOV-WORKSPACE-LOCK',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `GROUP_B_GOV table "${table.name}" must enforce app.current_workspace_type IN ('AGENCY', 'SYSTEM')`,
        });
      }
    }

    // Rule 6: Nhóm C REVOKE UPDATE, DELETE + Append-only trigger
    if (group === 'GROUP_C') {
      const revokeRegex = new RegExp(
        `REVOKE\\s+UPDATE\\s*,\\s*DELETE\\s+ON\\s+(?:TABLE\\s+)?(?:public\\.)?${table.name}\\s+FROM\\s+([^;]+);`,
        'i',
      );
      const revMatch = revokeRegex.exec(combinedNoComments);
      if (!revMatch?.[1]) {
        violations.push({
          ruleId: 'ADR004-GROUP-C-MISSING-REVOKE',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `GROUP_C table "${table.name}" must explicitly REVOKE UPDATE, DELETE from all 4 runtime roles`,
        });
      } else {
        for (const role of REQUIRED_RUNTIME_ROLES) {
          if (!new RegExp(`\\b${role}\\b`, 'i').test(revMatch[1])) {
            violations.push({
              ruleId: 'ADR004-GROUP-C-REVOKE-MISSING-ROLE',
              severity: 'error',
              file: table.file,
              table: table.name,
              message: `REVOKE UPDATE, DELETE on GROUP_C table "${table.name}" is missing runtime role "${role}"`,
            });
          }
        }
      }

      const trigRegex = new RegExp(
        `CREATE\\s+TRIGGER\\s+[a-z_][a-z0-9_]*\\s+BEFORE\\s+UPDATE\\s+OR\\s+DELETE\\s+ON\\s+(?:public\\.)?${table.name}\\b`,
        'i',
      );
      if (!trigRegex.test(combinedNoComments)) {
        violations.push({
          ruleId: 'ADR004-GROUP-C-MISSING-TRIGGER',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `GROUP_C table "${table.name}" must attach a BEFORE UPDATE OR DELETE append-only trigger`,
        });
      }
    }

    // Rule 7: numeric(18,2) NaN / Infinity guard
    if (/numeric\s*\(\s*18\s*,\s*2\s*\)/i.test(bodyNoComments)) {
      const hasNanGuard = /'NaN'::numeric/i.test(bodyNoComments);
      const hasInfGuard =
        /'Infinity'::numeric/i.test(bodyNoComments) &&
        /'-Infinity'::numeric/i.test(bodyNoComments);
      if (!hasNanGuard || !hasInfGuard) {
        violations.push({
          ruleId: 'ADR010-NUMERIC-FINITE-GUARD',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `Table "${table.name}" uses numeric(18,2) without CHECK guard rejecting 'NaN', 'Infinity', and '-Infinity'`,
        });
      }
    }

    // Rule 8: No premature PARTITION BY on Nhóm A / Nhóm B tables
    if (/PARTITION\s+BY\b/i.test(table.trailingClause)) {
      if (group !== 'GROUP_C' || table.name !== 'audit_logs') {
        violations.push({
          ruleId: 'ADR010-FORBIDDEN-PREMATURE-PARTITION',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `Table "${table.name}" (${group ?? 'UNKNOWN'}) MUST NOT use PARTITION BY in SL00 (only M23.Audit_Logs is range-partitioned per ADR-010 §5)`,
        });
      }
    }

    // Rule 9: ADR-007 hmac_key_version on all 6 HMAC-tracked tables
    if (SL00_HMAC_TRACKED_TABLES.has(table.name)) {
      const hmacCol = table.columns.get('hmac_key_version') ?? '';
      if (!/varchar\s*\(\s*30\s*\)\s+NOT\s+NULL/i.test(hmacCol)) {
        violations.push({
          ruleId: 'ADR007-MISSING-HMAC-KEY-VERSION',
          severity: 'error',
          file: table.file,
          table: table.name,
          message: `ADR-007 table "${table.name}" must define column hmac_key_version varchar(30) NOT NULL`,
        });
      }
    }
  }

  // Strict 60-table SL00 catalog completeness check
  if (strictSl00Catalog) {
    for (const expectedTable of Object.keys(EXPECTED_SL00_TABLES)) {
      if (!seenTables.has(expectedTable)) {
        violations.push({
          ruleId: 'SL00-MISSING-CATALOG-TABLE',
          severity: 'error',
          file: 'migrations',
          table: expectedTable,
          message: `Missing required SL00 table "${expectedTable}" from migrations 0001..0006`,
        });
      }
    }
    if (seenTables.size !== 60) {
      violations.push({
        ruleId: 'SL00-EXACT-TABLE-COUNT',
        severity: 'error',
        file: 'migrations',
        message: `Expected exactly 60 SL00 tables, found ${seenTables.size}`,
      });
    }
  }

  // Sanity: forbid CREATE EXTENSION vector anywhere even in comments? No, comments document the prohibition; noComments already checked!
  void combinedSql;

  return {
    passed: violations.length === 0,
    filesChecked: files.length,
    tablesChecked: seenTables.size,
    violations,
    groupCounts,
  };
}

export function lintMigrationsDirectory(
  migrationsDir: string,
  options: SqlLintOptions = {},
): SqlLintResult {
  const entries = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  const files: SqlMigrationFile[] = entries.map((filename) => ({
    filename,
    content: fs.readFileSync(path.join(migrationsDir, filename), 'utf8'),
  }));

  return lintMigrationFiles(files, options);
}
