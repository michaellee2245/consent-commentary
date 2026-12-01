// Builds src/lib/data/cities.json — an offline list of world cities used to name
// the participant's nearest city WITHOUT sending their location to any service.
//
// Source: GeoNames (CC BY 4.0, https://www.geonames.org) — cities with 15,000+ people.
// Only needed when refreshing the data; the output is committed.
//
//   1. download https://download.geonames.org/export/dump/cities15000.zip (unzip it)
//      and https://download.geonames.org/export/dump/admin1CodesASCII.txt
//   2. node scripts/build-cities.js <folder containing both files>

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) {
  console.error('usage: node scripts/build-cities.js <geonames folder>')
  process.exit(1)
}

// "US.RI" → "Rhode Island"
const admin1 = new Map()
for (const line of readFileSync(join(dir, 'admin1CodesASCII.txt'), 'utf8').split('\n')) {
  const [code, name] = line.split('\t')
  if (code && name) admin1.set(code, name)
}

const regions = [] // de-duplicated region names; cities refer to them by index
const regionIndex = new Map()
const regionOf = (name) => {
  if (!name) return -1
  if (!regionIndex.has(name)) {
    regionIndex.set(name, regions.length)
    regions.push(name)
  }
  return regionIndex.get(name)
}

const cities = []
for (const line of readFileSync(join(dir, 'cities15000.txt'), 'utf8').split('\n')) {
  const c = line.split('\t')
  if (c.length < 15) continue
  const [name, lat, lon, country, a1] = [c[1], +c[4], +c[5], c[8], c[10]]
  // [name, ISO country code, region index, lat, lon] — 3 decimals ≈ 100 m
  cities.push([name, country, regionOf(admin1.get(`${country}.${a1}`)), +lat.toFixed(3), +lon.toFixed(3)])
}

writeFileSync('src/lib/data/cities.json', JSON.stringify({ source: 'GeoNames, CC BY 4.0', regions, cities }))
console.log(`cities: ${cities.length} cities, ${regions.length} regions → src/lib/data/cities.json`)
