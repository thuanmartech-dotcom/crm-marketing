import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export interface MigrationRunRecord {
  filename: string;
  checksumSha256: string;
  status: 'APPLIED' | 'ALREADY_APPLIED';
  executedAsRole: 'bootstrap_admin' | 'migration_owner_role';
}

export interface MigrationRunSummary {
  serverVersion: string;
  serverVersionNum: number;
  appliedCount: number;
  skippedCount: number;
  records: MigrationRunRecord[];
}

export function getDefaultMigrationsDir(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(currentDir, '..', 'migrations');
}

function sha256Hex(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

/**
 * Executes SL00 forward-only SQL migrations (`0001..0006_sl00_*.sql`) on REAL PostgreSQL 16+.
 * - `0001` executes as bootstrap admin (creates extensions & 5 canonical PG roles).
 * - Creates isolated `crm_migrations.schema_migrations` ledger outside `public` schema.
 * - `0002..0006` execute strictly under `SET LOCAL ROLE migration_owner_role` so every
 *   table, partition, function, and policy is owned by `migration_owner_role` (never superuser).
 */
export async function runSl00Migrations(params: {
  adminConnectionString: string;
  migrationsDir?: string;
}): Promise<MigrationRunSummary> {
  const migrationsDir = params.migrationsDir ?? getDefaultMigrationsDir();
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => /^\d{4}_sl00_.*\.sql$/i.test(f))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    throw new Error(`No SL00 SQL migration files found in ${migrationsDir}`);
  }

  const client = new pg.Client({ connectionString: params.adminConnectionString });
  await client.connect();

  try {
    const versionRes = await client.query<{
      version: string;
      version_num: string;
    }>(`SELECT version(), current_setting('server_version_num') AS version_num`);
    const versionRow = versionRes.rows[0];
    if (!versionRow) {
      throw new Error('Unable to read PostgreSQL server_version_num');
    }
    const serverVersionNum = Number.parseInt(versionRow.version_num, 10);
    if (!Number.isFinite(serverVersionNum) || serverVersionNum < 160000) {
      throw new Error(
        `INV-16 violation: SL00 migrations require real PostgreSQL 16+ (>= 160000), detected ${versionRow.version}`,
      );
    }

    const records: MigrationRunRecord[] = [];
    let appliedCount = 0;
    let skippedCount = 0;

    // 1. Run 0001 bootstrap migration first (idempotent extensions & roles) so migration_owner_role exists
    const firstFile = files[0];
    if (!firstFile || !firstFile.startsWith('0001_')) {
      throw new Error('First SL00 migration must be 0001_sl00_extensions_and_roles.sql');
    }
    const firstSql = fs.readFileSync(path.join(migrationsDir, firstFile), 'utf8');
    const firstHash = sha256Hex(firstSql);

    // Ensure crm_migrations metadata schema exists (outside public so public holds ONLY 60 SL00 tables)
    await client.query('BEGIN');
    try {
      await client.query(firstSql);
      await client.query(`CREATE SCHEMA IF NOT EXISTS crm_migrations`);
      await client.query(`REVOKE ALL ON SCHEMA crm_migrations FROM PUBLIC`);
      await client.query(`ALTER SCHEMA crm_migrations OWNER TO migration_owner_role`);
      await client.query(`
        CREATE TABLE IF NOT EXISTS crm_migrations.schema_migrations (
          filename text PRIMARY KEY,
          checksum_sha256 char(64) NOT NULL,
          executed_as_role text NOT NULL,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      await client.query(
        `ALTER TABLE crm_migrations.schema_migrations OWNER TO migration_owner_role`,
      );
      await client.query(
        `REVOKE ALL ON TABLE crm_migrations.schema_migrations FROM PUBLIC`,
      );

      const existing0001 = await client.query<{ checksum_sha256: string }>(
        `SELECT checksum_sha256 FROM crm_migrations.schema_migrations WHERE filename = $1`,
        [firstFile],
      );
      if (existing0001.rows.length > 0) {
        const stored = existing0001.rows[0]?.checksum_sha256;
        if (stored !== firstHash) {
          throw new Error(
            `Forward-only checksum mismatch on ${firstFile}: expected ${stored}, got ${firstHash}`,
          );
        }
        skippedCount++;
        records.push({
          filename: firstFile,
          checksumSha256: firstHash,
          status: 'ALREADY_APPLIED',
          executedAsRole: 'bootstrap_admin',
        });
      } else {
        await client.query(
          `INSERT INTO crm_migrations.schema_migrations (filename, checksum_sha256, executed_as_role) VALUES ($1, $2, 'bootstrap_admin')`,
          [firstFile, firstHash],
        );
        appliedCount++;
        records.push({
          filename: firstFile,
          checksumSha256: firstHash,
          status: 'APPLIED',
          executedAsRole: 'bootstrap_admin',
        });
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    }

    // 2. Run 0002..0006 strictly under SET LOCAL ROLE migration_owner_role
    for (const filename of files.slice(1)) {
      const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
      const checksum = sha256Hex(sql);

      const existing = await client.query<{ checksum_sha256: string }>(
        `SELECT checksum_sha256 FROM crm_migrations.schema_migrations WHERE filename = $1`,
        [filename],
      );
      if (existing.rows.length > 0) {
        const stored = existing.rows[0]?.checksum_sha256;
        if (stored !== checksum) {
          throw new Error(
            `Forward-only checksum mismatch on ${filename}: expected ${stored}, got ${checksum}`,
          );
        }
        skippedCount++;
        records.push({
          filename,
          checksumSha256: checksum,
          status: 'ALREADY_APPLIED',
          executedAsRole: 'migration_owner_role',
        });
        continue;
      }

      await client.query('BEGIN');
      try {
        await client.query('SET LOCAL ROLE migration_owner_role');
        await client.query(sql);
        await client.query(
          `INSERT INTO crm_migrations.schema_migrations (filename, checksum_sha256, executed_as_role) VALUES ($1, $2, 'migration_owner_role')`,
          [filename, checksum],
        );
        await client.query('COMMIT');
        appliedCount++;
        records.push({
          filename,
          checksumSha256: checksum,
          status: 'APPLIED',
          executedAsRole: 'migration_owner_role',
        });
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(
          `Migration ${filename} failed under migration_owner_role: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    return {
      serverVersion: versionRow.version,
      serverVersionNum,
      appliedCount,
      skippedCount,
      records,
    };
  } finally {
    await client.end();
  }
}
