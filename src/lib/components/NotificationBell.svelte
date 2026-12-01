<script>
  import { scale } from 'svelte/transition'
  import { session } from '../state/session.svelte.js'

  // Every request accepted this session (ACCEPT or ACCEPT ALL).
  const count = $derived(session.decisions.filter((d) => d.response !== 'decline').length)
</script>

<!-- Top-right bell, shown once "Notifications" is accepted. Placeholder bell drawing. -->
<div class="bell no-print" aria-label="{count} notifications" role="status" transition:scale={{ duration: 150, start: 0.6 }}>
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
    <path
      d="M12 3a6 6 0 0 0-6 6v4.2L4.2 16.5a.8.8 0 0 0 .7 1.2h14.2a.8.8 0 0 0 .7-1.2L18 13.2V9a6 6 0 0 0-6-6Z"
      fill="currentColor"
    />
    <path d="M9.5 19.2a2.5 2.5 0 0 0 5 0Z" fill="currentColor" />
  </svg>
  {#key count}
    <span class="badge" in:scale={{ duration: 200, start: 1.8 }}>{count}</span>
  {/key}
</div>

<style>
  .bell {
    --stroke: 0.1183em;
    position: fixed;
    top: max(12px, 2.778vw); /* level with WITHDRAW */
    right: var(--gutter);
    z-index: 1000001;
    display: grid;
    place-items: center;
    width: 1.942em; /* same circle as the pill buttons */
    height: 1.942em;
    font-size: clamp(12px, 1.042vw, 15px); /* matches WITHDRAW */
    color: #000;
    background: #fff;
    border: var(--stroke) solid #000;
    border-radius: 50%;
    pointer-events: none;
  }
  svg {
    width: 1.05em;
    height: 1.05em;
  }
  .badge {
    position: absolute;
    top: -0.45em;
    right: -0.55em;
    min-width: 1.35em;
    height: 1.35em;
    padding: 0 0.3em;
    display: grid;
    place-items: center;
    font: 500 0.72em / 1 var(--font-mono);
    color: #fff;
    background: #ec2324;
    border-radius: 999px;
  }
</style>
