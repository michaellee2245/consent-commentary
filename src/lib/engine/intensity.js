// Maps reading progress (0 → 1) to how aggressive the interface is.
// This is the main "tuning" file for the pacing of the piece.

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const lerp = (a, b, t) => a + (b - a) * t

// Pop-up timing (ms). The first arrives FIRST_DELAY after the text starts;
// the gap then shrinks from SLOWEST to FASTEST (1500 = one every 1.5 s).
export const FIRST_DELAY = 6500
const SLOWEST = 8000
const FASTEST = 1500
// Reading progress at which the fastest rate is reached (then held to the end).
const RAMP_END = 0.5
// Shape of the ramp: smoothstep — gentle at the start, quickest change through
// the middle, easing into the fastest rate. (Was ramp ** 1.5, which left the
// middle of the reading too sparse.)
const smoothstep = (r) => r * r * (3 - 2 * r)

// maxLevel = number of escalation levels in the data (one per Category)
export function intensityAt(progress, maxLevel = 1) {
  const t = clamp(progress)
  const ramp = clamp(t / RAMP_END)
  const e = smoothstep(ramp)

  return {
    progress: t,
    // ms until the next pop-up (steady, not randomised)
    spawnEvery: lerp(SLOWEST, FASTEST, e),
    // windows allowed on screen at once (new ones wait while at the limit)
    maxOpen: Math.round(lerp(3, 40, e)),
    // size of newly opened windows
    scale: lerp(1, 1.35, e),
    // which tier of requests is unlocked (1 = first Category in the sheet)
    level: 1 + Math.floor(t * (maxLevel - 0.001)),
  }
}
