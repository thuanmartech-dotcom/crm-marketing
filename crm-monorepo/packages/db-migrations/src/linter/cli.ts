import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintMigrationsDirectory } from './sql-policy-linter.js';

export function runSqlPolicyLinterCli(migrationsDir?: string): number {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const targetDir =
    migrationsDir ?? path.resolve(currentDir, '..', '..', 'migrations');

  const result = lintMigrationsDirectory(targetDir, { strictSl00Catalog: true });
  console.log(
    JSON.stringify(
      {
        tool: 'crm-sl00-sql-policy-linter',
        migrationsDir: targetDir,
        passed: result.passed,
        filesChecked: result.filesChecked,
        tablesChecked: result.tablesChecked,
        groupCounts: result.groupCounts,
        violationCount: result.violations.length,
        violations: result.violations,
      },
      null,
      2,
    ),
  );

  return result.passed ? 0 : 1;
}
