// Internal, in-memory representation of a todo list. This is the shape all
// app logic and UI components work with; it is never persisted directly —
// see wire.ts for the serializable form used by the URL, templates, and the
// draft safety net.

export interface Task {
  id: string
  text: string
  completed: boolean
}

export interface TaskList {
  title: string
  tasks: Task[]
}

/** Starting point for a brand-new list, e.g. from the Home page's "New list" button. */
export function emptyTaskList(title = ''): TaskList {
  return { title, tasks: [] }
}

/** Appends a new, incomplete task. Ignores blank/whitespace-only input. */
export function addTask(list: TaskList, text: string): TaskList {
  const trimmed = text.trim()
  if (!trimmed) return list
  const task: Task = { id: crypto.randomUUID(), text: trimmed, completed: false }
  return { ...list, tasks: [...list.tasks, task] }
}

/** Flips a task between active and completed. */
export function toggleTask(list: TaskList, id: string): TaskList {
  return {
    ...list,
    tasks: list.tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
  }
}

/** Edits a task's text in place. Ignores blank/whitespace-only input. */
export function renameTask(list: TaskList, id: string, text: string): TaskList {
  const trimmed = text.trim()
  if (!trimmed) return list
  return {
    ...list,
    tasks: list.tasks.map((task) => (task.id === id ? { ...task, text: trimmed } : task)),
  }
}

export function deleteTask(list: TaskList, id: string): TaskList {
  return { ...list, tasks: list.tasks.filter((task) => task.id !== id) }
}

export function renameList(list: TaskList, title: string): TaskList {
  return { ...list, title }
}

/**
 * Applies a new drag-and-drop order to the Active section. Completed tasks
 * are display-only (not draggable) and keep their existing relative order;
 * only the active tasks' relative order changes, driven by
 * `orderedActiveIds` from the drag-and-drop library. `activeTasks`/
 * `completedTasks` below are the selectors that split the flat `tasks` array
 * back into the two sections the UI renders — reordering only ever needs to
 * change the relative order within one selector's output, not the whole array.
 */
export function reorderActiveTasks(list: TaskList, orderedActiveIds: string[]): TaskList {
  const byId = new Map(list.tasks.map((task) => [task.id, task]))
  const reorderedActive = orderedActiveIds
    .map((id) => byId.get(id))
    .filter((task): task is Task => task !== undefined)
  const completed = list.tasks.filter((task) => task.completed)
  return { ...list, tasks: [...reorderedActive, ...completed] }
}

/** Tasks to show in the Active section, in display order. */
export function activeTasks(list: TaskList): Task[] {
  return list.tasks.filter((task) => !task.completed)
}

/** Tasks to show in the Completed section, in display order. */
export function completedTasks(list: TaskList): Task[] {
  return list.tasks.filter((task) => task.completed)
}
