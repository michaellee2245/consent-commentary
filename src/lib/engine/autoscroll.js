// Svelte action: scrolls an overflow container on its own, while still
// letting the participant nudge it with wheel / touch / keys.
//
//   <div use:autoscroll={{ speed: 30, onprogress, onend }}>

export function autoscroll(node, options) {
  let opts = options
  let pos = node.scrollTop // float accumulator (scrollTop rounds)
  let last = null
  let raf
  let ended = false

  const max = () => node.scrollHeight - node.clientHeight

  function report() {
    const m = max()
    const p = m > 0 ? node.scrollTop / m : 0
    opts.onprogress?.(p)
    if (!ended && m > 0 && node.scrollTop >= m - 1) {
      ended = true
      opts.onend?.()
    }
  }

  function frame(t) {
    if (last !== null && !opts.paused) {
      const dt = Math.min(0.1, (t - last) / 1000)
      // If the user scrolled manually, continue from where they left it.
      if (Math.abs(node.scrollTop - pos) > 2) pos = node.scrollTop
      pos = Math.min(max(), pos + opts.speed * dt)
      node.scrollTop = pos
    }
    last = t
    raf = requestAnimationFrame(frame)
  }

  node.addEventListener('scroll', report, { passive: true })
  raf = requestAnimationFrame(frame)

  return {
    update(next) {
      opts = next
    },
    destroy() {
      cancelAnimationFrame(raf)
      node.removeEventListener('scroll', report)
    },
  }
}
