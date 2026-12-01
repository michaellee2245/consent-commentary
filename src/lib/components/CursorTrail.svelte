<script>
  import { onMount } from 'svelte'

  /**
   * A dashed line following the cursor (or a dragging finger) from the moment
   * "Cursor movements" is accepted. Each part of the line stays for HOLD ms, then
   * fades out over FADE ms, so it never builds up over the content.
   * Points live only in memory for those few seconds.
   */
  const HOLD = 2000
  const FADE = 2000
  const WIDTH = 3
  const DASH = [10, 8]

  let canvas

  onMount(() => {
    const g = canvas.getContext('2d')
    // { x, y, t, len } — len = distance travelled so far (keeps the dashes continuous);
    // `null` marks a break (pointer left the page / new touch)
    let points = []
    let raf = null
    let total = 0

    function resize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function frame() {
      const now = performance.now()
      // forget anything fully faded
      while (points.length && (!points[0] || now - points[0].t > HOLD + FADE)) points.shift()

      g.clearRect(0, 0, innerWidth, innerHeight)
      g.lineWidth = WIDTH
      g.lineCap = 'butt'
      g.setLineDash(DASH)
      g.strokeStyle = '#fff' // with mix-blend-mode: difference → visible on any color
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]
        const b = points[i]
        if (!a || !b) continue
        const age = now - b.t
        g.globalAlpha = age < HOLD ? 1 : Math.max(0, 1 - (age - HOLD) / FADE)
        g.lineDashOffset = -a.len
        g.beginPath()
        g.moveTo(a.x, a.y)
        g.lineTo(b.x, b.y)
        g.stroke()
      }
      g.globalAlpha = 1

      raf = points.length ? requestAnimationFrame(frame) : null
    }

    function move(e) {
      const prev = points[points.length - 1]
      if (prev) total += Math.hypot(e.clientX - prev.x, e.clientY - prev.y)
      points.push({ x: e.clientX, y: e.clientY, t: performance.now(), len: total })
      raf ??= requestAnimationFrame(frame)
    }
    const lift = () => points.length && points.push(null)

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
