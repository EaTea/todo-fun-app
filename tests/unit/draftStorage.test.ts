import { beforeEach, describe, expect, it } from 'vitest'
import { addTask, emptyTaskList } from '../../src/state/taskList'
import { clearDraft, loadDraft, saveDraft } from '../../src/state/draftStorage'

beforeEach(() => {
  localStorage.clear()
})

describe('draftStorage', () => {
  it('loadDraft returns null when nothing has been saved', () => {
    expect(loadDraft()).toBeNull()
  })

  it('saveDraft then loadDraft round-trips the list', () => {
    const list = addTask(emptyTaskList('Groceries'), 'Milk')
    saveDraft(list)

    expect(loadDraft()).toEqual(list)
  })

  it('saveDraft overwrites the previous draft rather than accumulating', () => {
    saveDraft(addTask(emptyTaskList(), 'First'))
    const second = addTask(emptyTaskList(), 'Second')
    saveDraft(second)

    expect(loadDraft()).toEqual(second)
  })

  it('clearDraft removes the saved draft', () => {
    saveDraft(addTask(emptyTaskList(), 'Milk'))
    clearDraft()

    expect(loadDraft()).toBeNull()
  })

  it('saveDraft ignores an empty list, so opening a blank list cannot wipe a real draft', () => {
    saveDraft(addTask(emptyTaskList(), 'Milk'))
    saveDraft(emptyTaskList())

    expect(loadDraft()?.tasks).toHaveLength(1)
  })
})
