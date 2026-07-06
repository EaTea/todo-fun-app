<script lang="ts">
  // The working view: shows Active/Completed sections for whatever list is
  // open, driven by the URL hash (see router.svelte.ts). All persistence
  // side effects (URL sync, draft auto-save) live in ListViewStore; this
  // component only dispatches pure state/taskList.ts mutations through it.
  import { dragHandle, dragHandleZone, type DndEvent } from 'svelte-dnd-action'
  import { goHome, router } from '../router.svelte'
  import { ListViewStore } from '../stores/listViewStore.svelte'
  import {
    activeTasks,
    addTask,
    completedTasks,
    deleteTask,
    emptyTaskList,
    renameTask,
    reorderActiveTasks,
    type Task,
    toggleTask,
  } from '../state/taskList'
  import { saveNewTemplate } from '../state/templateStorage'
  import { decodeUrlState } from '../state/urlCodec'

  let store = $state<ListViewStore>()

  // Re-opens the store whenever the route actually navigates to a different
  // list (a real navigation event, not our own debounced replaceState calls
  // in ListViewStore, which don't fire hashchange — see router.svelte.ts).
  // The returned cleanup disposes the outgoing store's pending debounced
  // sync so it can't fire later and overwrite whatever's navigated to next.
  $effect(() => {
    const route = router.current
    if (route.name !== 'list') return
    const decoded = route.hashFragment ? decodeUrlState(route.hashFragment) : null
    const newStore = new ListViewStore(decoded ?? emptyTaskList())
    store = newStore
    return () => newStore.dispose()
  })

  // svelte-dnd-action needs to own a plain array it can reorder mid-drag
  // (via the `consider` event) before we commit that order back into the
  // store on `finalize`. Kept as separate local state instead of deriving
  // straight from the store so in-progress drags render smoothly without
  // round-tripping through ListViewStore on every pointer move.
  let activeItems = $state<Task[]>([])
  $effect(() => {
    activeItems = store ? activeTasks(store.list) : []
  })

  const completedItems = $derived(store ? completedTasks(store.list) : [])

  let newTaskText = $state('')
  let templateName = $state('')
  let saveMessage = $state('')

  function handleAddTask(event: SubmitEvent): void {
    event.preventDefault()
    if (!store || !newTaskText.trim()) return
    store.update(addTask(store.list, newTaskText))
    newTaskText = ''
  }

  function handleToggle(id: string): void {
    if (!store) return
    store.update(toggleTask(store.list, id))
  }

  function handleDelete(id: string): void {
    if (!store) return
    store.update(deleteTask(store.list, id))
  }

  function handleRename(id: string, text: string): void {
    if (!store) return
    store.update(renameTask(store.list, id, text))
  }

  function handleDndConsider(event: CustomEvent<DndEvent<Task>>): void {
    activeItems = event.detail.items
  }

  function handleDndFinalize(event: CustomEvent<DndEvent<Task>>): void {
    activeItems = event.detail.items
    if (!store) return
    store.update(reorderActiveTasks(store.list, activeItems.map((task) => task.id)))
  }

  function handleSaveTemplate(event: SubmitEvent): void {
    event.preventDefault()
    if (!store || !templateName.trim()) return
    saveNewTemplate(templateName.trim(), store.list)
    saveMessage = `Saved as "${templateName.trim()}"`
    templateName = ''
  }
</script>

{#if store}
  <button class="ghost back" onclick={goHome}>&larr; Home</button>

  <section>
    <h2>Active</h2>
    <form onsubmit={handleAddTask}>
      <input bind:value={newTaskText} placeholder="Add a task" aria-label="New task" />
      <button type="submit">Add</button>
    </form>

    <ul
      class="task-list"
      use:dragHandleZone={{ items: activeItems, flipDurationMs: 150 }}
      onconsider={handleDndConsider}
      onfinalize={handleDndFinalize}
    >
      {#each activeItems as task (task.id)}
        <li class="task">
          <span class="drag-handle" use:dragHandle aria-label={`Reorder "${task.text}"`}>⠿</span>
          <input
            type="checkbox"
            checked={task.completed}
            onchange={() => handleToggle(task.id)}
            aria-label={`Mark "${task.text}" complete`}
          />
          <input
            class="task-text"
            value={task.text}
            onchange={(event) => handleRename(task.id, (event.target as HTMLInputElement).value)}
            aria-label={`Edit "${task.text}"`}
          />
          <button class="ghost" onclick={() => handleDelete(task.id)} aria-label={`Delete "${task.text}"`}
            >Delete</button
          >
        </li>
      {/each}
    </ul>
  </section>

  <section>
    <h2>Completed</h2>
    <ul class="task-list">
      {#each completedItems as task (task.id)}
        <li class="task">
          <input
            type="checkbox"
            checked={task.completed}
            onchange={() => handleToggle(task.id)}
            aria-label={`Mark "${task.text}" active`}
          />
          <span class="task-text done">{task.text}</span>
          <button class="ghost" onclick={() => handleDelete(task.id)} aria-label={`Delete "${task.text}"`}
            >Delete</button
          >
        </li>
      {/each}
    </ul>
  </section>

  <section>
    <h3>Save as template</h3>
    <form onsubmit={handleSaveTemplate}>
      <input bind:value={templateName} placeholder="Template name" aria-label="Template name" />
      <button type="submit">Save</button>
    </form>
    {#if saveMessage}<p class="save-message">{saveMessage}</p>{/if}
  </section>
{/if}

<style>
  section {
    margin-bottom: 32px;
  }

  .back {
    margin-bottom: 16px;
  }

  form {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  form input {
    flex: 1;
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--bg);
  }

  button {
    padding: 8px 14px;
    border-radius: 6px;
    border: 1px solid var(--accent);
    background: var(--accent);
    color: var(--accent-contrast);
  }

  button.ghost {
    background: transparent;
    color: var(--text);
    border-color: var(--border);
  }

  .task-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 8px;
  }

  .task {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
  }

  .drag-handle {
    cursor: grab;
    color: var(--text-muted);
    padding: 0 2px;
    touch-action: none;
  }

  .task-text {
    flex: 1;
    border: none;
    background: transparent;
    color: inherit;
    padding: 4px;
  }

  .task-text.done {
    text-decoration: line-through;
    color: var(--text-muted);
  }

  .save-message {
    color: var(--accent);
  }
</style>
