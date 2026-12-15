import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  lintMigrationFiles,
  lintMigrationsDirectory,
} from '../src/linter/sql-policy-linter.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(currentDir, '..', 'migrations');

describe('Custom SQL Migration Policy Linter (SL00 GAP-04 PR #1)', () => {
  it('passes 100% on actual migrations 0001..0006 with exact 60 SL00 tables and 0 violations', () => {
    const result = lintMigrationsDirectory(migrationsDir, {
      strictSl00Catalog: true,
    });

    expect(result.violations).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.filesChecked).toBe(6);
    expect(result.tablesChecked).toBe(60);
    expect(result.groupCounts).toEqual({
      GROUP_A: 17,
      GROUP_B_CAT: 7,
      GROUP_B_GOV: 29,
      GROUP_C: 7,
    });
  });

  it('rejects pgvector CREATE EXTENSION vector in SL00', () => {
    const result = lintMigrationFiles(
      [
        {
          filename: '0099_bad_vector.sql',
          content: 'CREATE EXTENSION IF NOT EXISTS vector;',
        },
      ],
      { strictSl00Catalog: false },
    );

    expect(result.passed).toBe(false);
    expect(result.violations.some((v) => v.ruleId === 'SL00-FORBIDDEN-VECTOR-EXTENSION')).toBe(true);
  });

  it('rejects missing FORCE RLS, mutable columns on GROUP_C, missing REVOKE, unguarded numeric(18,2), and premature PARTITION BY on GROUP_A', () => {
    const badSql = `
      CREATE ROLE app_runtime_role LOGIN BYPASSRLS;

      -- @adr004-group: GROUP_A
      CREATE TABLE public.bad_group_a (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        workspace_id uuid NOT NULL,
        branch_id uuid NULL,
        legal_entity_id uuid NULL,
        business_line_id uuid NULL,
        amount numeric(18,2) NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        created_by uuid NOT NULL,
        updated_by uuid NOT NULL,
        row_version bigint NOT NULL,
        archived_at timestamptz NULL,
        UNIQUE (tenant_id, workspace_id, id)
      ) PARTITION BY RANGE (created_at);

      ALTER TABLE public.bad_group_a ENABLE ROW LEVEL SECURITY;
      CREATE POLICY p_bad_a ON public.bad_group_a
        USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid);

      -- @adr004-group: GROUP_C
      CREATE TABLE public.bad_group_c (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        workspace_id uuid NOT NULL,
        branch_id uuid NULL,
        legal_entity_id uuid NULL,
        business_line_id uuid NULL,
        occurred_at timestamptz NOT NULL,
        received_at timestamptz NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        created_by uuid NOT NULL,
        correlation_id uuid NOT NULL
      );

      ALTER TABLE public.bad_group_c ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.bad_group_c FORCE ROW LEVEL SECURITY;
      CREATE POLICY p_bad_c ON public.bad_group_c
        USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid);

      -- @adr004-group: GROUP_B_GOV
      CREATE TABLE public.bad_group_bgov (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        workspace_id uuid NULL,
        branch_id uuid NULL,
        legal_entity_id uuid NULL,
        business_line_id uuid NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        created_by uuid NOT NULL,
        updated_by uuid NOT NULL,
        row_version bigint NOT NULL,
        archived_at timestamptz NULL,
        UNIQUE (tenant_id, id)
      );

      ALTER TABLE public.bad_group_bgov ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.bad_group_bgov FORCE ROW LEVEL SECURITY;
      CREATE POLICY p_bad_bgov ON public.bad_group_bgov
        USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '')::uuid);
    `;

    const result = lintMigrationFiles(
      [{ filename: '0099_negative_cases.sql', content: badSql }],
      { strictSl00Catalog: false },
    );

    const ruleIds = new Set(result.violations.map((v) => v.ruleId));
    expect(result.passed).toBe(false);
    expect(ruleIds.has('ADR002-FORBIDDEN-ROLE-PRIVILEGE')).toBe(true);
    expect(ruleIds.has('ADR002-MISSING-FORCE-RLS')).toBe(true);
    expect(ruleIds.has('ADR010-NUMERIC-FINITE-GUARD')).toBe(true);
    expect(ruleIds.has('ADR010-FORBIDDEN-PREMATURE-PARTITION')).toBe(true);
    expect(ruleIds.has('ADR004-GROUP-C-MUTABLE-COLUMN')).toBe(true);
    expect(ruleIds.has('ADR004-GROUP-C-MISSING-REVOKE')).toBe(true);
    expect(ruleIds.has('ADR004-GROUP-C-MISSING-TRIGGER')).toBe(true);
    expect(ruleIds.has('ADR002-GROUP-B-GOV-WORKSPACE-LOCK')).toBe(true);
  });

  it('rejects unauthorized SL01-SL11 tables under strictSl00Catalog', () => {
    const result = lintMigrationFiles(
      [
        {
          filename: '0007_unauthorized_sl02.sql',
          content: `
            -- @adr004-group: GROUP_A
            CREATE TABLE public.contacts (
              id uuid PRIMARY KEY,
              tenant_id uuid NOT NULL,
              workspace_id uuid NOT NULL,
              branch_id uuid NULL,
              legal_entity_id uuid NULL,
              business_line_id uuid NULL,
              created_at timestamptz NOT NULL,
              updated_at timestamptz NOT NULL,
              created_by uuid NOT NULL,
              updated_by uuid NOT NULL,
              row_version bigint NOT NULL,
              archived_at timestamptz NULL,
              UNIQUE (tenant_id, workspace_id, id)
            );
          `,
        },
      ],
      { strictSl00Catalog: true },
    );

    expect(result.passed).toBe(false);
    expect(result.violations.some((v) => v.ruleId === 'SL00-OUT-OF-SCOPE-TABLE')).toBe(true);
  });
});
