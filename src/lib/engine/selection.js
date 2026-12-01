// Decides WHICH request appears and in WHICH tone.
// Swap these functions out to experiment with other strategies.

import { TONES, toneById } from '../data/tones.js'
import { readableText } from '../color.js'

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

/** Random tone per pop-up (only tones that have copy for this request). */
export function pickTone(request) {
  const available = TONES.filter((t) => request.copy[t.id])
  return pick(available.length ? available : TONES).id
}

// How much more likely a request from the newest unlocked level is than an
// older one. 1 = all unlocked requests equally likely.
const CURRENT_LEVEL_WEIGHT = 2

/**
 * Random request from every unlocked level, so requests repeat freely
 * (they no longer wait for the whole set to be shown first). The newest level
 * is weighted up so the escalation is still felt. A request that is already
 * open on screen is skipped when anything else is available.
 */
export function pickRequest(requests, level, openIds) {
  const unlocked = requests.filter((r) => r.level <= level)
  const notOpen = unlocked.filter((r) => !openIds.has(r.id))
  const pool = notOpen.length ? notOpen : unlocked

  const weight = (r) => (r.level === level ? CURRENT_LEVEL_WEIGHT : 1)
  let roll = Math.random() * pool.reduce((sum, r) => sum + weight(r), 0)
  for (const r of pool) {
    roll -= weight(r)
    if (roll < 0) return r
  }
  return pool[pool.length - 1]
}

/** One of the tone's colors for the window body, plus black/white text for contrast. */
export function pickColors(toneId) {
  const bg = pick(toneById[toneId].colors)
  return { bg, fg: readableText(bg) }
}
