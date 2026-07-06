import { describe, expect, it } from 'vitest'
import {
  activeTasks,
  addTask,
  completedTasks,
  deleteTask,
  emptyTaskList,
  renameList,
  renameTask,
  reorderActiveTasks,
  toggleTask,
} from '../../src/state/taskList'

describe('taskList', () => {
  it('addTask appends a new incomplete task and ignores blank input', () => {
    const list = addTask(emptyTaskList(), 'Buy milk')
    expect(list.tasks).toHaveLength(1)
    expect(list.tasks[0]).toMatchObject({ text: 'Buy milk', completed: false })

    const unchanged = addTask(list, '   ')
    expect(unchanged.tasks).toHaveLength(1)
  })

  it('toggleTask flips only the matching task', () => {
    let list = addTask(emptyTaskList(), 'A')
    list = addTask(list, 'B')
    const [a, b] = list.tasks

    const toggled = toggleTask(list, a.id)
    expect(toggled.tasks.find((t) => t.id === a.id)?.completed).toBe(true)
    expect(toggled.tasks.find((t) => t.id === b.id)?.completed).toBe(false)
  })

  it('renameTask updates text and ignores blank input', () => {
    let list = addTask(emptyTaskList(), 'A')
    const id = list.tasks[0].id

    list = renameTask(list, id, 'Updated')
    expect(list.tasks[0].text).toBe('Updated')

    list = renameTask(list, id, '   ')
    expect(list.tasks[0].text).toBe('Updated')
  })

  it('deleteTask removes only the matching task', () => {
    let list = addTask(emptyTaskList(), 'A')
    list = addTask(list, 'B')
    const idToDelete = list.tasks[0].id

    list = deleteTask(list, idToDelete)
    expect(list.tasks).toHaveLength(1)
    expect(list.tasks[0].text).toBe('B')
  })

  it('renameList updates the title', () => {
    const list = renameList(emptyTaskList(), 'Groceries')
    expect(list.title).toBe('Groceries')
  })

  it('activeTasks/completedTasks split by completion status, preserving relative order', () => {
    let list = addTask(emptyTaskList(), 'A')
    list = addTask(list, 'B')
    list = addTask(list, 'C')
    list = toggleTask(list, list.tasks[1].id) // complete B

    expect(activeTasks(list).map((t) => t.text)).toEqual(['A', 'C'])
    expect(completedTasks(list).map((t) => t.text)).toEqual(['B'])
  })

  it('reorderActiveTasks reorders only the active tasks, leaving completed tasks untouched', () => {
    let list = addTask(emptyTaskList(), 'A')
    list = addTask(list, 'B')
    list = addTask(list, 'C')
    list = toggleTask(list, list.tasks[2].id) // complete C
    const [a, b] = list.tasks

    list = reorderActiveTasks(list, [b.id, a.id])

    expect(activeTasks(list).map((t) => t.text)).toEqual(['B', 'A'])
    expect(completedTasks(list).map((t) => t.text)).toEqual(['C'])
  })
})
