/**
 * Builds the local basemap extras from Natural Earth (public domain):
 * international land-boundary lines and country label points, clipped to the
 * region the map shows. The output is committed; the map never fetches tiles.
 *
 * Sources:
 *   ne_10m_admin_0_boundary_lines_land.geojson (international land borders, 1:10m)
 *   ne_110m_admin_0_countries.geojson          (label points, Persian names)
 *
 * The border file is pinned to the Natural Earth 5.1.2 release tag. Only
 * international land-boundary lines are used: no admin-1 provinces, no
 * maritime boundaries and no country polygon outlines.
 *
 * Usage: node scripts/build-geography.mjs
 */
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const BBOX = { west: 10, east: 75, south: 8, north: 48 }
/** Coordinates keep three decimals (~110 m) and are not simplified away. */
const DECIMALS = 3
const OUT = new URL('../src/data/geography/countries.json', import.meta.url)

const NE_TAG = 'v5.1.2'
const NE_VERSION = '5.1.2'
const COUNTRIES_URL =
  `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${NE_TAG}/geojson/ne_110m_admin_0_countries.geojson`
const BORDERS_URL =
  `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${NE_TAG}/geojson/ne_10m_admin_0_boundary_lines_land.geojson`

const inside = ([longitude, latitude]) =>
  longitude >= BBOX.west &&
  longitude <= BBOX.east &&
  latitude >= BBOX.south &&
  latitude <= BBOX.north

/** Liang-Barsky clip of one segment against the region box. */
function clipSegment(a, b) {
  let [x0, y0] = a
  let [x1, y1] = b
  const dx = x1 - x0
  const dy = y1 - y0
  let t0 = 0
  let t1 = 1
  const checks = [
    [-dx, x0 - BBOX.west],
    [dx, BBOX.east - x0],
    [-dy, y0 - BBOX.south],
    [dy, BBOX.north - y0],
  ]
  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return null
      continue
    }
    const r = q / p
    if (p < 0) {
      if (r > t1) return null
      if (r > t0) t0 = r
    } else {
      if (r < t0) return null
      if (r < t1) t1 = r
    }
  }
  return [
    [x0 + t0 * dx, y0 + t0 * dy],
    [x0 + t1 * dx, y0 + t1 * dy],
  ]
}

/** Clips a ring or line to the box and returns the visible pieces. */
function clipLine(points) {
  const pieces = []
  let current = []
  for (let index = 0; index < points.length - 1; index += 1) {
    const clipped = clipSegment(points[index], points[index + 1])
    if (!clipped) {
      if (current.length > 1) pieces.push(current)
      current = []
      continue
    }
    const [start, end] = clipped
    if (current.length === 0) current.push(start)
    current.push(end)
  }
  if (current.length > 1) pieces.push(current)
  return pieces
}

const factor = 10 ** DECIMALS
const round = ([longitude, latitude]) => [
  Math.round(longitude * factor) / factor,
  Math.round(latitude * factor) / factor,
]

/** Rounding only. No small border is dropped to save bytes. */
function clean(points) {
  const rounded = points.map(round)
  return rounded.filter(
    (point, index) =>
      index === 0 ||
      point[0] !== rounded[index - 1][0] ||
      point[1] !== rounded[index - 1][1],
  )
}

function ringArea(ring) {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i += 1) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  }
  return Math.abs(sum / 2)
}

function polygonsOf(feature) {
  const { geometry } = feature
  if (!geometry) return []
  if (geometry.type === 'Polygon') return [geometry.coordinates]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates
  return []
}

function touchesBox(feature) {
  const pad = 1
  return polygonsOf(feature).some((polygon) =>
    polygon[0].some(
      ([longitude, latitude]) =>
        longitude >= BBOX.west - pad &&
        longitude <= BBOX.east + pad &&
        latitude >= BBOX.south - pad &&
        latitude <= BBOX.north + pad,
    ),
  )
}

const fetchJson = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  const text = await response.text()
  const size = Buffer.byteLength(text)
  const sha256 = createHash('sha256').update(text).digest('hex')
  return { data: JSON.parse(text), size, sha256 }
}

