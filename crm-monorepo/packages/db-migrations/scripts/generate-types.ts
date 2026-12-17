import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const databaseUrl = process.env.DATABASE_URL ?? process.env.PG_TEST_ADMIN_URL;
if (!databaseUrl) {
  console.error(
    'DATABASE_URL (or PG_TEST_ADMIN_URL) is required to run kysely-codegen against PostgreSQL 16.',
  );
  process.exit(1);
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(currentDir, '..');
const outFile = path.resolve(pkgRoot, 'src', 'generated', 'db.ts');
const require = createRequire(import.meta.url);
const codegenPkgJson = require.resolve('kysely-codegen/package.json');
const codegenCliJs = path.resolve(
  path.dirname(codegenPkgJson),
  'dist',
  'cli',
  'bin.js',
);

execFileSync(
  process.execPath,
  [
    codegenCliJs,
    '--dialect',
    'postgres',
    '--url',
    databaseUrl,
    '--exclude-pattern',
    '@(crm_migrations.*|public.audit_logs_*)',
    '--out-file',
    outFile,
  ],
  {
    cwd: pkgRoot,
    stdio: 'inherit',
  },
);
