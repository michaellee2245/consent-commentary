<script>
  import { session } from './lib/state/session.svelte.js'
  import Intro from './lib/components/Intro.svelte'
  import Experience from './lib/components/Experience.svelte'
  import Receipt from './lib/components/Receipt.svelte'
  import ConnectionLost from './lib/components/ConnectionLost.svelte'
  import LivePanels from './lib/components/LivePanels.svelte'
  import CursorTrail from './lib/components/CursorTrail.svelte'
  import NotificationBell from './lib/components/NotificationBell.svelte'
  import ScreenShare from './lib/components/ScreenShare.svelte'
  import { media } from './lib/state/media.svelte.js'
</script>

<main class="app" data-stage={session.stage}>
  {#if session.stage === 'intro'}
    <Intro />
  {:else if session.stage === 'experience'}
    <Experience />
  {:else if session.stage === 'lost'}
    <ConnectionLost />
  {:else}
    <Receipt />
  {/if}
</main>

<!-- Real-permission effects (see src/lib/data/permissions.js) — during the experience only.
     They are also switched off (not just hidden) when the receipt appears. -->
{#if session.stage === 'experience'}
  <LivePanels />
  {#if media.notifications}<NotificationBell />{/if}
  {#if media.cursor}<CursorTrail />{/if}
  {#if media.screen}<ScreenShare />{/if}
{/if}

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
