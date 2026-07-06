// CRUD and import/export for named, user-visible "saved templates" — lists a
// user explicitly saves from the list view to reactivate later from the
// Home page. Distinct from draftStorage.ts, which auto-saves an unnamed
// safety-net copy of whatever list is currently open.
import type { TaskList } from './taskList'
import { fromWire, toWire, type TaskListWire } from './wire'

const STORAGE_KEY = 'todo-fun-app:templates'
const FILE_VERSION = 1

export interface SavedTemplate {
  id: string
  name: string
  list: TaskList
  createdAt: string
  updatedAt: string
}

interface SavedTemplateWire {
  id: string
  name: string
  list: TaskListWire
  createdAt: string
  updatedAt: string
}

// The versioned shape persisted to localStorage and produced by
// exportTemplates. Bumping FILE_VERSION lets a future release change the
// on-disk shape without breaking previously exported JSON files.
export interface SavedTemplatesFileV1 {
  version: 1
  templates: SavedTemplateWire[]
}

function readFile(): SavedTemplatesFileV1 {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return { version: FILE_VERSION, templates: [] }
  try {
    const parsed = JSON.parse(raw) as SavedTemplatesFileV1
    if (parsed.version !== FILE_VERSION || !Array.isArray(parsed.templates)) {
      return { version: FILE_VERSION, templates: [] }
    }
    return parsed
  } catch {
    return { version: FILE_VERSION, templates: [] }
  }
}

function writeFile(file: SavedTemplatesFileV1): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(file))
}

function toInternal(wire: SavedTemplateWire): SavedTemplate {
  return { ...wire, list: fromWire(wire.list) }
}

function toWireTemplate(template: SavedTemplate): SavedTemplateWire {
  return { ...template, list: toWire(template.list) }
}

/**
 * All saved templates, most-recently-updated first, for the Home page grid.
 * Storage keeps templates in least-recently-updated order internally (see
 * writeFile call sites) so this is a cheap reverse rather than a timestamp
 * sort — avoids ties when two updates land in the same millisecond.
 */
export function listTemplates(): SavedTemplate[] {
  return readFile().templates.map(toInternal).reverse()
}

/** Persists `list` as a new named template, e.g. from the list view's "Save as template" action. */
export function saveNewTemplate(name: string, list: TaskList): SavedTemplate {
  const now = new Date().toISOString()
  const template: SavedTemplate = {
    id: crypto.randomUUID(),
    name,
    list,
    createdAt: now,
    updatedAt: now,
  }
  const file = readFile()
  file.templates.push(toWireTemplate(template))
  writeFile(file)
  return template
}

/**
 * Overwrites an existing template's name and/or contents, e.g. renaming it
 * or re-saving after further edits. Moves the template to the end of
 * storage order so listTemplates (which reverses that order) shows it first.
 */
export function updateTemplate(id: string, changes: Partial<Pick<SavedTemplate, 'name' | 'list'>>): void {
  const file = readFile()
  const existing = file.templates.find((template) => template.id === id)
  if (!existing) return
  const updated: SavedTemplate = {
    ...toInternal(existing),
    ...changes,
    updatedAt: new Date().toISOString(),
  }
  const remaining = file.templates.filter((template) => template.id !== id)
  writeFile({ ...file, templates: [...remaining, toWireTemplate(updated)] })
}

export function deleteTemplate(id: string): void {
  const file = readFile()
  writeFile({ ...file, templates: file.templates.filter((template) => template.id !== id) })
}

/** Serializes every saved template to a JSON string, for a file download. */
export function exportTemplates(): string {
  return JSON.stringify(readFile(), null, 2)
}

/**
 * Merges templates from a previously exported JSON string into current
 * storage. Templates sharing an id with an existing one are overwritten;
 * everything else is added alongside what's already saved. Throws if `json`
 * isn't a recognized SavedTemplatesFileV1 so the caller can surface an
 * import error rather than silently discarding data.
 */
export function importTemplates(json: string): void {
  const parsed = JSON.parse(json) as SavedTemplatesFileV1
  if (parsed.version !== FILE_VERSION || !Array.isArray(parsed.templates)) {
    throw new Error('Unrecognized templates file format')
  }
  const file = readFile()
  const byId = new Map(file.templates.map((template) => [template.id, template]))
  for (const incoming of parsed.templates) {
    byId.set(incoming.id, incoming)
  }
  writeFile({ version: FILE_VERSION, templates: Array.from(byId.values()) })
}
