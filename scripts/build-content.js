// Converts content/requests.csv (exported from the "Consent Voice Library"
// sheet) into src/lib/data/requests.json, which the site imports.
// Runs automatically before `npm run dev` and `npm run build`.
//
// Expected columns (header text is matched loosely, case-insensitive):
//   Request ID, Permission, Category, Neutral / familiar, Authoritative,
//   Obscured, Playful, Friendly AI, Protective, Cooperative, Enticing
// Optional: Receipt label (e.g. "Access to camera") — the line on the receipt.
// Falls back to Permission when the column is missing or the cell is empty.
//
// Escalation level = order in which each Category FIRST appears in the
// sheet (first category = level 1). Reorder rows to reorder escalation.

import { readFileSync, writeFileSync } from 'node:fs'
import Papa from 'papaparse'
import { TONES } from '../src/lib/data/tones.js'

const SRC = 'content/requests.csv'
const OUT = 'src/lib/data/requests.json'

// "Neutral / familiar" → "neutral", "Friendly AI" → "friendly_ai", "Request ID" → "request_id"
const normalize = (h) => h.trim().toLowerCase().split('/')[0].trim().replace(/\s+/g, '_')

const { data, errors } = Papa.parse(readFileSync(SRC, 'utf8'), {
  header: true,
  skipEmptyLines: true,
  transformHeader: normalize,
})

if (errors.length) {
  console.error('CSV parse errors:', errors)
  process.exit(1)
}

const categories = []
const warnings = []
const ids = new Set()

const requests = data.map((row, i) => {
  const line = i + 2
  const rawId = row.request_id?.trim() || `row-${line}`
  const id = rawId.replace(/[^a-z0-9]+/gi, '-') // "23/24" → "23-24"
  if (ids.has(id)) warnings.push(`line ${line}: duplicate id "${rawId}"`)
  ids.add(id)

  const category = row.category?.trim() || 'Uncategorized'
  if (!categories.includes(category)) categories.push(category)

  const permission = row.permission?.trim()
  if (!permission) warnings.push(`line ${line} (${rawId}): missing Permission`)

  const copy = {}
  for (const tone of TONES) {
    const text = row[tone.id]?.trim()
    if (text) copy[tone.id] = text
    else warnings.push(`line ${line} (${rawId}): missing "${tone.label}" copy`)
  }

  return {
    id,
    category,
    level: categories.indexOf(category) + 1,
    title: permission || rawId,
    receiptLabel: row.receipt_label?.trim() || permission || rawId,
    copy,
  }
})

writeFileSync(OUT, JSON.stringify(requests, null, 2) + '\n')

console.log(`content: ${requests.length} requests → ${OUT}`)
categories.forEach((c, i) =>
  console.log(`  level ${i + 1}: ${c} (${requests.filter((r) => r.category === c).length})`),
)
if (warnings.length) console.warn(`content: ${warnings.length} warning(s)\n  ` + warnings.join('\n  '))
