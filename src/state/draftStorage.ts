// The single-slot "last active list" safety net: whatever was most recently
// open in the list view, auto-saved so navigating home (or closing the tab)
// without explicitly saving a template doesn't lose the work in progress.
// Overwritten on every list-view edit; unlike templateStorage.ts, this is a
// single anonymous slot — not shown as a template, not included in exports.
import type { TaskList } from './taskList'
import { fromWire, toWire, type TaskListWire } from './wire'

const STORAGE_KEY = 'todo-fun-app:draft'
const FILE_VERSION = 1

interface DraftStateV1 {
  version: 1
  list: TaskListWire
  updatedAt: string
}

/**
 * Overwrites the draft slot with the current list-view state. Called
 * (debounced) on every edit. Ignores empty lists — otherwise opening a
 * blank "New list" from Home would silently wipe out a real unsaved draft
 * the user hasn't acted on yet.
 */
export function saveDraft(list: TaskList): void {
  if (list.tasks.length === 0) return
  const state: DraftStateV1 = {
    version: FILE_VERSION,
    list: toWire(list),
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

/** Returns the last auto-saved list, or null if there is none or it's unreadable. */
export function loadDraft(): TaskList | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const state = JSON.parse(raw) as DraftStateV1
    if (state.version !== FILE_VERSION) return null
    return fromWire(state.list)
  } catch {
    return null
  }
}

/** Dismisses the recovery banner permanently for the current draft, e.g. once the user has acted on it. */
export function clearDraft(): void {
  localStorage.removeItem(STORAGE_KEY)
}
