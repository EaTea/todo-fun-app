<script lang="ts">
  import { router } from './router.svelte'
  import Home from './components/Home.svelte'
  import ListView from './components/ListView.svelte'
</script>

{#if router.current.name === 'home'}
  <Home />
{:else}
  <ListView />
{/if}
