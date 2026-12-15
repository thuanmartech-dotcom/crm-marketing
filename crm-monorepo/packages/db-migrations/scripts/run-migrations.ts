import { runSl00Migrations } from '../src/migrator.js';

const databaseUrl = process.env.DATABASE_URL ?? process.env.PG_TEST_ADMIN_URL;
if (!databaseUrl) {
  console.error(
    'DATABASE_URL (or PG_TEST_ADMIN_URL) is required to run SL00 migrations against PostgreSQL 16.',
  );
  process.exit(1);
}

const summary = await runSl00Migrations({ adminConnectionString: databaseUrl });
console.log(JSON.stringify(summary, null, 2));
