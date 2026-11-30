// The eight tones of voice. `id` must match a column header in
// content/requests.csv and a [data-tone] block in src/styles/tones.css.

export const TONES = [
  { id: 'neutral', label: 'Neutral / familiar' },
  { id: 'authoritative', label: 'Authoritative / demanding' },
  { id: 'obscured', label: 'Obscured / ambiguous' },
  { id: 'playful', label: 'Playful / humorous' },
  { id: 'friendly_ai', label: 'Friendly AI / conversational' },
  { id: 'protective', label: 'Protective / reassuring' },
  { id: 'cooperative', label: 'Cooperative / humanistic' },
  { id: 'enticing', label: 'Enticing / emotionally persuasive' },
]

export const toneById = Object.fromEntries(TONES.map((t) => [t.id, t]))
