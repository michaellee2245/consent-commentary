<script>
  import { scale } from 'svelte/transition'
  import { respond, focusWindow } from '../state/session.svelte.js'
  import PillButton from './PillButton.svelte'
  import Icon from './Icon.svelte'

  let { win } = $props()

  // Placeholder: same header on every window for now.
  const HEADER = 'MUST APPROVE TO VIEW CONTENT'

  const text = $derived(win.request.copy[win.tone])
</script>

<!--
  One consent request — Figma "Group 60" (577 × 499 at 1440).
  Structure is shared by every tone; colors and the request typeface come
  from [data-tone] variables in src/styles/tones.css; the body color and its
  black/white text color are chosen per window (see engine/selection.js).
-->
<div
  class="window"
  data-tone={win.tone}
  role="dialog"
  tabindex="-1"
  aria-label={win.request.title}
  style:--x={win.x}
  style:--y={win.y}
  style:--win-bg={win.bg}
  style:--win-fg={win.fg}
  style:z-index={win.z}
  onpointerdown={() => focusWindow(win.uid)}
  transition:scale={{ duration: 120, start: 0.9 }}
>
  <header class="titlebar">
    <span class="circle"><Icon name="arrow-down" /></span>
    <span class="header-text">{HEADER}</span>
    <span class="circle"><Icon name="arrow-down" /></span>
  </header>

  <div class="body">
    <p class="request">{text}</p>

    <footer class="actions">
      <PillButton label="ACCEPT" icon="check" onclick={() => respond(win.uid, 'accept')} />
      <PillButton label="ACCEPT ALL" icon="check-double" onclick={() => respond(win.uid, 'accept_all')} />
      <PillButton label="DECLINE" icon="x" onclick={() => respond(win.uid, 'decline')} />
    </footer>
  </div>
</div>

<style>
  .window {
    /* Window width: 577px on the 1440px artboard, scaling with the viewport. */
    --w: min(max(300px, 40.07vw), calc(100vw - 2 * var(--gutter)));
    /* One Figma pixel at the current window size. Everything inside uses it. */
    --u: calc(var(--w) / 577);
    --stroke: calc(2.958 * var(--u));

    position: absolute;
    width: var(--w);
    /* x/y are 0–1; translate by the same fraction so the window stays on-screen. */
    left: calc(var(--gutter) + var(--x) * (100% - 2 * var(--gutter)));
    top: calc(var(--gutter) + var(--y) * (100% - 2 * var(--gutter)));
    transform: translate(calc(var(--x) * -100%), calc(var(--y) * -100%)) scale(var(--scale, 1));
    pointer-events: auto;
    color: var(--win-fg);
  }

  /* Phones: windows span the screen width (minus gutters). */
  @media (max-width: 767px) {
    .window {
      --w: calc(100vw - 2 * var(--gutter));
    }
  }

  /* Escalating blur of the text around each window (driven by intensity). */
  .window::before {
    content: '';
    position: absolute;
    inset: calc(-60 * var(--u));
    z-index: -1;
    pointer-events: none;
    backdrop-filter: blur(var(--blur, 0px));
    -webkit-backdrop-filter: blur(var(--blur, 0px));
    -webkit-mask: radial-gradient(closest-side, #000 70%, transparent);
    mask: radial-gradient(closest-side, #000 70%, transparent);
  }

  /* ── Title bar: 49px, grey, circled arrows at each end, mono header ── */
  .titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: calc(49 * var(--u));
    margin-bottom: calc(1 * var(--u));
    font-family: var(--win-title-font, var(--font-mono));
    font-weight: 500;
    font-size: calc(25 * var(--u));
    line-height: normal;
    color: #000;
    background: #dbdbdb; /* always grey, per Figma */
    user-select: none;
  }
  .circle {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: calc(48.56 * var(--u));
    height: calc(48.56 * var(--u));
    border: var(--stroke) solid currentColor;
    border-radius: 50%;
  }
  .header-text {
    white-space: nowrap;
  }

  /* ── Body: white panel, large request text, buttons flush to the edges ── */
  .body {
    padding: calc(21 * var(--u)) 0 calc(26 * var(--u));
    background: var(--win-bg);
  }
  .request {
    margin: 0 calc(22 * var(--u)) calc(71 * var(--u));
    font-family: var(--win-font);
    font-size: calc(82 * var(--u) * var(--win-text-scale, 1));
    font-weight: var(--win-font-weight, 400);
    font-style: var(--win-font-style, normal);
    font-stretch: var(--win-font-stretch, 100%);
    font-variation-settings: var(--win-font-variation, normal);
    text-transform: var(--win-text-transform, none);
    line-height: var(--win-line-height, normal);
    overflow-wrap: break-word;
    hyphens: auto;
    hyphenate-limit-chars: 10 4 4; /* only split long words, never e.g. "access" */
  }

  .actions {
    display: flex;
    justify-content: space-between;
    font-size: calc(24.776 * var(--u));
  }
  /* Neighbouring buttons overlap slightly in Figma (~2.2px). */
  .actions > :global(* + *) {
    margin-left: calc(-2.2 * var(--u));
  }
</style>
