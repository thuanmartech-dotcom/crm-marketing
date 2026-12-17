import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  ActingModeSchema,
  PrincipalTypeSchema,
  UuidSchema,
  WorkspaceTypeSchema,
  type ActingMode,
  type PrincipalType,
  type WorkspaceType,
} from '@crm/contracts/common';
import { generateUuidV7, type ScopedDbContext } from '@crm/shared-kernel';
import type { FastifyRequest } from 'fastify';
import { nonDisclosureNotFound, unauthorizedSessionRevoked } from './errors.js';

export const GATEWAY_SIGNATURE_MAX_SKEW_SECONDS = 300;

export interface TrustedGatewaySignableFields {
  readonly tenantId: string;
  readonly workspaceId: string | null;
  readonly workspaceType: string;
  readonly principalId: string;
  readonly principalType: string;
  readonly permissionVersion: number;
  readonly actingMode: string;
}

function buildGatewayCanonicalPayload(
  timestampSec: number,
  fields: TrustedGatewaySignableFields,
): string {
  return [
    String(timestampSec),
    fields.tenantId,
    fields.workspaceId ?? '',
    fields.workspaceType,
    fields.principalId,
    fields.principalType,
    String(fields.permissionVersion),
    fields.actingMode,
  ].join('|');
}

/**
 * Signs trusted API-gateway actor headers using HMAC-SHA256 so `apps/api` never trusts
 * unauthenticated raw `x-tenant-id` / `x-principal-id` headers in production.
 */
export function signTrustedGatewayHeaders(
  fields: TrustedGatewaySignableFields,
  secret: string,
  timestampSec: number = Math.floor(Date.now() / 1000),
): { readonly 'x-gateway-timestamp': string; readonly 'x-gateway-signature': string } {
  const payload = buildGatewayCanonicalPayload(timestampSec, fields);
  const signature = createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
  return {
    'x-gateway-timestamp': String(timestampSec),
    'x-gateway-signature': signature,
  };
}

function verifyTrustedGatewayBoundary(
  req: FastifyRequest,
  fields: TrustedGatewaySignableFields,
  correlationId: string,
): void {
  const nodeEnv = process.env.NODE_ENV ?? '';
  const secret = process.env.CRM_TRUSTED_GATEWAY_HMAC_SECRET?.trim() ?? '';
  const allowDevHeaders = process.env.CRM_ALLOW_UNVERIFIED_DEV_HEADERS === 'true';

  const requireSignature = nodeEnv === 'production' || secret.length > 0;
  if (!requireSignature) {
    if (nodeEnv === 'test' || allowDevHeaders) {
      return;
    }
    throw unauthorizedSessionRevoked(
      'Unverified actor headers rejected; configure CRM_TRUSTED_GATEWAY_HMAC_SECRET or explicit dev mode',
      correlationId,
    );
  }

  if (secret.length === 0) {
    throw unauthorizedSessionRevoked(
      'Missing CRM_TRUSTED_GATEWAY_HMAC_SECRET in production fail-closed mode',
      correlationId,
    );
  }

  const tsRaw = readHeaderString(req, 'x-gateway-timestamp');
  const sigRaw = readHeaderString(req, 'x-gateway-signature');
  if (!tsRaw || !sigRaw || !/^\d+$/.test(tsRaw) || !/^[0-9a-f]{64}$/i.test(sigRaw)) {
    throw unauthorizedSessionRevoked('Missing or malformed trusted gateway signature headers', correlationId);
  }

  const tsSec = Number.parseInt(tsRaw, 10);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(tsSec) || Math.abs(nowSec - tsSec) > GATEWAY_SIGNATURE_MAX_SKEW_SECONDS) {
    throw unauthorizedSessionRevoked('Trusted gateway signature timestamp outside allowed skew window', correlationId);
  }

  const expectedHex = createHmac('sha256', secret)
    .update(buildGatewayCanonicalPayload(tsSec, fields), 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = Buffer.from(sigRaw.toLowerCase(), 'hex');
  if (expectedBuf.length !== actualBuf.length || !timingSafeEqual(expectedBuf, actualBuf)) {
    throw unauthorizedSessionRevoked('Invalid trusted gateway HMAC signature', correlationId);
  }
}

export interface ApiRequestActorContext {
  readonly tenantId: string;
  readonly workspaceId: string | null;
  readonly workspaceType: WorkspaceType;
  readonly principalId: string;
  readonly principalType: PrincipalType;
  readonly permissionVersion: number;
  readonly actingMode: ActingMode;
  readonly correlationId: string;
  readonly idempotencyKey: string | null;
}

function readHeaderString(req: FastifyRequest, name: string): string | null {
  const val = req.headers[name.toLowerCase()];
  if (typeof val === 'string' && val.trim().length > 0) {
    return val.trim();
  }
  return null;
}

/**
 * Extracts verified 6-GUC session context from trusted server headers.
 * Never trusts raw tenant_id from client JSON payload (INV-01).
 */
