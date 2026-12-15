import { runSqlPolicyLinterCli } from '../src/linter/cli.js';

const exitCode = runSqlPolicyLinterCli();
process.exit(exitCode);
