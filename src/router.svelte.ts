// Hash-based routing so the whole app is a single static bundle with no
// server-side rewrites needed for deep links — required for GitHub Pages,
// where there's no server to configure. Also keeps navigation and the
// list-view URL-state sync (see stores/listViewStore.svelte.ts) on the same
// mechanism.

export type Route = { name: 'home' } | { name: 'list'; hashFragment: string }

/** Parses `location.hash` into a Route. Exported (pure, no DOM access) so it's unit-testable on its own. */
export function parseHash(hash: string): Route {
  const withoutHash = hash.replace(/^#/, '')
  if (withoutHash.startsWith('/list')) {
    const queryIndex = withoutHash.indexOf('?')
    const hashFragment = queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1)
    return { name: 'list', hashFragment }
  }
  return { name: 'home' }
}

class Router {
  current = $state<Route>(parseHash(location.hash))

  constructor() {
    window.addEventListener('hashchange', () => {
      this.current = parseHash(location.hash)
    })
  }
}

// One router for the whole app — there's only ever one browser location to
// track, so a module-level singleton avoids threading a router instance
// through every component.
export const router = new Router()

export function goHome(): void {
  location.hash = '#/'
}

/** Navigates to the list view for a given URL-encoded state, adding a history entry. */
export function goToList(hashFragment: string): void {
  location.hash = `#/list?${hashFragment}`
}

/**
 * Updates the list-view URL in place without adding a history entry or
 * firing `hashchange` — used by listViewStore to keep the URL in sync on
 * every edit without flooding browser history or re-triggering navigation.
 */
export function replaceListHash(hashFragment: string): void {
  history.replaceState(null, '', `#/list?${hashFragment}`)
}
