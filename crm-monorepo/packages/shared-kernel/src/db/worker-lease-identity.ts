import crypto from 'node:crypto';

/**
 * Generates an RFC 9562 UUIDv7 (48-bit Unix epoch ms timestamp + version 7 + variant 10xx).
 */
export function generateUuidV7(timestampMs: number = Date.now()): string {
  const bytes = crypto.randomBytes(16);
  const ts = BigInt(timestampMs);

  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);

  // Version 7 (0111xxxx)
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x70;
  // Variant RFC 4122/9562 (10xxxxxx)
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;

  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Dual-column Worker Lease Identity (ADR-010 §3 GM6-05):
 * - `asUuid()` -> pure 36-char UUIDv7 for `M19.Outbound_Intents.lease_owner_id` (`uuid`)
 * - `asVarchar80()` -> `<prefix>:<uuidv7>` (<= 80 chars) for `M23.Internal_Outbox_Events.lease_owner_id`
 *   and `M24.Internal_Notifications.lease_owner_id` (`varchar(80)`)
 * - `mintFencingToken()` -> fresh UUIDv7 `lease_token` per claim cycle (INV-26)
 */
export class WorkerLeaseIdentity {
  public readonly uuid: string;
  public readonly prefix: string;

  constructor(prefix: string = 'crm-worker', uuid: string = generateUuidV7()) {
    const cleanPrefix = prefix.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 43);
    if (!cleanPrefix) {
      throw new Error('WorkerLeaseIdentity prefix must not be empty');
    }
    this.prefix = cleanPrefix;
    this.uuid = uuid;
  }

  public asUuid(): string {
    return this.uuid;
  }

  public asVarchar80(): string {
    const value = `${this.prefix}:${this.uuid}`;
    if (value.length > 80) {
      throw new Error(`WorkerLeaseIdentity varchar(80) overflow: ${value.length}`);
    }
    return value;
  }

  public mintFencingToken(): string {
    return generateUuidV7();
  }
}
