<script>
  import { session } from './lib/state/session.svelte.js'
  import Intro from './lib/components/Intro.svelte'
  import Experience from './lib/components/Experience.svelte'
  import Receipt from './lib/components/Receipt.svelte'
</script>

<main class="app" data-stage={session.stage}>
  {#if session.stage === 'intro'}
    <Intro />
  {:else if session.stage === 'experience'}
    <Experience />
  {:else}
    <Receipt />
  {/if}
</main>

<style>
  .app {
    position: relative;
    height: 100dvh;
    overflow: hidden;
  }
  .app[data-stage='receipt'] {
    overflow: auto;
  }
</style>
