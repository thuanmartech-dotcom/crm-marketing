/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'ADR-010 §3: Circular dependencies are forbidden across all workspaces.',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-cross-module-internal-import',
      severity: 'error',
      comment: 'ADR-010 §3: Module mXX MUST NOT import modules/mYY/internal/**.',
      from: {
        path: '^apps/api/src/modules/([^/]+)/',
      },
      to: {
        path: '^apps/api/src/modules/([^/]+)/internal/',
        pathNot: '^apps/api/src/modules/$1/internal/',
      },
    },
    {
      name: 'web-and-ui-no-kernel-or-db',
      severity: 'error',
      comment: 'ADR-010 §3: apps/web and packages/ui MUST NOT import packages/shared-kernel or packages/db-migrations.',
      from: {
        path: '^(apps/web|packages/ui)/',
      },
      to: {
        path: '^packages/(shared-kernel|db-migrations)/',
      },
    },
    {
      name: 'contracts-pure-leaf',
      severity: 'error',
      comment: 'ADR-010 §3: packages/contracts MUST NOT depend on shared-kernel, policy, db-migrations, ui, or apps.',
      from: {
        path: '^packages/contracts/src/',
      },
      to: {
        path: '^(packages/(shared-kernel|policy|db-migrations|ui)|apps)/',
      },
    },
    {
      name: 'no-out-of-scope-sl01-sl11-modules',
      severity: 'error',
      comment: 'DEC-20261216-STAGE-GATE-SL00: Only m14, m19, m20, m23, m24 are permitted in SL00 Core Kernel.',
      from: {},
      to: {
        path: '^apps/api/src/modules/(m0[1-9]|m1[0-3]|m1[5-8]|m2[1-2])/',
      },
    },
    {
      name: 'no-polyglot-external-brokers',
      severity: 'error',
      comment: 'ADR-010 §2: Single-Cluster PG-First forbids Redis/Kafka/ES/BullMQ/SQLite/pg-mem.',
      from: {},
      to: {
        path: 'node_modules/(ioredis|redis|bullmq|kafkajs|amqplib|@elastic|better-sqlite3|sqlite3|pg-mem)/',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.base.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
