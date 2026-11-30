// Converts content/requests.csv (exported from the spreadsheet) into
// src/lib/data/requests.json, which the site imports.
// Runs automatically before `npm run dev` and `npm run build`.

import { readFileSync, writeFileSync } from 'node:fs'
import Papa from 'papaparse'
import { TONES } from '../src/lib/data/tones.js'

const SRC = 'content/requests.csv'
const OUT = 'src/lib/data/requests.json'

const { data, errors } = Papa.parse(readFileSync(SRC, 'utf8'), {
  header: true,
  skipEmptyLines: true,
  transformHeader: (h) => h.trim().toLowerCase(),
})

if (errors.length) {
  console.error('CSV parse errors:', errors)
  process.exit(1)
}

const warnings = []
const requests = data.map((row, i) => {
  const id = row.id?.trim() || `row-${i + 2}`
  const copy = {}
  for (const tone of TONES) {
    const text = row[tone.id]?.trim()
    if (text) copy[tone.id] = text
    else warnings.push(`${id}: missing "${tone.id}" copy`)
  }
  return {
    id,
    level: Number(row.level) || 1,
    title: row.title?.trim() || '',
    receiptLabel: row.receipt_label?.trim() || id,
    copy,
  }
})

writeFileSync(OUT, JSON.stringify(requests, null, 2) + '\n')
console.log(`content: ${requests.length} requests → ${OUT}`)
if (warnings.length) console.warn(`content: ${warnings.length} warning(s)\n  ` + warnings.join('\n  '))
