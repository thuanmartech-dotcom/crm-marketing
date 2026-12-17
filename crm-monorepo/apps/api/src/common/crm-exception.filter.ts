import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Inject,
  Optional,
} from '@nestjs/common';
import type { ErrorEnvelope } from '@crm/contracts/common';
import { generateUuidV7 } from '@crm/shared-kernel';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { CrmHttpException } from './errors.js';
import { DI_TOKENS, type SecurityAlertSink } from './tokens.js';

interface PgErrorShape {
  code?: string;
  constraint?: string;
  table?: string;
  message?: string;
}

/**
 * Global NestJS/Fastify Exception Filter enforcing the canonical Error Envelope:
 * `{ code, message, field_errors, correlation_id }`
 * and strict Non-Disclosure (never leaks raw PG SQL/table/tenant details — INV-13, ADR-002).
 */
@Catch()
export class CrmGlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @Optional()
    @Inject(DI_TOKENS.SECURITY_ALERT_SINK)
    private readonly alertSink?: SecurityAlertSink,
  ) {}

  public catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const headerCorr = request.headers['x-correlation-id'];
    const correlationId =
      typeof headerCorr === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(headerCorr)
        ? headerCorr
        : generateUuidV7();

    if (exception instanceof CrmHttpException) {
      void reply.status(exception.getStatus()).send(exception.envelope);
      return;
    }

    if (exception instanceof ZodError) {
      const envelope: ErrorEnvelope = {
        code: 'VALIDATION_FAILED',
        message: 'Input payload failed contract schema validation',
        field_errors: exception.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          code: issue.code,
          message: issue.message,
        })),
        correlation_id: correlationId,
      };
      void reply.status(422).send(envelope);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      const envelope: ErrorEnvelope = {
        code: status === 404 ? 'RESOURCE_NOT_FOUND_OR_DENIED' : `HTTP_${status}`,
        message:
          typeof raw === 'string'
            ? raw
            : status === 404
              ? 'Resource not found or access denied'
              : 'Request failed',
        field_errors: [],
        correlation_id: correlationId,
      };
      void reply.status(status).send(envelope);
      return;
    }

    // PostgreSQL error non-disclosure mapping (ADR-002, SEC-U02, INV-13)
    const pgErr = exception as PgErrorShape | null;
    if (pgErr && typeof pgErr.code === 'string') {
      if (pgErr.code === '23505') {
        if (pgErr.constraint === 'uq_cc_global_anti_hijack') {
          const envelope: ErrorEnvelope = {
            code: 'CONNECTION_OWNERSHIP_CONFLICT',
            message: 'Channel connection endpoint is already bound to an active connection',
            field_errors: [],
            correlation_id: correlationId,
          };
          void reply.status(409).send(envelope);
          return;
        }
        const envelope: ErrorEnvelope = {
          code: 'RESOURCE_CONFLICT',
          message: 'Conflicting unique resource state',
          field_errors: [],
          correlation_id: correlationId,
        };
        void reply.status(409).send(envelope);
        return;
      }

      if (pgErr.code === '42501') {
        const tenantHeader = request.headers['x-tenant-id'];
        const actorHeader = request.headers['x-principal-id'];
        if (typeof tenantHeader === 'string' && this.alertSink) {
          void this.alertSink
            .raiseHardAlert({
              tenantId: tenantHeader,
              workspaceId: null,
              actorId: typeof actorHeader === 'string' ? actorHeader : null,
              alertCode: 'NHOM_C_IMMUTABILITY_OR_PRIVILEGE_VIOLATION',
              severity: 'CRITICAL',
              sourceModule: 'M23',
              evidenceSummary: {
                pg_code: '42501',
                path: request.url,
                method: request.method,
              },
              dedupBucketKey: `pg42501:${tenantHeader}:${request.url}`,
              correlationId,
            })
            .catch(() => {});
        }
        const envelope: ErrorEnvelope = {
          code: 'AUTH_RBAC_FORBIDDEN',
          message: 'Operation denied by database immutability or privilege policy',
          field_errors: [],
          correlation_id: correlationId,
        };
        void reply.status(403).send(envelope);
        return;
      }
    }

    const envelope: ErrorEnvelope = {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred',
      field_errors: [],
      correlation_id: correlationId,
    };
    void reply.status(500).send(envelope);
  }
}
