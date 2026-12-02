// Icons used inside the circle of a PillButton (exported from Figma).
// Each icon is a list of glyphs drawn left to right; `w`/`h` are the Figma
// sizes in px at a 25px label, `overlap` is how far a glyph tucks under the
// previous one (used for the double check on ACCEPT ALL).

import xTall from '../assets/icons/x-tall.svg'
import x from '../assets/icons/x.svg'
import check from '../assets/icons/check.svg'
import arrowDown from '../assets/icons/arrow-down.svg'
import arrowRight from '../assets/icons/arrow-right.svg'
import download from '../assets/icons/download.svg'
import restart from '../assets/icons/restart.svg'

const CHECK = { src: check, w: 14.8657, h: 18.8299 }

export const ICONS = {
  x: [{ src: x, w: 13.8746, h: 18.8299 }], // DECLINE
  'x-tall': [{ src: xTall, w: 13.8746, h: 25.2186 }], // WITHDRAW
  check: [CHECK], // ACCEPT
  'check-double': [CHECK, { ...CHECK, overlap: 14.8657 - 9.9104 }], // ACCEPT ALL
  'arrow-down': [{ src: arrowDown, w: 12, h: 19 }], // window title bar
  'arrow-right': [{ src: arrowRight, w: 19, h: 12 }], // START READING (intro)
  download: [{ src: download, w: 13, h: 20.68 }], // PRINT (receipt)
  restart: [{ src: restart, w: 16, h: 20 }], // RESTART (receipt)
}
