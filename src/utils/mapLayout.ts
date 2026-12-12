/**
 * Screen-space layout helpers: marker clustering and country label placement.
 * Both work on projected points only; the stored coordinates never change.
 */

export interface ScreenPoint {
  id: string
  x: number
  y: number
}

export interface ScreenCluster {
  /** Sorted place ids joined with `+`; usable as a React key and a URL-free id. */
  id: string
  x: number
  y: number
  ids: string[]
}

/** Distance in the same unit as the points (CSS pixels are the natural choice). */
export function clusterScreenPoints(
  points: ScreenPoint[],
  radius: number,
): ScreenCluster[] {
  const parent = points.map((_, index) => index)
  const find = (index: number): number => {
    let root = index
    while (parent[root] !== root) root = parent[root]
    let cursor = index
    while (parent[cursor] !== cursor) {
      const next = parent[cursor]
      parent[cursor] = root
      cursor = next
    }
    return root
  }
  const union = (a: number, b: number) => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA !== rootB) parent[rootB] = rootA
  }

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const dx = points[i].x - points[j].x
      const dy = points[i].y - points[j].y
      if (dx * dx + dy * dy <= radius * radius) union(i, j)
    }
  }

  const groups = new Map<number, number[]>()
  points.forEach((_, index) => {
    const root = find(index)
    const list = groups.get(root)
    if (list) list.push(index)
    else groups.set(root, [index])
  })

  const clusters: ScreenCluster[] = []
  for (const members of groups.values()) {
    const ids = members.map((index) => points[index].id).sort()
    const x = members.reduce((sum, index) => sum + points[index].x, 0) / members.length
    const y = members.reduce((sum, index) => sum + points[index].y, 0) / members.length
    clusters.push({ id: ids.join('+'), x, y, ids })
  }

  // Bigger groups first so a cluster is never hidden behind a single marker.
  return clusters.sort((a, b) => b.ids.length - a.ids.length)
}

export interface CountryLabel {
  id: string
  name: string
  latitude: number
  longitude: number
  /** Polygon area in square degrees, from the dataset; used as a size tier. */
  area: number
}

export interface PlacedLabel {
  id: string
  name: string
  /** Position on the logical surface, same units as the markers. */
  x: number
  y: number
}

/**
 * How far the map must be zoomed in (relative to the fitted view) before a
 * country name appears. Small countries wait, so the map never floods.
 */
export function labelMinZoom(area: number): number {
  if (area >= 35) return 1
  if (area >= 12) return 1.9
  return 3.6
}

interface LabelLayoutOptions {
  camera: { scale: number }
  /** Fitted scale; the zoom factor is `camera.scale / fitScale`. */
  fitScale: number
  /** Logical surface point for a coordinate. */
  project: (longitude: number, latitude: number) => { x: number; y: number }
  /** CSS pixels per logical unit, so thresholds stay the same in real pixels. */
  pxPerUnit: number
  /** Marker dots and their label boxes, in logical units. */
  obstacles: Array<{ x: number; y: number; w: number; h: number }>
  /** Surface size, used to cull labels outside the view. */
  width: number
  height: number
}

/**
 * Places country names where the dataset puts them, then drops any name that
 * would cover a marker, another name, or fall outside the view.
 */
export function layoutCountryLabels(
  labels: CountryLabel[],
  options: LabelLayoutOptions,
): PlacedLabel[] {
  const { camera, fitScale, project, pxPerUnit, obstacles, width, height } = options
  const zoom = fitScale > 0 ? camera.scale / fitScale : 1
  const pxToUnits = 1 / pxPerUnit
  const placed: Array<{ x: number; y: number; w: number; h: number }> = []
  const result: PlacedLabel[] = []

  const candidates = labels
    .filter((label) => zoom >= labelMinZoom(label.area))
    .sort((a, b) => b.area - a.area)

  for (const label of candidates) {
    const point = project(label.longitude, label.latitude)
    if (
      point.x < -40 ||
      point.x > width + 40 ||
      point.y < -20 ||
      point.y > height + 20
    ) {
      continue
    }
    const w = (label.name.length * 7 + 10) * pxToUnits
    const h = 18 * pxToUnits
    // A label clipped by the map edge reads as a broken word; drop it.
    if (point.x - w / 2 < 0 || point.x + w / 2 > width) continue
    if (point.y - h < 0 || point.y + h > height) continue
    const box = { x: point.x, y: point.y, w, h }

    const hitsMarker = obstacles.some(
      (obstacle) =>
        Math.abs(obstacle.x - point.x) < (obstacle.w + w) / 2 + 6 * pxToUnits &&
        Math.abs(obstacle.y - point.y) < (obstacle.h + h) / 2 + 4 * pxToUnits,
    )
    if (hitsMarker) continue

    const hitsLabel = placed.some(
      (other) =>
        Math.abs(other.x - point.x) < (other.w + w) / 2 + 4 * pxToUnits &&
        Math.abs(other.y - point.y) < (other.h + h) / 2 + 3 * pxToUnits,
    )
    if (hitsLabel) continue

    placed.push(box)
    result.push({ id: label.id, name: label.name, x: point.x, y: point.y })
  }

  return result
}

export interface MarkerLabel {
  id: string
  x: number
  y: number
  /** What the label says; its width comes from the character count. */
  text: string
  below: boolean
  selected: boolean
  /** Higher priority labels keep their place when two labels collide. */
  priority: number
}

/**
 * Place labels are wider than their dots, so two separate markers can still
 * have overlapping names. This keeps only labels that fit next to each other.
 */
export function visibleMarkerLabels(
  markers: MarkerLabel[],
  pxPerUnit: number,
): Set<string> {
  const pxToUnits = 1 / (pxPerUnit || 1)
  const placed: Array<{ x: number; y: number; w: number; h: number }> = []
  const visible = new Set<string>()

  const ordered = [...markers].sort((a, b) => {
    if (a.selected !== b.selected) return a.selected ? -1 : 1
    if (a.priority !== b.priority) return b.priority - a.priority
    return a.x - b.x
  })

  for (const marker of ordered) {
    const w = (marker.text.length * 7 + 14) * pxToUnits
    const h = 18 * pxToUnits
    const y = marker.y + (marker.below ? 27 : -27) * pxToUnits
    const box = { x: marker.x, y, w, h }
    const collides = placed.some(
      (other) =>
        Math.abs(other.x - marker.x) < (other.w + w) / 2 + 2 * pxToUnits &&
        Math.abs(other.y - y) < (other.h + h) / 2 + 2 * pxToUnits,
    )
    if (collides && !marker.selected) continue
    placed.push(box)
    visible.add(marker.id)
  }

  return visible
}
