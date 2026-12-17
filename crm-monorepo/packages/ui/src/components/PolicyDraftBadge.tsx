import { StatusBadge } from './StatusBadge.js';

export interface PolicyDraftBadgeProps {
  readonly gapRef?: string;
  readonly testId?: string;
}

/**
 * Mandatory amber Fail-Closed badge (`INV-14`, `GAP-16`, `UX-IA-DESIGN-SYSTEM.md`)
 * shown on every `DRAFT` policy or calendar record in `/ops/config` and `/ops/platform`.
 */
export function PolicyDraftBadge({ gapRef, testId }: PolicyDraftBadgeProps) {
  const label = gapRef
    ? `[Chưa cấu hình chính sách — Fail-Closed] (${gapRef})`
    : '[Chưa cấu hình chính sách — Fail-Closed]';

  return (
    <StatusBadge
      tone="warning"
      icon="alert-triangle"
      label={label}
      testId={testId ?? 'policy-draft-fail-closed-badge'}
    />
  );
}
