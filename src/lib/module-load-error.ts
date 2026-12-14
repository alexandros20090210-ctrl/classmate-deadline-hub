// A rejected dynamic import stays cached in the document's module map. Router
// invalidation alone cannot retry it; these failures need a new document load.
export function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing binding name .+ is not found|Loading chunk .+ failed|ChunkLoadError/i.test(message);
}
const AUTO_RELOAD_KEY = "classnote-module-reload-at";
const AUTO_RELOAD_COOLDOWN_MS = 15_000;

// Allow one automatic document reload per cooldown window so a stale page
// heals itself, while a file that keeps failing cannot cause a reload loop.
export function shouldAutoReload(now: number, lastAttempt: number | null): boolean {
  return lastAttempt === null || !Number.isFinite(lastAttempt) || now - lastAttempt > AUTO_RELOAD_COOLDOWN_MS;
}

export function tryAutoReload(): boolean {
  try {
    const stored = window.sessionStorage.getItem(AUTO_RELOAD_KEY);
    const now = Date.now();
    if (!shouldAutoReload(now, stored === null ? null : Number(stored))) return false;
    window.sessionStorage.setItem(AUTO_RELOAD_KEY, String(now));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
