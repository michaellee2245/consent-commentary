<script>
  import { scale } from 'svelte/transition'
  import { respond, focusWindow } from '../state/session.svelte.js'
  import PillButton from './PillButton.svelte'
  import Icon from './Icon.svelte'

  let { win } = $props()

  // Placeholder: same header on every window for now.
  const HEADER = 'MUST APPROVE TO VIEW CONTENT'

  const text = $derived(win.request.copy[win.tone])

  // ── Dragging: grab anywhere except the buttons ──
  // Position is win.x / win.y (0–1 across the free space inside the gutters),
  // so a drag converts pixels to that fraction and clamps it — the window can
  // be pulled anywhere but never off-screen.
  let el
  let drag = $state(null)

  function down(e) {
    focusWindow(win.uid)
    if (e.target.closest('button')) return
    const layer = el.parentElement
    const g = parseFloat(getComputedStyle(el).getPropertyValue('--gutter')) || 16
    drag = {
      startX: e.clientX,
      startY: e.clientY,
      x: win.x,
      y: win.y,
      // free travel in px (layout size, ignoring the scale transform)
      spanX: layer.clientWidth - 2 * g - el.offsetWidth,
      spanY: layer.clientHeight - 2 * g - el.offsetHeight,
    }
    el.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (!drag) return
    const clamp = (v) => Math.min(1, Math.max(0, v))
    if (drag.spanX > 0) win.x = clamp(drag.x + (e.clientX - drag.startX) / drag.spanX)
    if (drag.spanY > 0) win.y = clamp(drag.y + (e.clientY - drag.startY) / drag.spanY)
  }
  function up() {
    drag = null
  }

  // ── Fit the type so no word is ever split across lines ──
  // The size already scales with the window (--u). On top of that, if the
  // longest word is still wider than the text box (long word, narrow phone,
  // a wide face like GYS Pixels), shrink the type by exactly the amount needed.
  // Words can't break (no hyphens, no overflow-wrap), so an over-long word
  // shows up as scrollWidth > clientWidth.
  function fitWords(node) {
    let lastWidth = -1
    const measure = () => {
      node.style.setProperty('--fit', '1')
      const over = node.scrollWidth / node.clientWidth
      if (over > 1) node.style.setProperty('--fit', String(Math.floor((1 / over) * 0.98 * 1000) / 1000))
    }
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (w === lastWidth) return // our own font change only alters the height
      lastWidth = w
      measure()
    })
    ro.observe(node)
    // re-measure once the custom typeface has actually loaded
    document.fonts?.ready.then(measure)
    document.fonts?.addEventListener('loadingdone', measure)
    return {
      destroy() {
        ro.disconnect()
        document.fonts?.removeEventListener('loadingdone', measure)
      },
    }
  }
</script>

<!--
  One consent request — Figma "Group 60" (577 × 499 at 1440).
  Structure is shared by every tone; colors and the request typeface come
  from [data-tone] variables in src/styles/tones.css; the body color and its
  black/white text color are chosen per window (see engine/selection.js).
-->
<div
  bind:this={el}
  class="window"
  class:dragging={!!drag}
  data-tone={win.tone}
  role="dialog"
  tabindex="-1"
  aria-label={win.request.title}
  style:--x={win.x}
  style:--y={win.y}
  style:--win-bg={win.bg}
  style:--win-fg={win.fg}
  style:--scale={win.scale}
  style:z-index={win.z}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  transition:scale={{ duration: 120, start: 0.9 }}
>
  <header class="titlebar">
    <span class="circle"><Icon name="arrow-down" /></span>
    <span class="header-text">{HEADER}</span>
    <span class="circle"><Icon name="arrow-down" /></span>
  </header>

  <div class="body">
    <p class="request" use:fitWords>{text}</p>

    <footer class="actions">
      <PillButton label="ACCEPT" icon="check" onclick={() => respond(win.uid, 'accept')} />
      <PillButton label="ACCEPT ALL" icon="check-double" onclick={() => respond(win.uid, 'accept_all')} />
      <PillButton label="DECLINE" icon="x" onclick={() => respond(win.uid, 'decline')} />
    </footer>
  </div>
</div>

<style>
  .window {
    /* Size comes from --win-size / --win-w in app.css (shared with the live panels). */
    --w: var(--win-w);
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
    cursor: grab;
    touch-action: none; /* a finger drags the window instead of scrolling */
    user-select: none;
  }
  .window.dragging {
    cursor: grabbing;
  }

  /* Phones: never wider than the screen. The escalation scale-up (up to 1.35×)
     is dropped here, since a transform would push a full-width window past the
     edges regardless of max-width. */
  @media (max-width: 767px) {
    .window {
      max-width: 100%;
      transform: translate(calc(var(--x) * -100%), calc(var(--y) * -100%));
    }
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
    /* scales with the window; --fit (≤ 1) shrinks it so the longest word fits on one line */
    font-size: clamp(10px, calc(82 * var(--u) * var(--win-text-scale, 1) * var(--fit, 1)), 200px);
    font-weight: var(--win-font-weight, 400);
    font-style: var(--win-font-style, normal);
    font-stretch: var(--win-font-stretch, 100%);
    font-variation-settings: var(--win-font-variation, normal);
    text-transform: var(--win-text-transform, none);
    line-height: var(--win-line-height, normal);
    /* never split a word: break only between words (fitWords sizes the type to suit) */
    hyphens: manual;
    overflow-wrap: normal;
    word-break: normal;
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
