// Spawns pop-ups on a jittered timer whose rate comes from intensity.

export function createScheduler({ getIntensity, getOpenCount, spawn }) {
  let timer = null
  let running = false

  function tick() {
    if (!running) return
    const i = getIntensity()
    if (getOpenCount() < i.maxOpen) {
      spawn(i)
      if (Math.random() < i.burstChance && getOpenCount() < i.maxOpen) spawn(i)
    }
    const jitter = 0.6 + Math.random() * 0.8
    timer = setTimeout(tick, i.spawnEvery * jitter)
  }

  return {
    start(initialDelay = 2500) {
      if (running) return
      running = true
      timer = setTimeout(tick, initialDelay)
    },
    stop() {
      running = false
      clearTimeout(timer)
    },
  }
}
