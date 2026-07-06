import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadDraft } from '../../src/state/draftStorage'
import { addTask, emptyTaskList } from '../../src/state/taskList'
import { ListViewStore } from '../../src/stores/listViewStore.svelte'

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '#/')
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('ListViewStore', () => {
  it('syncs the URL hash and the draft after the debounce delay', () => {
    const list = addTask(emptyTaskList(), 'Milk')
    const store = new ListViewStore(list)

    vi.advanceTimersByTime(300)

    expect(location.hash).toContain('#/list?s=')
    expect(loadDraft()).toEqual(list)

    store.dispose()
  })

  it('dispose cancels a pending sync, so it cannot fire later and overwrite what the app navigated to next', () => {
    const store = new ListViewStore(addTask(emptyTaskList(), 'Milk'))

    store.dispose()
    vi.advanceTimersByTime(1000)

    expect(location.hash).toBe('#/')
    expect(loadDraft()).toBeNull()
  })
})
