// Maps reading progress (0 → 1) to how aggressive the interface is.
// This is the main "tuning" file for the pacing of the piece.

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const lerp = (a, b, t) => a + (b - a) * t

// maxLevel = number of escalation levels in the data (one per Category)
export function intensityAt(progress, maxLevel = 1) {
  const t = clamp(progress)
  const e = t * t // ease-in: slow start, steep finish

  return {
    progress: t,
    // ms between new pop-ups (randomised ±40% by the scheduler)
    spawnEvery: lerp(8000, 500, e),
    // windows allowed on screen at once
    maxOpen: Math.round(lerp(1, 40, e)),
    // chance a spawn produces an extra window immediately
    burstChance: lerp(0, 0.5, e),
    // visual escalation, consumed as CSS variables
    scale: lerp(1, 1.35, e),
    blur: lerp(0, 10, e), // px of backdrop blur behind windows
    // which tier of requests is unlocked (1 = first Category in the sheet)
    level: 1 + Math.floor(t * (maxLevel - 0.001)),
  }
}
