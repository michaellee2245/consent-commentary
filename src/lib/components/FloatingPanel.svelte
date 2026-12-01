<script>
  import { onMount } from 'svelte'
  import { scale } from 'svelte/transition'

  /**
   * A live panel (camera / microphone / location) that appears at a random spot,
   * like a consent pop-up, and can be dragged anywhere — e.g. out of the way into a corner.
   */
  let { title, children } = $props()

  let el
  let x = $state(0)
  let y = $state(0)
  let placed = $state(false)
  let z = $state(nextZ())
  let drag = null

  const margin = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 16

  function clampIntoView() {
    const r = el.getBoundingClientRect()
    const m = margin()
    x = Math.min(Math.max(m, x), Math.max(m, innerWidth - r.width - m))
    y = Math.min(Math.max(m, y), Math.max(m, innerHeight - r.height - m))
  }

  onMount(() => {
    const r = el.getBoundingClientRect()
    const m = margin()
    x = m + Math.random() * Math.max(0, innerWidth - r.width - 2 * m)
    y = m + Math.random() * Math.max(0, innerHeight - r.height - 2 * m)
    placed = true
    addEventListener('resize', clampIntoView)
    return () => removeEventListener('resize', clampIntoView)
  })

  function down(e) {
    z = nextZ()
    drag = { dx: e.clientX - x, dy: e.clientY - y }
    el.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (!drag) return
    x = e.clientX - drag.dx
    y = e.clientY - drag.dy
    clampIntoView()
  }
  function up() {
    drag = null
  }
</script>

<script module>
  // Live panels stack above consent windows; the last one touched comes to the front.
  let topZ = 900000
  const nextZ = () => ++topZ
</script>

<section
  bind:this={el}
  class="panel no-print"
  class:dragging={!!drag}
  aria-label={title}
  style:left="{x}px"
  style:top="{y}px"
  style:z-index={z}
  style:visibility={placed ? 'visible' : 'hidden'}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  transition:scale={{ duration: 150, start: 0.9 }}
>
  <header class="titlebar"><span class="dot"></span>{title}</header>
  {@render children()}
</section>

<style>
  .panel {
    position: fixed;
    width: var(--dock-width);
    cursor: grab;
    touch-action: none; /* let a finger drag the panel instead of scrolling */
    user-select: none;
  }
  .panel.dragging {
    cursor: grabbing;
  }

  /* Same grey title bar as the consent windows */
  .titlebar {
    display: flex;
    align-items: center;
    gap: 0.6em;
    padding: 0.45em 0.8em;
    font: 500 clamp(10px, 0.9vw, 13px) / normal var(--font-mono);
    color: #000;
    background: #dbdbdb;
  }
  .dot {
    width: 0.7em;
    height: 0.7em;
    border-radius: 50%;
    background: #ec2324;
    animation: blink 1.2s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
</style>
