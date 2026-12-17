/**
 * UX-IA-DESIGN-SYSTEM tokens for SL00 Shell 3 (`/ops/*`).
 * Compact enterprise density + WCAG 2.1 AA contrast ratios (>= 4.5:1 normal text).
 * NEVER relies on color alone — every semantic status carries an explicit icon key and Vietnamese label.
 */
export const UI_DENSITY_TOKENS = {
  spacingUnitPx: 4,
  controlHeightPx: 32,
  tableRowHeightPx: 36,
  sidebarWidthPx: 236,
  topbarHeightPx: 48,
} as const;

export type SemanticTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

export type SemanticIconName =
  | 'check'
  | 'alert-triangle'
  | 'shield-alert'
  | 'lock'
  | 'clock'
  | 'ban'
  | 'info';

export interface SemanticToneStyle {
  readonly tone: SemanticTone;
  readonly containerClass: string;
  readonly textClass: string;
  readonly borderClass: string;
  readonly defaultIcon: SemanticIconName;
}

export const SEMANTIC_TONE_STYLES: Record<SemanticTone, SemanticToneStyle> = {
  success: {
    tone: 'success',
    containerClass: 'bg-emerald-50 border-emerald-700 text-emerald-950',
    textClass: 'text-emerald-950',
    borderClass: 'border-emerald-700',
    defaultIcon: 'check',
  },
  warning: {
    tone: 'warning',
    containerClass: 'bg-amber-50 border-amber-700 text-amber-950',
    textClass: 'text-amber-950',
    borderClass: 'border-amber-700',
    defaultIcon: 'alert-triangle',
  },
  danger: {
    tone: 'danger',
    containerClass: 'bg-red-50 border-red-800 text-red-950',
    textClass: 'text-red-950',
    borderClass: 'border-red-800',
    defaultIcon: 'shield-alert',
  },
  neutral: {
    tone: 'neutral',
    containerClass: 'bg-slate-100 border-slate-700 text-slate-900',
    textClass: 'text-slate-900',
    borderClass: 'border-slate-700',
    defaultIcon: 'ban',
  },
  info: {
    tone: 'info',
    containerClass: 'bg-sky-50 border-sky-800 text-sky-950',
    textClass: 'text-sky-950',
    borderClass: 'border-sky-800',
    defaultIcon: 'info',
  },
};
