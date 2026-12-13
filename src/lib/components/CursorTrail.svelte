<script>
  import { onMount } from 'svelte'

  /**
   * A solid line following the cursor (or a dragging finger) from the moment
   * "Cursor movements" is accepted. It is drawn in white with
   * mix-blend-mode: difference, so it inverts whatever is underneath and stays
   * visible on any colour.
   *
   * Corners are sharp (mitred). Each segment is filled as its own quad whose ends
   * are cut along the shared mitre line, so neighbouring segments meet exactly —
   * no gaps, no overlaps — and each one can still have its own opacity.
   *
   * Each part stays for HOLD ms, then fades out over FADE ms.
   * Points live only in memory for those couple of seconds.
   */
  const HOLD = 1000
  const FADE = 1000
  const WIDTH = 15
  const MITER_LIMIT = 4 // very sharp turns are capped at 4× half the width

  /** @type {HTMLCanvasElement} */
  let canvas

  onMount(() => {
    const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'))
    /** @typedef {{ x: number, y: number, t: number }} Point */
    // `null` marks a break (pointer left the page / new touch)
    /** @type {(Point | null)[]} */
    let points = []
    let raf = null

    function resize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    // unit normal of the segment a → b
    /** @param {Point} a @param {Point} b */
    const normal = (a, b) => {
      const len = Math.hypot(b.x - a.x, b.y - a.y)
      return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len }
    }

    // offset from point i to the outer edge of the line, along the mitre
    /** @param {number} i */
    function miter(i) {
      const p = points[i - 1]
      const c = points[i]
      const n = points[i + 1]
      const n1 = p ? normal(p, c) : null
      const n2 = n ? normal(c, n) : null
      const h = WIDTH / 2
      if (!n1 || !n2) {
        const m = n1 || n2
        if (!m) return { x: 0, y: 0 } // a lone point: nothing to draw yet
        return { x: m.x * h, y: m.y * h }
      }
      let mx = n1.x + n2.x
      let my = n1.y + n2.y
      const ml = Math.hypot(mx, my)
      if (ml < 1e-6) return { x: n1.x * h, y: n1.y * h } // full reversal
      mx /= ml
      my /= ml
      const k = h / Math.max(1 / MITER_LIMIT, mx * n1.x + my * n1.y)
      return { x: mx * k, y: my * k }
    }

    function frame() {
      const now = performance.now()
      // forget anything fully faded
      while (points.length && (!points[0] || now - points[0].t > HOLD + FADE)) points.shift()

      g.clearRect(0, 0, innerWidth, innerHeight)
      g.fillStyle = '#fff' // with mix-blend-mode: difference → inverts what's below
      let ma = null
      for (let i = 0; i < points.length; i++) {
        const b = points[i]
        if (!b) {
          ma = null
          continue
        }
        const mb = miter(i)
        const a = points[i - 1]
        if (a && ma) {
          const age = now - b.t
          g.globalAlpha = age < HOLD ? 1 : Math.max(0, 1 - (age - HOLD) / FADE)
          g.beginPath()
          g.moveTo(a.x + ma.x, a.y + ma.y)
          g.lineTo(b.x + mb.x, b.y + mb.y)
          g.lineTo(b.x - mb.x, b.y - mb.y)
          g.lineTo(a.x - ma.x, a.y - ma.y)
          g.closePath()
          g.fill()
        }
        ma = mb
      }
      g.globalAlpha = 1

      raf = points.length ? requestAnimationFrame(frame) : null
    }

    function move(e) {
      const prev = points[points.length - 1]
      // skip repeats: a zero-length segment has no direction
      if (prev && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 1) return
      points.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      raf ??= requestAnimationFrame(frame)
    }
    const lift = () => points.length && points[points.length - 1] && points.push(null)

    resize()
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerleave', lift)
    addEventListener('pointerdown', lift)
    addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('pointerleave', lift)
      removeEventListener('pointerdown', lift)
      removeEventListener('resize', resize)
    }
  })
</script>

<canvas class="trail no-print" bind:this={canvas} aria-hidden="true"></canvas>

<style>
  .trail {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    z-index: 2000000; /* above everything, but never blocks clicks */
    pointer-events: none;
    mix-blend-mode: difference;
  }
</style>
