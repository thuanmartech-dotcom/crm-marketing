import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';
import globals from 'globals';

/**
 * Custom ESLint rule `crm/no-raw-pg-pool-query` (ADR-010 §2 & SL00-T02).
 * Enforces that NO domain module or application code imports raw `pg` or calls
 * direct `pool.query(...)` outside `packages/shared-kernel/src/db/**` and
 * `packages/db-migrations/**`.
 */
const crmSecurityPlugin = {
  rules: {
    'no-raw-pg-pool-query': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Disallow direct pg Pool/Client imports or raw pool.query() calls outside ScopedDbTransactionRunner (ADR-010 §2)',
        },
        schema: [],
        messages: {
          noPgImport:
            'ADR-010 §2 (no-raw-pg-pool-query): Direct import from "pg" is forbidden outside packages/shared-kernel/src/db/** and packages/db-migrations/**. Use ScopedDbTransactionRunner.',
          noRawPoolQuery:
            'ADR-010 §2 (no-raw-pg-pool-query): Direct .query() call on raw Pool/Client is forbidden. Execute all queries inside ScopedDbTransactionRunner.run(ctx, ...).',
        },
      },
      create(context) {
        const filename = context.filename.replaceAll('\\', '/');
        const isAllowedDbInfra =
          filename.includes('/packages/shared-kernel/src/db/') ||
          filename.includes('/packages/shared-kernel/test/') ||
          filename.includes('/packages/db-migrations/');

        if (isAllowedDbInfra) {
          return {};
        }

        return {
          ImportDeclaration(node) {
            if (node.source && (node.source.value === 'pg' || node.source.value === 'pg-pool')) {
              context.report({ node, messageId: 'noPgImport' });
            }
          },
          CallExpression(node) {
            if (
              node.callee.type === 'MemberExpression' &&
              node.callee.property.type === 'Identifier' &&
              node.callee.property.name === 'query' &&
              node.callee.object.type === 'Identifier' &&
              /pool|pgClient|rawClient/i.test(node.callee.object.name)
            ) {
              context.report({ node, messageId: 'noRawPoolQuery' });
            }
          },
        };
      },
    },
  },
};

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.turbo/**',
      '**/generated/**',
      'eslint.config.mjs',
      '.dependency-cruiser.cjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
    plugins: {
      boundaries,
      crm: crmSecurityPlugin,
    },
    settings: {
      'boundaries/include': ['apps/**/*', 'packages/**/*'],
      'boundaries/elements': [
        { type: 'contracts', pattern: 'packages/contracts/src/**' },
        { type: 'db-migrations', pattern: 'packages/db-migrations/src/**' },
        { type: 'shared-kernel', pattern: 'packages/shared-kernel/src/**' },
        { type: 'policy', pattern: 'packages/policy/src/**' },
        { type: 'ui', pattern: 'packages/ui/src/**' },
        {
          type: 'api-module-public',
          pattern: 'apps/api/src/modules/([^/]+)/public-ports/**',
          capture: ['module'],
        },
        {
          type: 'api-module-internal',
          pattern: 'apps/api/src/modules/([^/]+)/internal/**',
          capture: ['module'],
        },
        { type: 'api-root', pattern: 'apps/api/src/*' },
        { type: 'api-common', pattern: 'apps/api/src/common/**' },
        { type: 'worker', pattern: 'apps/worker/src/**' },
        { type: 'web', pattern: 'apps/web/src/**' },
      ],
    },
    rules: {
      'crm/no-raw-pg-pool-query': 'error',
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            { from: 'contracts', allow: ['contracts'] },
            { from: 'db-migrations', allow: ['db-migrations'] },
            { from: 'shared-kernel', allow: ['shared-kernel', 'contracts', 'db-migrations'] },
            { from: 'policy', allow: ['policy', 'contracts', 'shared-kernel'] },
            { from: 'ui', allow: ['ui', 'contracts'] },
            { from: 'web', allow: ['web', 'ui', 'contracts'] },
            {
              from: 'api-module-public',
              allow: [
                ['api-module-public', { module: '${from.module}' }],
                ['api-module-internal', { module: '${from.module}' }],
                'api-common',
                'contracts',
                'policy',
                'shared-kernel',
              ],
            },
            {
              from: 'api-module-internal',
              allow: [
                ['api-module-internal', { module: '${from.module}' }],
                ['api-module-public', { module: '${from.module}' }],
                'api-common',
                'contracts',
                'policy',
                'shared-kernel',
              ],
            },
            {
              from: 'api-common',
              allow: ['api-common', 'contracts', 'policy', 'shared-kernel'],
            },
            {
              from: 'api-root',
              allow: ['api-root', 'api-common', 'api-module-public', 'contracts', 'policy', 'shared-kernel'],
            },
            {
              from: 'worker',
              allow: ['worker', 'contracts', 'policy', 'shared-kernel'],
            },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/modules/*/internal/**'],
              message:
                'ADR-010 §3: Cross-module import into modules/mYY/internal/** is strictly forbidden. Use @crm/contracts public ports.',
            },
            {
              group: ['@aws-sdk/*', 'openai', '@anthropic-ai/*', 'ioredis', 'redis', 'bullmq', 'kafkajs', '@elastic/*'],
              message:
                'ADR-010 §2–§3: Direct external provider SDKs or Redis/Kafka/ES clients are forbidden in SL00 Single-Cluster PG-First.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/test/**/*.ts', '**/tests/**/*.ts', '**/tests/**/*.tsx', '**/*.test.ts', '**/*.test.tsx'],
    rules: {
      'boundaries/element-types': 'off',
    },
  },
);
