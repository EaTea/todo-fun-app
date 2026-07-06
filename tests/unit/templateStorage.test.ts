import { beforeEach, describe, expect, it } from 'vitest'
import { addTask, emptyTaskList } from '../../src/state/taskList'
import {
  deleteTemplate,
  exportTemplates,
  importTemplates,
  listTemplates,
  saveNewTemplate,
  updateTemplate,
} from '../../src/state/templateStorage'

beforeEach(() => {
  localStorage.clear()
})

describe('templateStorage', () => {
  it('starts empty', () => {
    expect(listTemplates()).toEqual([])
  })

  it('saveNewTemplate persists a template retrievable via listTemplates', () => {
    const list = addTask(emptyTaskList(), 'Milk')
    const saved = saveNewTemplate('Groceries', list)

    const templates = listTemplates()
    expect(templates).toHaveLength(1)
    expect(templates[0]).toMatchObject({ id: saved.id, name: 'Groceries', list })
  })

  it('listTemplates orders by most-recently-updated first', () => {
    saveNewTemplate('First', emptyTaskList())
    const second = saveNewTemplate('Second', emptyTaskList())

    updateTemplate(second.id, { name: 'Second (renamed)' })

    expect(listTemplates().map((t) => t.name)).toEqual(['Second (renamed)', 'First'])
  })

  it('updateTemplate changes name/list without affecting other templates', () => {
    const a = saveNewTemplate('A', emptyTaskList())
    saveNewTemplate('B', emptyTaskList())
    const newList = addTask(emptyTaskList(), 'New task')

    updateTemplate(a.id, { list: newList })

    const templates = listTemplates()
    expect(templates.find((t) => t.id === a.id)?.list).toEqual(newList)
    expect(templates.find((t) => t.name === 'B')?.list.tasks).toEqual([])
  })

  it('deleteTemplate removes only the matching template', () => {
    const a = saveNewTemplate('A', emptyTaskList())
    saveNewTemplate('B', emptyTaskList())

    deleteTemplate(a.id)

    expect(listTemplates().map((t) => t.name)).toEqual(['B'])
  })

  it('exportTemplates/importTemplates round-trip through a fresh store', () => {
    saveNewTemplate('A', addTask(emptyTaskList(), 'Task A'))
    saveNewTemplate('B', addTask(emptyTaskList(), 'Task B'))
    const exported = exportTemplates()

    localStorage.clear()
    importTemplates(exported)

    expect(listTemplates().map((t) => t.name).sort()).toEqual(['A', 'B'])
  })

  it('importTemplates merges into existing templates, overwriting shared ids', () => {
    const a = saveNewTemplate('A', emptyTaskList())
    const exported = exportTemplates()

    updateTemplate(a.id, { name: 'A (changed locally)' })
    saveNewTemplate('C', emptyTaskList())

    importTemplates(exported)

    const names = listTemplates().map((t) => t.name).sort()
    expect(names).toEqual(['A', 'C'])
  })

  it('importTemplates throws on an unrecognized file format', () => {
    expect(() => importTemplates(JSON.stringify({ foo: 'bar' }))).toThrow()
  })
})
