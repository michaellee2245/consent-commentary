<script>
  import { session } from '../state/session.svelte.js'
  import ConsentWindow from './ConsentWindow.svelte'
</script>

<!-- Sits above the text. Pointer events pass through except on windows. -->
<div class="layer">
  {#each session.windows as win (win.uid)}
    <ConsentWindow {win} />
  {/each}
</div>

<style>
  .layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
</style>
