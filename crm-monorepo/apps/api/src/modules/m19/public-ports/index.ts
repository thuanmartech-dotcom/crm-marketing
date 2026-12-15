import type { C19DurableIngestOutboxPort } from '@crm/contracts/c19';

export const M19_PUBLIC_PORT_SCOPE = 'M19' as const;
export type M19PublicPortContract = C19DurableIngestOutboxPort;
