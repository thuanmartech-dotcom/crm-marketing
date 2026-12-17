import { z } from 'zod';

/**
 * Shared primitives and canonical enums synchronized 1:1 with
 * ADR-002, ADR-003, ADR-004, ADR-005, ADR-007, ADR-008 & Contracts C14/C19/C20/C23/C24.
 */

export const UuidSchema = z.string().uuid();
export type Uuid = z.infer<typeof UuidSchema>;

export const IsoUtcTimestampSchema = z.string().datetime({ offset: true });
export type IsoUtcTimestamp = z.infer<typeof IsoUtcTimestampSchema>;

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected ISO-8601 calendar date YYYY-MM-DD');
export type IsoDate = z.infer<typeof IsoDateSchema>;

export const Sha256HexSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{64}$/, 'Expected 64-char hex SHA-256 or HMAC-SHA256 digest');
export type Sha256Hex = z.infer<typeof Sha256HexSchema>;

export const FiniteDecimalStringSchema = z
  .string()
  .regex(
    /^-?\d+(?:\.\d{1,6})?$/,
    'Expected finite decimal string (no float, NaN, Infinity, or scientific notation)',
  );
export type FiniteDecimalString = z.infer<typeof FiniteDecimalStringSchema>;

export const PositiveBigIntNumberSchema = z.number().int().positive().safe();
export const NonNegativeIntSchema = z.number().int().nonnegative().safe();

export const CurrencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, 'Expected ISO-4217 3-letter uppercase currency code');
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

export const PrincipalTypeSchema = z.enum(['USER', 'SERVICE_PRINCIPAL', 'PORTAL_CLIENT']);
export type PrincipalType = z.infer<typeof PrincipalTypeSchema>;

export const WorkspaceTypeSchema = z.enum(['AGENCY', 'CLIENT', 'SYSTEM']);
export type WorkspaceType = z.infer<typeof WorkspaceTypeSchema>;

export const ActingModeSchema = z.enum([
  'DIRECT',
  'DELEGATED',
  'BREAK_GLASS',
  'SYSTEM_WORKER',
]);
export type ActingMode = z.infer<typeof ActingModeSchema>;

export const OperatingModeSchema = z.enum(['SOLO_PILOT', 'TEAM']);
export type OperatingMode = z.infer<typeof OperatingModeSchema>;

export const ExecutionModeSchema = z.enum(['INTERACTIVE_READ', 'GUARDED_EXECUTION']);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const QueueLaneNameSchema = z.enum([
  'REALTIME_CRITICAL',
  'STANDARD_INTERACTIVE',
  'HEAVY_BATCH_BACKFILL',
]);
export type QueueLaneName = z.infer<typeof QueueLaneNameSchema>;

export const QueueLaneCodeSchema = z.enum([
  'LANE_1_REALTIME_CRITICAL',
  'LANE_2_STANDARD_INTERACTIVE',
  'LANE_3_HEAVY_BATCH_BACKFILL',
]);
export type QueueLaneCode = z.infer<typeof QueueLaneCodeSchema>;

export const ChannelSchema = z.enum([
  'EMAIL',
  'SMS',
  'ZALO',
  'FACEBOOK',
  'TIKTOK',
  'TELEGRAM',
  'VOICE_CALL',
  'WEBHOOK',
]);
export type Channel = z.infer<typeof ChannelSchema>;

export const ProviderSchema = z.enum([
  'ZALO_OA',
  'FACEBOOK_PAGE',
  'TIKTOK_BM',
  'TELEGRAM',
  'GMAIL',
  'MS_GRAPH',
  'WEB_FORM',
  'VOIP_SIP',
  'PAYMENT_GW',
  'PANCAKE',
  'ERP_MISA',
  'PMS',
  'BIOMETRIC_DEVICE',
  'PAYROLL_BANK',
  'META_CAPI',
  'GOOGLE_ADS',
]);
export type Provider = z.infer<typeof ProviderSchema>;

export const MessageCategorySchema = z.enum([
  'TRANSACTIONAL_TICKET_OR_APPOINTMENT',
  'SERVICE_REPLY',
  'MARKETING_PROMO',
  'SURVEY_VOC',
  'AUTOMATED_JOURNEY',
  'TASK_SYNC',
  'SYSTEM_SYNC',
]);
export type MessageCategory = z.infer<typeof MessageCategorySchema>;

export const DataClassSchema = z.enum([
  'PUBLIC_META',
  'INTERNAL_NOTES',
  'CONVERSATION_TEXT',
  'CONTACT_PII_PHONE_EMAIL',
  'NATIONAL_ID_CCCD',
  'BANK_ACCOUNT_OR_PAYMENT',
  'HRM_PAYROLL',
  'CALL_RECORDING_RAW',
]);
export type DataClass = z.infer<typeof DataClassSchema>;

export const PayloadProvenanceSchema = z.enum([
  'INTERNAL_SYSTEM',
  'CUSTOMER_MESSAGE',
  'EXTERNAL_ATTACHMENT_TEXT',
]);
export type PayloadProvenance = z.infer<typeof PayloadProvenanceSchema>;

export const AssetDomainSchema = z.enum([
  'CRM_ATTACHMENT',
  'CALL_RECORDING',
  'EXPORT_BUNDLE',
  'HRM_EMPLOYEE_DOCUMENT',
  'CONTRACT_OR_FINANCE_DOC',
]);
export type AssetDomain = z.infer<typeof AssetDomainSchema>;

export const AssetScanStatusSchema = z.enum(['PENDING', 'CLEAN', 'INFECTED', 'FAILED']);
export type AssetScanStatus = z.infer<typeof AssetScanStatusSchema>;

export const EndpointHashByVersionSchema = z.object({
  hmac_key_version: z.string().min(1).max(30),
  hash: Sha256HexSchema,
});
export type EndpointHashByVersion = z.infer<typeof EndpointHashByVersionSchema>;

export const CrmModuleCodeSchema = z.enum([
  'M01',
  'M02',
  'M03',
  'M04',
  'M05',
  'M06',
  'M07',
  'M08',
  'M09',
  'M10',
  'M11',
  'M12',
  'M13',
  'M14',
  'M15',
  'M16',
  'M17',
  'M18',
  'M19',
  'M20',
  'M21',
  'M22',
  'M23',
  'M24',
]);
export type CrmModuleCode = z.infer<typeof CrmModuleCodeSchema>;
