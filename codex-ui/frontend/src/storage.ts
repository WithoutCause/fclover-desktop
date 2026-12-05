/* Local persistence for theme / language only. No network, no backend.
   The widget preview build replaces every `localStorage` access with an
   in-memory __mem shim (see gen_preview.py), so this module is the only
   place that touches localStorage. */
export function loadPref(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePref(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* local only */
  }
}
