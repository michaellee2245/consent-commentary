<script>
  import { closeMedia } from '../state/media.svelte.js'

  // Screen activity (request 25): a simulated "you are sharing your screen" state —
  // a green border around the whole page and a notice at the bottom with STOP SHARING.
  // Nothing is actually captured; the browser's real screen-picker is never opened.
</script>

<div class="border no-print" aria-hidden="true"></div>

<div class="notice no-print" role="status">
  <span class="dot" aria-hidden="true"></span>
  <span class="label">YOUR SCREEN IS BEING SHARED</span>
  <button onclick={() => closeMedia('screen')}>STOP SHARING</button>
</div>

<style>
  .border {
    position: fixed;
    inset: 0;
    z-index: 1500000; /* above pop-ups and panels, below the cursor trail */
    border: 4px solid #22c55e;
    pointer-events: none;
  }

  .notice {
    position: fixed;
    left: 50%;
    bottom: max(12px, 1.5vw);
    z-index: 1500001;
    display: flex;
    align-items: center;
    gap: 0.9em;
    max-width: calc(100% - 2 * var(--gutter));
    padding: 0.5em 0.5em 0.5em 1em;
    font: 500 clamp(11px, 0.9vw, 14px) / 1 var(--font-mono);
    color: #fff;
    background: #1f1f1f;
    border-radius: 999px;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .dot {
    flex: none;
    width: 0.7em;
    height: 0.7em;
    border-radius: 50%;
    background: #22c55e;
  }
  .label {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button {
    flex: none;
    padding: 0.6em 1em;
    font: inherit;
    color: #fff;
    background: #e5322d;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    transition: background-color 200ms ease;
  }
  button:hover {
    background: #c42520;
  }
  button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
</style>
