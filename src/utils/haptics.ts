export type HapticKind = 'light' | 'medium' | 'success' | 'warning';

export function triggerHaptic(kind: HapticKind = 'light'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }

  try {
    const pattern: Record<HapticKind, number | number[]> = {
      light: 8,
      medium: 16,
      success: [10, 24, 14],
      warning: [18, 28, 18],
    };
    navigator.vibrate(pattern[kind]);
  } catch {
    // Ignore on unsupported devices
  }
}
