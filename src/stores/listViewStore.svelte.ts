// Reactive wrapper around the TaskList currently open in the list view.
// Components mutate it through `update()` using the pure helpers in
// state/taskList.ts; this class handles the two side effects every edit
// needs, debounced so rapid edits (e.g. typing) don't thrash localStorage or
// history: keeping the URL hash in sync (so the page stays a shareable
// snapshot of the current state) and refreshing the draft safety net (so
// navigating away without explicitly saving a template doesn't lose the
// edit).
import { saveDraft } from '../state/draftStorage'
import type { TaskList } from '../state/taskList'
import { encodeUrlState } from '../state/urlCodec'
import { replaceListHash } from '../router.svelte'

const SYNC_DEBOUNCE_MS = 300

export class ListViewStore {
  list = $state<TaskList>()!
  private syncTimeout: ReturnType<typeof setTimeout> | undefined

  constructor(initial: TaskList) {
    this.list = initial
    this.scheduleSync()
  }

  update(next: TaskList): void {
    this.list = next
    this.scheduleSync()
  }

  /**
   * Cancels any pending debounced sync. Must be called when this store is
   * discarded (navigating home, or opening a different list creates a new
   * instance) — otherwise a leftover timer can fire after the fact and
   * silently overwrite the URL/draft of whatever the user navigated to next
   * with this store's stale state.
   */
  dispose(): void {
    clearTimeout(this.syncTimeout)
  }

  private scheduleSync(): void {
    clearTimeout(this.syncTimeout)
    this.syncTimeout = setTimeout(() => {
      replaceListHash(encodeUrlState(this.list))
      saveDraft(this.list)
    }, SYNC_DEBOUNCE_MS)
  }
}
