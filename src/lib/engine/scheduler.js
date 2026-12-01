// Spawns pop-ups on a steady timer whose interval comes from intensity.

import { FIRST_DELAY } from './intensity.js'

export function createScheduler({ getIntensity, getOpenCount, spawn }) {
  let timer = null
  let running = false

  function tick() {
    if (!running) return
    const i = getIntensity()
    if (getOpenCount() < i.maxOpen) spawn(i)
    timer = setTimeout(tick, i.spawnEvery)
  }

  return {
    start(initialDelay = FIRST_DELAY) {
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
