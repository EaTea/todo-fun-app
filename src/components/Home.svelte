<script lang="ts">
  // Landing page: lets the user resume an in-progress list (the draft
  // safety net), start a new one, or reopen/manage saved templates. All
  // template/draft persistence goes through state/templateStorage.ts and
  // state/draftStorage.ts — this component only renders that data and wires
  // up navigation via router.svelte.ts.
  import { clearDraft, loadDraft } from '../state/draftStorage'
  import {
    deleteTemplate,
    exportTemplates,
    importTemplates,
    listTemplates,
    type SavedTemplate,
  } from '../state/templateStorage'
  import { emptyTaskList } from '../state/taskList'
  import { encodeUrlState } from '../state/urlCodec'
  import { goToList } from '../router.svelte'

  let templates = $state<SavedTemplate[]>(listTemplates())
  let draft = $state(loadDraft())
  let importError = $state('')

  function refreshTemplates(): void {
    templates = listTemplates()
  }

  function startNewList(): void {
    goToList(encodeUrlState(emptyTaskList()))
  }

  function continueDraft(): void {
    if (!draft) return
    goToList(encodeUrlState(draft))
  }

  function dismissDraft(): void {
    clearDraft()
    draft = null
  }

  function openTemplate(template: SavedTemplate): void {
    goToList(encodeUrlState(template.list))
  }

  function handleDelete(id: string): void {
    deleteTemplate(id)
    refreshTemplates()
  }

  function handleExportAll(): void {
    const blob = new Blob([exportTemplates()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'todo-fun-app-templates.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportFile(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    try {
      importTemplates(await file.text())
      refreshTemplates()
      importError = ''
    } catch {
      importError = 'Could not import that file — is it a valid templates export?'
    } finally {
      input.value = ''
    }
  }
</script>

<h1>Todo Fun</h1>

{#if draft && draft.tasks.length > 0}
  <div class="banner">
    <p>You have an unsaved list in progress ({draft.tasks.length} tasks).</p>
    <div class="banner-actions">
      <button onclick={continueDraft}>Continue</button>
      <button class="ghost" onclick={dismissDraft}>Dismiss</button>
    </div>
  </div>
{/if}

<div class="actions">
  <button onclick={startNewList}>New list</button>
  <button class="ghost" onclick={handleExportAll} disabled={templates.length === 0}>Export all</button>
  <label class="import-button">
    Import
    <input type="file" accept="application/json" onchange={handleImportFile} hidden />
  </label>
</div>

{#if importError}
  <p class="error">{importError}</p>
{/if}

<h2>Saved templates</h2>

{#if templates.length === 0}
  <p class="empty">No saved templates yet — save a list from the list view to see it here.</p>
{:else}
  <ul class="templates">
    {#each templates as template (template.id)}
      <li class="template-card">
        <button class="template-open" onclick={() => openTemplate(template)}>
          <strong>{template.name}</strong>
          <span>{template.list.tasks.length} tasks</span>
        </button>
        <button class="ghost" onclick={() => handleDelete(template.id)} aria-label={`Delete ${template.name}`}>
          Delete
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    margin-bottom: 20px;
    border-radius: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
  }

  .banner p {
    margin: 0;
  }

  .banner-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
  }

  .actions {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    flex-wrap: wrap;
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

  button:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .import-button {
    display: inline-flex;
    align-items: center;
    padding: 8px 14px;
    border-radius: 6px;
    border: 1px solid var(--border);
    cursor: pointer;
  }

  .error {
    color: var(--danger);
  }

  .empty {
    color: var(--text-muted);
  }

  .templates {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .template-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 4px;
  }

  .template-open {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    background: transparent;
    border: none;
    color: var(--text);
    text-align: left;
    padding: 8px 12px;
  }

  .template-open span {
    color: var(--text-muted);
    font-size: 0.85em;
  }
</style>
