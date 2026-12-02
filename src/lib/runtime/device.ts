/*
  Device capability hints, so the decorative effects scale down on hardware
  or connections that would struggle with them ("lite" mode).

  Deliberately conservative: only explicit signals count (data saver, a
  reduced-data preference, little memory, very few cores). Browsers that do
  not expose a signal (Safari has no deviceMemory) are not treated as weak on
  that basis; the effects themselves also back off if they measure slow
  frames (see liquid-background.ts).
*/

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

let cached: boolean | null = null;

export function isLiteDevice(): boolean {
  if (cached !== null) return cached;
  const n = navigator as NavigatorHints;
  const c = n.connection;
  cached =
    !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) ||
    window.matchMedia("(prefers-reduced-data: reduce)").matches ||
    (typeof n.deviceMemory === "number" && n.deviceMemory <= 4) ||
    (typeof n.hardwareConcurrency === "number" && n.hardwareConcurrency > 0 && n.hardwareConcurrency <= 2);
  // CSS hook for the same decision (e.g. the loader drops its backdrop blur).
  document.documentElement.classList.toggle("is-lite", cached);
  return cached;
}
