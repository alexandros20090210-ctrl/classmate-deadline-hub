// A rejected dynamic import stays cached in the document's module map. Router
// invalidation alone cannot retry it; these failures need a new document load.
export function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing binding name .+ is not found|Loading chunk .+ failed|ChunkLoadError/i.test(message);
}