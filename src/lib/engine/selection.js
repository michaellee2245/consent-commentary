// Decides WHICH request appears and in WHICH tone.
// Swap these functions out to experiment with other strategies.

import { TONES, toneById } from '../data/tones.js'
import { readableText } from '../color.js'

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// A "version" = one request in one voice (60 requests × 8 voices = 480).
export const versionKey = (requestId, toneId) => `${requestId}:${toneId}`
const tonesOf = (request) => TONES.filter((t) => request.copy[t.id])
const hasUnshown = (request, shown) => tonesOf(request).some((t) => !shown.has(versionKey(request.id, t.id)))

/** Every version in the library — the experience loops until all have been shown. */
export const countVersions = (requests) => requests.reduce((n, r) => n + tonesOf(r).length, 0)

/** Random voice for this request, preferring voices it hasn't appeared in yet. */
export function pickTone(request, shown = new Set()) {
  const available = tonesOf(request)
  const unshown = available.filter((t) => !shown.has(versionKey(request.id, t.id)))
  return pick(unshown.length ? unshown : available.length ? available : TONES).id
}

// How much more likely a request from the newest unlocked level is than an
// older one. 1 = all unlocked requests equally likely.
const CURRENT_LEVEL_WEIGHT = 2

/**
 * Random request from every unlocked level, so requests repeat freely — each
 * time ideally in a voice it hasn't been shown in yet (requests with no voices
 * left are skipped while others still have some). The newest level is weighted
 * up so the escalation is still felt. A request already open on screen is
 * skipped when anything else is available.
 */
export function pickRequest(requests, level, openIds, shown = new Set()) {
  const unlocked = requests.filter((r) => r.level <= level)
  const notOpen = unlocked.filter((r) => !openIds.has(r.id))
  const candidates = notOpen.length ? notOpen : unlocked
  const fresh = candidates.filter((r) => hasUnshown(r, shown))
  const pool = fresh.length ? fresh : candidates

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
