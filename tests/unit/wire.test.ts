import { describe, expect, it } from 'vitest'
import { addTask, emptyTaskList, toggleTask } from '../../src/state/taskList'
import { fromWire, toWire } from '../../src/state/wire'

describe('wire', () => {
  it('round-trips a TaskList through toWire/fromWire unchanged', () => {
    let list = addTask(emptyTaskList('Groceries'), 'Milk')
    list = addTask(list, 'Eggs')
    list = toggleTask(list, list.tasks[0].id)

    const roundTripped = fromWire(toWire(list))

    expect(roundTripped).toEqual(list)
  })

  it('round-trips an empty list', () => {
    const list = emptyTaskList()
    expect(fromWire(toWire(list))).toEqual(list)
  })
})