export function extractActorContext(
  req: FastifyRequest,
  options?: { requireOpsShell?: boolean },
): ApiRequestActorContext {
  const correlationRaw = readHeaderString(req, 'x-correlation-id');
  const correlationId =
    correlationRaw && UuidSchema.safeParse(correlationRaw).success
      ? correlationRaw
      : generateUuidV7();

  const tenantRaw = readHeaderString(req, 'x-tenant-id');
  const principalRaw = readHeaderString(req, 'x-principal-id');
  const workspaceRaw = readHeaderString(req, 'x-workspace-id');
  const workspaceTypeRaw = readHeaderString(req, 'x-workspace-type');
  const principalTypeRaw = readHeaderString(req, 'x-principal-type') ?? 'USER';
  const permVerRaw = readHeaderString(req, 'x-permission-version');
  const actingModeRaw = readHeaderString(req, 'x-acting-mode') ?? 'DIRECT';
  const idempotencyKey = readHeaderString(req, 'idempotency-key');

  if (!tenantRaw || !UuidSchema.safeParse(tenantRaw).success) {
    throw unauthorizedSessionRevoked('Missing or invalid tenant context', correlationId);
  }
  if (!principalRaw || !UuidSchema.safeParse(principalRaw).success) {
    throw unauthorizedSessionRevoked('Missing or invalid principal context', correlationId);
  }

  const wsTypeParsed = WorkspaceTypeSchema.safeParse(workspaceTypeRaw);
  const pTypeParsed = PrincipalTypeSchema.safeParse(principalTypeRaw);
  const actingParsed = ActingModeSchema.safeParse(actingModeRaw);
  const permVer = permVerRaw ? Number.parseInt(permVerRaw, 10) : NaN;

  if (!wsTypeParsed.success || !pTypeParsed.success || !actingParsed.success) {
    throw unauthorizedSessionRevoked('Invalid workspace_type, principal_type, or acting_mode', correlationId);
  }
  if (!Number.isSafeInteger(permVer) || permVer <= 0) {
    throw unauthorizedSessionRevoked('Invalid permission_version header', correlationId);
  }

  let workspaceId: string | null = null;
  if (workspaceRaw !== null) {
    if (!UuidSchema.safeParse(workspaceRaw).success) {
      throw unauthorizedSessionRevoked('Invalid workspace_id UUID', correlationId);
    }
    workspaceId = workspaceRaw;
  }

  // Fail-closed gateway signature verification before honoring any actor header claims
  verifyTrustedGatewayBoundary(
    req,
    {
      tenantId: tenantRaw,
      workspaceId,
      workspaceType: wsTypeParsed.data,
      principalId: principalRaw,
      principalType: pTypeParsed.data,
      permissionVersion: permVer,
      actingMode: actingParsed.data,
    },
    correlationId,
  );

  // Hard Shell 3 (/ops/*) isolation: PORTAL_CLIENT or CLIENT workspace MUST receive 404 Non-Disclosure
  if (
    options?.requireOpsShell &&
    (pTypeParsed.data === 'PORTAL_CLIENT' || wsTypeParsed.data === 'CLIENT')
  ) {
    throw nonDisclosureNotFound(correlationId, 'RESOURCE_NOT_FOUND_OR_DENIED');
  }

  return {
    tenantId: tenantRaw,
    workspaceId,
    workspaceType: wsTypeParsed.data,
    principalId: principalRaw,
    principalType: pTypeParsed.data,
    permissionVersion: permVer,
    actingMode: actingParsed.data,
    correlationId,
    idempotencyKey,
  };
}

export function toScopedDbContext(actor: ApiRequestActorContext): ScopedDbContext {
  return {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    workspaceType: actor.workspaceType,
    principalId: actor.principalId,
    permissionVersion: actor.permissionVersion,
    actingMode: actor.actingMode,
    correlationId: actor.correlationId,
  };
}

/**
 * Server-side BOPLA DTO field stripper (`UX-IA-DESIGN-SYSTEM.md §3.1`, `SL00-T01`).
 * Physically deletes forbidden fields from JSON payload before leaving apps/api and
 * replaces masked fields with `null` + explicit metadata flags (never fake 0).
 */
export function applyBoplaFieldPolicy<T extends Record<string, unknown>>(
  dto: T,
  fieldPolicy: {
    readonly forbidden_fields: readonly string[];
    readonly masked_fields: readonly string[];
  },
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const forbiddenSet = new Set(fieldPolicy.forbidden_fields);
  const maskedSet = new Set(fieldPolicy.masked_fields);
  let boplaApplied = false;

  for (const [key, value] of Object.entries(dto)) {
    if (forbiddenSet.has(key)) {
      boplaApplied = true;
      continue;
    }
    if (maskedSet.has(key)) {
      boplaApplied = true;
      out[key] = null;
      continue;
    }
    out[key] = value;
  }

  if (boplaApplied) {
    out.bopla_fields_stripped = true;
  }
  return out;
}
