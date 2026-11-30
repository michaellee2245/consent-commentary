// WCAG 2 relative luminance + contrast, used to choose black or white text.

function luminance(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

/** Black or white — whichever has the higher contrast ratio against `bg`. */
export function readableText(bg) {
  const l = luminance(bg)
  return contrast(l, 0) >= contrast(l, 1) ? '#000000' : '#ffffff'
}
