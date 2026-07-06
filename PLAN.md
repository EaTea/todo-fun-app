# Plan: Local-only TODO PWA

## Goal

A local-only (no backend, no accounts) TODO web app, installable as a PWA,
usable fully offline. Primary use case: day-to-day task lists.

Two surfaces:

1. **List view** — the working list of tasks, split into Active / Completed.
   The entire state of this view (tasks, text, completed/active status)
   round-trips through the URL, so a URL is a complete, shareable/bookmarkable
   snapshot of a list.
2. **Home page** — shows "saved templates": named lists a user has explicitly
   saved to reuse later. These live in `localStorage` as a single JSON blob
   that's easy to export/import wholesale.

## Confirmed decisions

- **Stack**: Vite + Svelte + TypeScript. `vite-plugin-pwa` for manifest +
  service worker (precache the app shell so the app loads with no network).
- **Reordering**: drag-and-drop within the Active section, via
  `svelte-dnd-action`. Completed tasks stay in completion order.
- **Hosting**: GitHub Pages. Hash-based routing/state avoids needing any
  server-side rewrites for deep links; `vite.config.ts` sets `base` to the
  repo subpath.
- **Icons**: no existing branding — generate a simple flat SVG mark (rounded
  square + checkmark) and render it to the manifest PNG sizes (192/512 +
  maskable) via a small script, since this is for personal use.
- **Unsaved-list safety net**: a single-slot "draft" auto-saved to
  `localStorage` on every list-view edit (debounced), separate from named
  templates. Home page shows a dismissible "Continue last list" banner when
  a draft exists.

## Data model

**Internal types** (in-memory, used by app logic):
- `Task { id, text, completed }`
- `TaskList { title, tasks: Task[] }` — the thing shown in the list view
- `SavedTemplate { id, name, tasks: Task[], createdAt, updatedAt }`

**Wire types** (explicit, versioned, separate from internal types per our
internal/wire-type-separation rule):
- `TaskListWire` — the one canonical serializable shape for a `TaskList`,
  produced by `toWire`/`fromWire`. Reused everywhere a `TaskList` needs to be
  persisted, so there is exactly one serialization format to maintain.
- `UrlStateV1` — `TaskListWire` compressed into a URL-safe string for the
  hash (`#s=<encoded>`).
- `SavedTemplatesFileV1` — `{ version: 1, templates: SavedTemplateWire[] }`,
  the `localStorage`/export JSON shape for named templates.
- `DraftStateV1` — `{ version: 1, list: TaskListWire, updatedAt }`, the
  single-slot `localStorage` shape for the unsaved-list safety net.

## Module structure

```
src/
  state/
    taskList.ts        # internal Task/TaskList types + pure ops:
                        #   createTask, toggleTask, renameTask, deleteTask,
                        #   reorderTasks — pure, framework-agnostic
    wire.ts             # TaskListWire + toWire(list) / fromWire(wire)
    urlCodec.ts         # encodeUrlState/decodeUrlState = toWire/fromWire + compression
    templateStorage.ts  # SavedTemplate CRUD, SavedTemplatesFileV1, export/import
    draftStorage.ts     # saveDraft/loadDraft/clearDraft (single slot)
  stores/
    listViewStore.svelte.ts # live TaskList store for the open list; on each
                        # mutation (debounced): encodeUrlState -> replaceState,
                        # saveDraft -> localStorage. dispose() cancels a
                        # pending sync so navigating away can't let a stale
                        # timer overwrite the URL/draft afterwards.
  components/
    Home.svelte           # draft banner + template grid + import/export
    ListView.svelte       # Active/Completed sections, add/edit/delete/toggle,
                          # drag-and-drop reorder (via a dedicated handle,
                          # not the whole row), "Save as template"
  router.svelte.ts      # hash-based route switch (#/ home, #/list?s=... list view)
public/
  manifest.webmanifest
  icons/                # generated PNGs
scripts/
  generate-icons.*      # renders the SVG mark to manifest PNG sizes
tests/
  unit/                 # Vitest: taskList, wire, urlCodec, templateStorage, draftStorage
  e2e/                  # Playwright: add/complete/reload-via-URL round trip,
                        # save/reopen template, draft recovery banner
.github/workflows/
  deploy.yml            # build + deploy to GitHub Pages on push to main
```

## Steps

- [x] Scaffold Vite + Svelte + TS project with `vite-plugin-pwa`, Vitest,
      Playwright.
- [x] Generate simple PWA icon assets (SVG mark + rendered PNG sizes).
- [x] Build core state modules (`taskList`, `wire`, `urlCodec`,
      `templateStorage`, `draftStorage`) with unit tests.
- [x] Add `listViewStore` (URL sync + draft auto-save) and hash router.
- [x] Build Home page UI (draft banner, template grid, import/export).
- [x] Build List view UI (Active/Completed sections, drag-and-drop reorder).
- [x] Write Playwright E2E suite (URL round-trip, template save/reopen, draft
      recovery).
- [x] Add GitHub Pages deploy workflow.

All planned steps are done: 32 unit tests (Vitest) and 5 E2E tests
(Playwright) pass, `npm run build` produces a working PWA bundle, and
`.github/workflows/deploy.yml` publishes it to GitHub Pages on push to `main`.

## Notable implementation details not in the original plan

- Drag-and-drop uses a dedicated handle (`dragHandleZone`/`dragHandle`), not
  the whole task row — dragging from anywhere in a row that also contains a
  checkbox, a text input, and a delete button fights with those controls.
- `ListViewStore.dispose()` cancels a list's pending debounced sync when the
  user navigates away. Without it, a stale timer could fire after leaving
  the list view and silently overwrite the URL/draft of wherever the user
  navigated to next.
- `draftStorage.saveDraft` ignores empty lists, so opening a blank "New list"
  can't silently wipe out a real unsaved draft the user hasn't acted on.
- `vite.config.ts`'s `base` is keyed off `isPreview`, not just `command`:
  `vite preview` also reports `command === 'serve'`, so checking only
  `command` left `vite preview` serving without the GitHub Pages subpath
  while the built `index.html` referenced assets with it — a mismatch only
  visible when locally previewing a production build.

## Open follow-ups (not yet decided)

- None currently outstanding.
