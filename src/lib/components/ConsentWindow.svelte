<script>
  import { scale } from 'svelte/transition'
  import { respond, focusWindow } from '../state/session.svelte.js'

  let { win } = $props()

  const text = $derived(win.request.copy[win.tone])
</script>

<!--
  One consent request. Structure is shared by every tone;
  the look comes from [data-tone] variables in src/styles/tones.css.
-->
<div
  class="window"
  data-tone={win.tone}
  role="dialog"
  tabindex="-1"
  aria-label={win.request.title}
  style:--x={win.x}
  style:--y={win.y}
  style:z-index={win.z}
  onpointerdown={() => focusWindow(win.uid)}
  transition:scale={{ duration: 120, start: 0.9 }}
>
  <header class="titlebar">
    <span>{win.request.title}</span>
  </header>

  <div class="body">
    <p>{text}</p>
  </div>

  <footer class="actions">
    <button class="accept" onclick={() => respond(win.uid, 'accept')}>Accept</button>
    <button class="accept-all" onclick={() => respond(win.uid, 'accept_all')}>Accept all</button>
    <button class="decline" onclick={() => respond(win.uid, 'decline')}>Decline</button>
  </footer>
</div>

<style>
  .window {
    --w: min(var(--win-width), calc(100vw - 2 * var(--gutter)));
    position: absolute;
    width: var(--w);
    /* keep fully on-screen: x/y are 0–1 */
    left: calc(var(--gutter) + var(--x) * (100% - var(--w) - 2 * var(--gutter)));
    top: calc(var(--gutter) + var(--y) * (100% - var(--win-est-height) - 2 * var(--gutter)));
    transform: scale(var(--scale, 1));
    transform-origin: top left;
    pointer-events: auto;

    font-family: var(--win-font);
    color: var(--win-fg);
    background: var(--win-bg);
    border: var(--win-border);
    box-shadow: var(--win-shadow);
    backdrop-filter: blur(var(--blur, 0px));
  }

  .titlebar {
    padding: 0.35em 0.6em;
    font-family: var(--win-title-font, var(--win-font));
    font-size: 0.8rem;
    color: var(--win-title-fg);
    background: var(--win-title-bg);
    user-select: none;
  }

  .body {
    padding: 1rem;
  }
  .body p {
    margin: 0;
    font-size: var(--win-text-size, 1rem);
    line-height: 1.35;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0 1rem 1rem;
  }
  .actions button {
    flex: 1 1 auto;
    padding: 0.45em 0.8em;
    font-size: 0.75rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--win-btn-fg);
    background: var(--win-btn-bg);
    border: var(--win-btn-border);
  }
  .actions .accept-all {
    color: var(--win-primary-fg);
    background: var(--win-primary-bg);
  }
</style>
