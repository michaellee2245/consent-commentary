// The eight tones of voice — Figma "Legend" frame.
// `id` must match a column in content/requests.csv and a [data-tone] block in
// src/styles/tones.css (which holds each tone's typography).
// `colors`: each window's body is one of these, chosen at random.

export const TONES = [
  { id: 'neutral', label: 'Familiar / ordinary', colors: ['#ffffff', '#fffbe3', '#dfedf4'] },
  { id: 'authoritative', label: 'Authoritative', colors: ['#d6eb37', '#f2772e', '#ec2324'] },
  { id: 'obscured', label: 'Obscured / ambiguous', colors: ['#000000', '#888888', '#d8d8d8'] },
  { id: 'playful', label: 'Playful / humorous', colors: ['#86de29', '#04c9f0', '#9947de'] },
  { id: 'friendly_ai', label: 'Friendly / warm / approachable', colors: ['#f5e63f', '#7ae0bd', '#f0ecff'] },
  { id: 'cooperative', label: 'Cooperative / collective', colors: ['#b3c7f6', '#d6b063', '#f4b695'] },
  { id: 'enticing', label: 'Enticing / seducing', colors: ['#f3c0f8', '#ff67d7', '#eb6f8e'] },
  { id: 'protective', label: 'Secure / protective', colors: ['#227df2', '#25926c', '#c8e3ba'] },
]

export const toneById = Object.fromEntries(TONES.map((t) => [t.id, t]))
