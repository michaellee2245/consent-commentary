// Names the nearest city to a position using the bundled GeoNames list
// (data/cities.json), entirely in the browser — the location is never sent anywhere.
// The list (~465 KB) is only downloaded once someone accepts a location request.

let data = null

export async function nearestCity(lat, lon) {
  data ??= (await import('./data/cities.json')).default
  const cosLat = Math.cos((lat * Math.PI) / 180)
  let best = null
  let bestD = Infinity
  for (const c of data.cities) {
    const dLat = c[3] - lat
    let dLon = Math.abs(c[4] - lon)
    if (dLon > 180) dLon = 360 - dLon
    const d = dLat * dLat + dLon * cosLat * (dLon * cosLat)
    if (d < bestD) {
      bestD = d
      best = c
    }
  }
  if (!best) return null
  const [name, cc, region] = best
  // a few countries read better by their short name (as in the design: "USA")
  const SHORT = { US: 'USA', GB: 'UK', AE: 'UAE' }
  let country = SHORT[cc] ?? cc
  if (!SHORT[cc]) try {
    country = new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) ?? cc
  } catch {}
  return { city: name, region: data.regions[region] ?? '', country }
}
