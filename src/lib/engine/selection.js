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

/**
 * Prefer unseen requests at the current level, fall back to any unseen
 * request at or below it, and finally allow repeats.
 */
export function pickRequest(requests, level, seenIds) {
  const unlocked = requests.filter((r) => r.level <= level)
  const unseen = unlocked.filter((r) => !seenIds.has(r.id))
  const current = unseen.filter((r) => r.level === level)
  return pick(current.length ? current : unseen.length ? unseen : unlocked)
}

/** One of the tone's colors for the window body, plus black/white text for contrast. */
export function pickColors(toneId) {
  const bg = pick(toneById[toneId].colors)
  return { bg, fg: readableText(bg) }
}
