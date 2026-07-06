// The single canonical serializable shape for a TaskList. Every persistence
// path (URL hash, saved templates, the draft safety net) stores this shape
// via toWire/fromWire rather than TaskList directly, so there is exactly one
// place that defines "how a list serializes" instead of three
// slightly-different formats drifting apart over time.
import type { Task, TaskList } from './taskList'

export interface TaskWire {
  id: string
  text: string
  completed: boolean
}

export interface TaskListWire {
  title: string
  tasks: TaskWire[]
}

export function toWire(list: TaskList): TaskListWire {
  return {
    title: list.title,
    tasks: list.tasks.map((task): TaskWire => ({ id: task.id, text: task.text, completed: task.completed })),
  }
}

export function fromWire(wire: TaskListWire): TaskList {
  return {
    title: wire.title,
    tasks: wire.tasks.map((task): Task => ({ id: task.id, text: task.text, completed: task.completed })),
  }
}
