import type { ReactNode } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import {
  SEMANTIC_TONE_STYLES,
  type SemanticIconName,
  type SemanticTone,
} from '../tokens/index.js';

export interface StatusBadgeProps {
  readonly tone: SemanticTone;
  readonly label: string;
  readonly icon?: SemanticIconName;
  readonly testId?: string;
}

function renderStatusIcon(icon: SemanticIconName): ReactNode {
  const props = { className: 'h-3.5 w-3.5 shrink-0', 'aria-hidden': true as const };
  switch (icon) {
    case 'check':
      return <CheckCircle2 {...props} />;
    case 'alert-triangle':
      return <AlertTriangle {...props} />;
    case 'shield-alert':
      return <ShieldAlert {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'ban':
      return <Ban {...props} />;
    case 'info':
      return <Info {...props} />;
  }
}

/**
 * WCAG AA Status Badge: ALWAYS pairs an icon with readable text (never color-only).
 */
export function StatusBadge({ tone, label, icon, testId }: StatusBadgeProps) {
  const style = SEMANTIC_TONE_STYLES[tone];
  const resolvedIcon = icon ?? style.defaultIcon;

  return (
    <span
      data-testid={testId}
      data-tone={tone}
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold leading-4 ${style.containerClass}`}
    >
      {renderStatusIcon(resolvedIcon)}
      <span>{label}</span>
    </span>
  );
}
