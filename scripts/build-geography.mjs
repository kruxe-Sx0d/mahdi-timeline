/**
 * Builds the local basemap extras from Natural Earth (public domain):
 * modern country boundary lines and country label points, clipped to the
 * region the map shows. The output is committed; the map never fetches tiles.
 *
 * Sources:
 *   ne_110m_admin_0_countries.geojson          (label points, Persian names)
 *   ne_110m_admin_0_boundary_lines_land.geojson (shared land borders)
 *
 * Usage: node scripts/build-geography.mjs
 */
import { writeFileSync } from 'node:fs'

const BBOX = { west: 10, east: 75, south: 8, north: 48 }
const TOLERANCE = 0.05 // degrees, Douglas-Peucker
const OUT = new URL('../src/data/geography/countries.json', import.meta.url)

const COUNTRIES_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson'
const BORDERS_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_boundary_lines_land.geojson'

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

function projectionDistance(point, start, end) {
  const [x, y] = point
  const [x1, y1] = start
  const [x2, y2] = end
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSquared = dx * dx + dy * dy
  let t = lengthSquared === 0 ? 0 : ((x - x1) * dx + (y - y1) * dy) / lengthSquared
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

function simplify(points, tolerance) {
  if (points.length < 3) return points
  let worst = 0
  let index = 0
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = projectionDistance(points[i], points[0], points[points.length - 1])
    if (distance > worst) {
      worst = distance
      index = i
    }
  }
  if (worst <= tolerance) return [points[0], points[points.length - 1]]
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ]
}

const round = ([longitude, latitude]) => [
  Math.round(longitude * 100) / 100,
  Math.round(latitude * 100) / 100,
]

function clean(points) {
  const simplified = simplify(points, TOLERANCE).map(round)
  const deduped = simplified.filter(
    (point, index) =>
      index === 0 ||
      point[0] !== simplified[index - 1][0] ||
      point[1] !== simplified[index - 1][1],
  )
  return deduped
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
  return { data: JSON.parse(text), size }
}

const bordersSource = await fetchJson(BORDERS_URL)
const borders = []
for (const feature of bordersSource.data.features) {
  const { geometry } = feature
  if (!geometry) continue
  const lines =
    geometry.type === 'LineString'
      ? [geometry.coordinates]
      : geometry.type === 'MultiLineString'
        ? geometry.coordinates
        : []
  for (const line of lines) {
    for (const piece of clipLine(line)) {
      if (!piece.every(inside)) continue
      const cleaned = clean(piece)
      if (cleaned.length > 1) borders.push(cleaned)
    }
  }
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

const output = {
  provenance: {
    dataset: 'Natural Earth 1:110m admin 0 boundary lines and label points',
    sources: [BORDERS_URL, COUNTRIES_URL],
    license: 'Public domain (Natural Earth, naturalearthdata.com)',
    note: 'Modern country borders and modern country names, for orientation only. They do not describe any historical political boundary.',
    bbox: BBOX,
    simplification: `Liang-Barsky clip to the region box, Douglas-Peucker ${TOLERANCE} degrees, coordinates rounded to 2 decimals`,
    generated: new Date().toISOString().slice(0, 10),
    labelNames: 'NAME_FA and LABEL_X/LABEL_Y fields of the same dataset',
  },
  borders,
  labels,
}

writeFileSync(OUT, `${JSON.stringify(output)}\n`)
console.log(
  `borders: ${borders.length} lines, ${borders.reduce((sum, line) => sum + line.length, 0)} points; labels: ${labels.length}`,
)
console.log('source sizes', bordersSource.size, countriesSource.size)
console.log('output bytes', Buffer.byteLength(JSON.stringify(output)))
console.log(
  labels
    .sort((a, b) => b.area - a.area)
    .map((label) => `${label.name} ${label.area}`)
    .join(' | '),
)
