-- ============================================================================
-- Migration: 0001_sl00_extensions_and_roles.sql
-- Slice:     SL00 Core Kernel (DEC-20261216-STAGE-GATE-SL00 / GAP-04 PR #1)
-- Scope:     4 PostgreSQL 16 extensions (NO vector until SL07B) + 5 PG roles
--            (4 runtime roles strictly NOSUPERUSER NOBYPASSRLS; NOINHERIT for
--            maintenance_compliance_role) + immutable helper functions.
-- Authority: ADR-002, ADR-004, ADR-005, ADR-007, ADR-010 §2 & §5, SL00 §4.3
-- ============================================================================

-- 1. Enable exactly 4 SL00 PostgreSQL extensions (pgvector `vector` is FORBIDDEN until SL07B)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 2. Provision 5 canonical PostgreSQL roles (idempotent; runtime roles strictly NOSUPERUSER NOBYPASSRLS)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'migration_owner_role') THEN
    CREATE ROLE migration_owner_role LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  ELSE
    ALTER ROLE migration_owner_role WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime_role') THEN
    CREATE ROLE app_runtime_role LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  ELSE
    ALTER ROLE app_runtime_role WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'worker_runtime_role') THEN
    CREATE ROLE worker_runtime_role LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  ELSE
    ALTER ROLE worker_runtime_role WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'privacy_erasure_system_role') THEN
    CREATE ROLE privacy_erasure_system_role LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  ELSE
    ALTER ROLE privacy_erasure_system_role WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'maintenance_compliance_role') THEN
    CREATE ROLE maintenance_compliance_role LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS NOINHERIT;
  ELSE
    ALTER ROLE maintenance_compliance_role WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS NOINHERIT;
  END IF;
END
$$;

-- 3. Harden public schema privileges (INV-13)
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO migration_owner_role;
GRANT USAGE ON SCHEMA public TO
  app_runtime_role,
  worker_runtime_role,
  privacy_erasure_system_role,
  maintenance_compliance_role;

-- 4. Vietnamese accent-insensitive search normalizer (ADR-010 §5)
CREATE OR REPLACE FUNCTION public.crm_unaccent_lower(p_input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = pg_catalog, public
AS $$
  SELECT public.unaccent('public.unaccent', lower(coalesce(p_input, '')));
$$;

ALTER FUNCTION public.crm_unaccent_lower(text) OWNER TO migration_owner_role;

-- 5. Defense-in-depth Append-Only trigger guard for all ADR-004 Nhóm C tables
CREATE OR REPLACE FUNCTION public.enforce_append_only_nhom_c()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  RAISE EXCEPTION 'ADR-004 Nhom C violation: table %.% is append-only immutable; % is forbidden',
    TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP
    USING ERRCODE = '42501';
END;
$$;

ALTER FUNCTION public.enforce_append_only_nhom_c() OWNER TO migration_owner_role;
