// Tracks whether the user has dismissed the initial Tap-to-Enter prompt during
// the current browser page lifecycle. Resets intentionally on full page reloads
// so browsers can re-unlock audio cleanly, while staying true across SPA routes.
let pageBooted = false;

export function hasPageBooted(): boolean {
  return pageBooted;
}

export function markPageBooted(): void {
  pageBooted = true;
}
