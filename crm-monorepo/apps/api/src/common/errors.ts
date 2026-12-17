import { HttpException } from '@nestjs/common';
import type { ErrorEnvelope, FieldError } from '@crm/contracts/common';
import { generateUuidV7 } from '@crm/shared-kernel';

export class CrmHttpException extends HttpException {
  public readonly envelope: ErrorEnvelope;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    options?: {
      fieldErrors?: FieldError[];
      correlationId?: string;
    },
  ) {
    const envelope: ErrorEnvelope = {
      code,
      message,
      field_errors: options?.fieldErrors ?? [],
      correlation_id: options?.correlationId ?? generateUuidV7(),
    };
    super(envelope, statusCode);
    this.envelope = envelope;
  }
}

export function unauthorizedSessionRevoked(
  message: string,
  correlationId?: string,
  code: string = 'AUTH_UNAUTHENTICATED_OR_SESSION_REVOKED',
): CrmHttpException {
  return new CrmHttpException(401, code, message, {
    ...(correlationId ? { correlationId } : {}),
  });
}

export function forbiddenError(
  code: string,
  message: string,
  correlationId?: string,
): CrmHttpException {
  return new CrmHttpException(403, code, message, {
    ...(correlationId ? { correlationId } : {}),
  });
}

export function nonDisclosureNotFound(
  correlationId?: string,
  code: 'RESOURCE_NOT_FOUND_OR_DENIED' | 'CAPABILITY_DISABLED' = 'RESOURCE_NOT_FOUND_OR_DENIED',
): CrmHttpException {
  return new CrmHttpException(
    404,
    code,
    code === 'CAPABILITY_DISABLED'
      ? 'This capability is disabled in SL00 Core Kernel (RV20)'
      : 'Resource not found or access denied',
    { ...(correlationId ? { correlationId } : {}) },
  );
}

export function conflictError(
  code: string,
  message: string,
  correlationId?: string,
): CrmHttpException {
  return new CrmHttpException(409, code, message, {
    ...(correlationId ? { correlationId } : {}),
  });
}

export function goneError(
  code: string,
  message: string,
  correlationId?: string,
): CrmHttpException {
  return new CrmHttpException(410, code, message, {
    ...(correlationId ? { correlationId } : {}),
  });
}

export function unprocessableError(
  code: string,
  message: string,
  options?: { fieldErrors?: FieldError[]; correlationId?: string },
): CrmHttpException {
  return new CrmHttpException(422, code, message, options);
}

export function maintenanceComplianceLockError(correlationId?: string): CrmHttpException {
  return new CrmHttpException(
    503,
    'MAINTENANCE_COMPLIANCE_LOCK_ACTIVE',
    'System is locked in DR Startup Fence compliance verification (ADR-007)',
    { ...(correlationId ? { correlationId } : {}) },
  );
}
