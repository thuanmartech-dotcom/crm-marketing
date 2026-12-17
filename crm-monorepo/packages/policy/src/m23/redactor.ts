import crypto from 'node:crypto';
import type { Channel, DataClass } from '@crm/contracts/common';

const VN_CCCD_LABELED_RE =
  /\b(?:cccd|cmnd|căn cước|can cuoc|national[_\s-]?id|id[_\s-]?no)\s*[:=#-]?\s*(\d{9}|\d{12})\b/gi;
const VN_CCCD_STANDALONE_RE = /\b(0[0-9]{11})\b/g;
const VN_PHONE_RE = /(?:\+84|84|0)(?:3|5|7|8|9)\d(?:[\s.-]?\d){7}\b/g;
const BANK_ACCOUNT_LABELED_RE =
  /\b(?:stk|số tài khoản|so tai khoan|bank[_\s-]?(?:account|acct|no)|iban|card[_\s-]?no)\s*[:=#-]?\s*([A-Z0-9\s-]{8,24})\b/gi;
const PAYMENT_CARD_16_RE = /\b(?:\d{4}[\s-]?){3}\d{4}\b/g;
const EMAIL_RE = /\b([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
const BEARER_TOKEN_RE = /\bBearer\s+[A-Za-z0-9._~+/-]+=*\b/gi;
const JWT_TOKEN_RE = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const API_KEY_TOKEN_RE = /\b(?:sk|pk|ghp|xox[baprs]|pat)[_-][A-Za-z0-9_-]{12,}\b/gi;
const PAYROLL_HINT_RE =
  /\b(?:bảng lương|bang luong|lương cơ bản|luong co ban|salary_base|payroll_net|gross_salary|net_salary|hrm_payroll|m22_payroll)\b/i;

const SENSITIVE_OBJECT_KEY_RE =
  /(?:password|passwd|secret|token|authorization|cookie|api[_-]?key|access[_-]?token|refresh[_-]?token|private[_-]?key|cccd|cmnd|national[_-]?id|bank[_-]?account|iban|card[_-]?number|salary|payroll)/i;

/**
 * Redacts PII & secrets before persisting to Audit_Logs / Outbox / Notifications / Logs
 * (`NFR11` Redact-Before-Insert, Master 6.2 L3120, ADR-004).
 */
export function redactSensitiveText(input: string): string {
  if (!input) return input;
  return input
    .replace(BEARER_TOKEN_RE, 'Bearer [REDACTED_TOKEN]')
    .replace(JWT_TOKEN_RE, '[REDACTED_JWT]')
    .replace(API_KEY_TOKEN_RE, '[REDACTED_API_KEY]')
    .replace(VN_CCCD_LABELED_RE, '[REDACTED_CCCD]')
    .replace(BANK_ACCOUNT_LABELED_RE, '[REDACTED_BANK_ACCOUNT]')
    .replace(PAYMENT_CARD_16_RE, '[REDACTED_CARD]')
    .replace(VN_CCCD_STANDALONE_RE, '[REDACTED_CCCD]')
    .replace(VN_PHONE_RE, '[REDACTED_PHONE]')
    .replace(EMAIL_RE, (_match, first: string, _rest: string, domain: string) => `${first}***@${domain}`);
}

export function redactStructuredValue(value: unknown, depth: number = 0): unknown {
  if (depth > 10) return '[REDACTED_DEPTH_LIMIT]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return redactSensitiveText(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactStructuredValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_OBJECT_KEY_RE.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = redactStructuredValue(val, depth + 1);
      }
    }
    return out;
  }
  return '[REDACTED_UNSUPPORTED]';
}

export function redactStructuredObject(
  input: Record<string, unknown>,
): Record<string, unknown> {
  return redactStructuredValue(input, 0) as Record<string, unknown>;
}

/**
 * Server-side DLP detector (ADR-006 & C20 §2.2 / C24 §2.2 notification guard).
 */
export function detectSensitiveDataClassesInText(input: string): DataClass[] {
  const detected = new Set<DataClass>();
  if (!input) return [];

  if (VN_CCCD_LABELED_RE.test(input) || VN_CCCD_STANDALONE_RE.test(input)) {
    detected.add('NATIONAL_ID_CCCD');
  }
  VN_CCCD_LABELED_RE.lastIndex = 0;
  VN_CCCD_STANDALONE_RE.lastIndex = 0;

  if (BANK_ACCOUNT_LABELED_RE.test(input) || PAYMENT_CARD_16_RE.test(input)) {
    detected.add('BANK_ACCOUNT_OR_PAYMENT');
  }
  BANK_ACCOUNT_LABELED_RE.lastIndex = 0;
  PAYMENT_CARD_16_RE.lastIndex = 0;

  if (PAYROLL_HINT_RE.test(input)) {
    detected.add('HRM_PAYROLL');
  }

  if (VN_PHONE_RE.test(input) || EMAIL_RE.test(input)) {
    detected.add('CONTACT_PII_PHONE_EMAIL');
  }
  VN_PHONE_RE.lastIndex = 0;
  EMAIL_RE.lastIndex = 0;

  return [...detected];
}

/**
 * Canonicalizes an outbound/suppression endpoint per ADR-007 §1:
 * - Unicode NFKC normalization first
 * - EMAIL: trim().toLowerCase() + strip control chars
 * - SMS / VOICE_CALL / phone: E.164 (default VN +84)
 * - Platform channels (ZALO/FACEBOOK/TIKTOK/TELEGRAM/WEBHOOK): <channel>:<namespace>:<canonical_id>
 */
export function canonicalizeEndpoint(params: {
  channel: Channel;
  rawEndpoint: string;
  providerNamespace?: string;
  defaultCountryDialCode?: string;
}): string {
  // Strip ASCII control characters safely after NFKC normalization
  const nfkc = Array.from(params.rawEndpoint.normalize('NFKC'))
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x20 && code !== 0x7f;
    })
    .join('')
    .trim();

  if (params.channel === 'EMAIL') {
    return nfkc.toLowerCase();
  }

  if (params.channel === 'SMS' || params.channel === 'VOICE_CALL') {
    const dial = params.defaultCountryDialCode ?? '+84';
    const stripped = nfkc.replace(/[\s().-]/g, '');
    if (stripped.startsWith('+')) {
      return stripped;
    }
    if (stripped.startsWith('00')) {
      return `+${stripped.slice(2)}`;
    }
    if (stripped.startsWith('0')) {
      return `${dial}${stripped.slice(1)}`;
    }
    if (stripped.startsWith('84') && stripped.length >= 10) {
      return `+${stripped}`;
    }
    return `${dial}${stripped}`;
  }

  const ns = (params.providerNamespace ?? 'default').normalize('NFKC').trim().toLowerCase();
  return `${params.channel.toLowerCase()}:${ns}:${nfkc}`;
}

export function computeHmacSha256Hex(secretKey: string, canonicalValue: string): string {
  return crypto.createHmac('sha256', secretKey).update(canonicalValue, 'utf8').digest('hex');
}

export function computeSha256Hex(content: string | Buffer): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}