const bordersSource = await fetchJson(BORDERS_URL)
const borders = []
const sourceFeatures = bordersSource.data.features.length
let emptyFeatures = 0
const excluded = { noGeometry: 0, outsideExtent: 0, degenerate: 0 }
for (const feature of bordersSource.data.features) {
  const { geometry } = feature
  if (!geometry) {
    excluded.noGeometry += 1
    continue
  }
  emptyFeatures += 1
  const lines =
    geometry.type === 'LineString'
      ? [geometry.coordinates]
      : geometry.type === 'MultiLineString'
        ? geometry.coordinates
        : []
  let touched = false
  for (const line of lines) {
    for (const piece of clipLine(line)) {
      if (!piece.every(inside)) continue
      touched = true
      const cleaned = clean(piece)
      if (cleaned.length > 1) borders.push(cleaned)
      else excluded.degenerate += 1
    }
  }
  if (!touched) excluded.outsideExtent += 1
}

const countriesSource = await fetchJson(COUNTRIES_URL)
const labels = []
for (const feature of countriesSource.data.features) {
  const properties = feature.properties
  if (!touchesBox(feature)) continue
  const longitude = properties.LABEL_X
  const latitude = properties.LABEL_Y
  if (typeof longitude !== 'number' || typeof latitude !== 'number') continue
  const pad = 8
  if (
    longitude < BBOX.west - pad ||
    longitude > BBOX.east + pad ||
    latitude < BBOX.south - pad ||
    latitude > BBOX.north + pad
  ) {
    continue
  }
  const area = polygonsOf(feature).reduce(
    (sum, polygon) => sum + ringArea(polygon[0]),
    0,
  )
  labels.push({
    id: properties.ADM0_A3 ?? properties.NAME,
    name: properties.NAME_FA ?? properties.NAME,
    latitude: Math.round(latitude * 100) / 100,
    longitude: Math.round(longitude * 100) / 100,
    area: Math.round(area),
  })
}

const intersecting = sourceFeatures - excluded.noGeometry - excluded.outsideExtent
const output = {
  provenance: {
    dataset:
      'Natural Earth ne_10m_admin_0_boundary_lines_land (international land boundaries) and ne_110m_admin_0_countries label points',
    version: NE_VERSION,
    tag: NE_TAG,
    sources: [BORDERS_URL, COUNTRIES_URL],
    sourceSha256: {
      borders: bordersSource.sha256,
      countries: countriesSource.sha256,
    },
    license: 'Public domain (Natural Earth, naturalearthdata.com)',
    note: 'Modern international land borders and modern country names, for orientation only. They do not describe any historical political boundary, and Natural Earth is not a legal statement about disputed or undefined borders.',
    bbox: BBOX,
    boundaryTypes: 'International land-boundary lines only; no admin-1 provinces, no maritime boundaries, no country polygon outlines.',
    simplification: `Liang-Barsky clip to the region box, no Douglas-Peucker simplification, coordinates rounded to ${DECIMALS} decimals`,
    counts: {
      sourceFeatures,
      featuresWithGeometry: emptyFeatures,
      featuresIntersectingExtent: intersecting,
      includedLines: borders.length,
      excluded,
    },
    generated: new Date().toISOString().slice(0, 10),
    labelNames: 'NAME_FA and LABEL_X/LABEL_Y fields of the 1:110m countries dataset (unchanged)',
  },
  borders,
  labels,
}

writeFileSync(OUT, `${JSON.stringify(output)}\n`)
console.log(
  `borders: ${borders.length} lines, ${borders.reduce((sum, line) => sum + line.length, 0)} points; labels: ${labels.length}`,
)
console.log(
  `source features: ${sourceFeatures}, intersecting: ${intersecting}, excluded: ${JSON.stringify(excluded)}`,
)
console.log('source sizes', bordersSource.size, countriesSource.size)
console.log('border sha256', bordersSource.sha256)
console.log('output bytes', Buffer.byteLength(JSON.stringify(output)))
console.log(
  labels
    .sort((a, b) => b.area - a.area)
    .map((label) => `${label.name} ${label.area}`)
    .join(' | '),
)
