/**
 * Vietnamese Telex / VNI Safe Keybinding Guard (`UX-IA-DESIGN-SYSTEM.md`).
 *
 * Rules:
 * 1. NEVER register or trigger bare single-character global shortcuts (`a-z`, `0-9`, punctuation),
 *    because Vietnamese Telex (`s, f, r, x, j, w, a, e, o, d`) and VNI (`0-9`) tone marks
 *    rely on printable keys.
 * 2. NEVER intercept keyboard events during IME composition (`isComposing` / keyCode 229)
 *    or while focus is inside `<input>`, `<textarea>`, `<select>`, or `[contenteditable]`.
 * 3. Only `Escape` or modifier-chorded shortcuts (`Alt+<key>`, `Ctrl+<key>`, `Meta+<key>`)
 *    may activate global navigation actions.
 */
export interface KeyboardEventLike {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  readonly target?: EventTarget | null;
}

const VIETNAMESE_TELEX_VNI_KEYS = new Set([
  's',
  'f',
  'r',
  'x',
  'j',
  'w',
  'a',
  'e',
  'o',
  'd',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
]);

export function isEditableElement(target: EventTarget | null | undefined): boolean {
  if (!target || typeof target !== 'object') {
    return false;
  }
  const el = target as { tagName?: string; isContentEditable?: boolean };
  const tag = (el.tagName ?? '').toUpperCase();
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    Boolean(el.isContentEditable)
  );
}

export function isTelexVniSafeShortcut(event: KeyboardEventLike): boolean {
  if (event.isComposing || event.keyCode === 229) {
    return false;
  }

  // Always allow Escape to dismiss dialogs/panels safely
  if (event.key === 'Escape') {
    return true;
  }

  // Never intercept typing inside editable controls unless Ctrl/Meta chord is pressed
  const hasSystemModifier = event.ctrlKey || event.metaKey || event.altKey;
  if (!hasSystemModifier) {
    // Explicitly block bare single-letter / digit shortcuts (Telex/VNI protection)
    if (event.key.length === 1 || VIETNAMESE_TELEX_VNI_KEYS.has(event.key.toLowerCase())) {
      return false;
    }
    return false;
  }

  if (isEditableElement(event.target) && !event.ctrlKey && !event.metaKey) {
    return false;
  }

  return true;
}

export type OpsShortcutAction =
  | 'NAV_PLATFORM'
  | 'NAV_SECURITY'
  | 'NAV_CONFIG'
  | 'NAV_INTEGRATIONS'
  | 'DISMISS_ACTIVE_DIALOG';

export function resolveSafeOpsShortcut(event: KeyboardEventLike): OpsShortcutAction | null {
  if (!isTelexVniSafeShortcut(event)) {
    return null;
  }
  if (event.key === 'Escape') {
    return 'DISMISS_ACTIVE_DIALOG';
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey) {
    if (event.key === '1') return 'NAV_PLATFORM';
    if (event.key === '2') return 'NAV_SECURITY';
    if (event.key === '3') return 'NAV_CONFIG';
    if (event.key === '4') return 'NAV_INTEGRATIONS';
  }
  return null;
}
