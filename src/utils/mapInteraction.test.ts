import { describe, expect, it } from 'vitest'

import countriesData from '../data/geography/countries.json'
import { mappedPlacesData, places } from '../data/index'
import { placeCoordinate } from './geo'
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  cameraForCoordinates,
  clampCamera,
  fitCamera,
  lerpCamera,
  screenPosition,
  unprojectPoint,
  zoomAt,
} from './mapCamera'
import {
  clusterScreenPoints,
  labelMinZoom,
  layoutCountryLabels,
  visibleMarkerLabels,
  type CountryLabel,
} from './mapLayout'

const coordinates = mappedPlacesData.map((place) => placeCoordinate(place)!)
const fit = fitCamera(coordinates)
const minScale = fit.scale * 0.9
const maxScale = fit.scale * 16
const labels = countriesData.labels as CountryLabel[]

const clustersAt = (scaleFactor: number, radius = 42) => {
  const camera = { ...fit, scale: fit.scale * scaleFactor }
  return clusterScreenPoints(
    mappedPlacesData.map((place) => {
      const coordinate = placeCoordinate(place)!
      const point = screenPosition(
        coordinate.longitude,
        coordinate.latitude,
        camera,
      )
      return { id: place.id, x: point.x, y: point.y }
    }),
    radius,
  )
}

const clusterOf = (clusters: ReturnType<typeof clustersAt>, id: string) =>
  clusters.find((cluster) => cluster.ids.includes(id))

describe('screen-space marker clustering', () => {
  it('groups nearby places at the fitted view', () => {
    const clusters = clustersAt(1)
    // Baghdad, Samarra and Kufa sit within a few dozen pixels of each other.
    expect(clusterOf(clusters, 'baghdad')?.ids).toContain('samarra')
    expect(clusterOf(clusters, 'kufa')?.ids).toContain('baghdad')
    expect(clusterOf(clusters, 'ray')?.ids).toContain('qom')
    expect(clusters.length).toBeLessThan(mappedPlacesData.length)
    expect(clusters.length).toBeGreaterThan(1)
  })

  it('keeps every place exactly once, at every zoom level', () => {
    for (const factor of [0.9, 1, 1.5, 2, 4, 8, 16]) {
      const clusters = clustersAt(factor)
      const ids = clusters.flatMap((cluster) => cluster.ids)
      expect(ids).toHaveLength(mappedPlacesData.length)
      expect(new Set(ids).size).toBe(mappedPlacesData.length)
    }
  })

  it('separates the close Iraqi and Iranian pairs when zoomed in', () => {
    const clusters = clustersAt(4)
    for (const id of ['baghdad', 'samarra', 'kufa', 'ray', 'qom']) {
      expect(clusterOf(clusters, id)?.ids).toEqual([id])
    }
    expect(clusters.every((cluster) => cluster.ids.length === 1)).toBe(true)
  })

  it('counts the members of a cluster and puts it at their centre', () => {
    const clusters = clustersAt(1)
    const iraq = clusterOf(clusters, 'baghdad')!
    expect(iraq.ids.length).toBeGreaterThan(1)
    const points = iraq.ids.map((id) => {
      const coordinate = placeCoordinate(
        mappedPlacesData.find((place) => place.id === id)!,
      )!
      return { ...coordinate, screen: screenPosition(coordinate.longitude, coordinate.latitude, fit) }
    })
    const meanX = points.reduce((sum, point) => sum + point.screen.x, 0) / points.length
    const meanY = points.reduce((sum, point) => sum + point.screen.y, 0) / points.length
    expect(iraq.x).toBeCloseTo(meanX, 5)
    expect(iraq.y).toBeCloseTo(meanY, 5)
  })

  it('changes grouping with the viewport size, not with the data', () => {
    const wide = clustersAt(1, 42)
    const narrow = clustersAt(1, 42 / 0.39)
    expect(narrow.length).toBeLessThanOrEqual(wide.length)
    expect(narrow.flatMap((cluster) => cluster.ids).sort()).toEqual(
      wide.flatMap((cluster) => cluster.ids).sort(),
    )
  })

  it('never moves a stored coordinate', () => {
    const before = JSON.stringify(places.map((place) => place.geography ?? null))
    clustersAt(1)
    clustersAt(9)
    const after = JSON.stringify(places.map((place) => place.geography ?? null))
    expect(after).toBe(before)
    expect(placeCoordinate(places.find((p) => p.id === 'kufa')!)).toEqual({
      latitude: 32.03444,
      longitude: 44.4031125,
    })
  })
})

describe('map camera', () => {
  it('zooms in and out around the anchor point', () => {
    const anchor = { x: 640, y: 300 }
    const before = unprojectPoint(anchor.x, anchor.y, fit)
    const zoomed = zoomAt(fit, 1.5, anchor.x, anchor.y, minScale, maxScale)
    expect(zoomed.scale).toBeGreaterThan(fit.scale)
    const after = unprojectPoint(anchor.x, anchor.y, zoomed)
    expect(after.longitude).toBeCloseTo(before.longitude, 6)
    expect(after.latitude).toBeCloseTo(before.latitude, 6)

    const out = zoomAt(zoomed, 1 / 1.5, anchor.x, anchor.y, minScale, maxScale)
    expect(out.scale).toBeCloseTo(fit.scale, 6)
  })

  it('respects the minimum and maximum scale', () => {
    let camera = fit
    for (let index = 0; index < 40; index += 1) {
      camera = zoomAt(camera, 1.45, 500, 340, minScale, maxScale)
    }
    expect(camera.scale).toBeCloseTo(maxScale, 5)
    for (let index = 0; index < 60; index += 1) {
      camera = zoomAt(camera, 1 / 1.45, 500, 340, minScale, maxScale)
    }
    expect(camera.scale).toBeCloseTo(minScale, 5)
    expect(Number.isFinite(camera.lon)).toBe(true)
    expect(Number.isFinite(camera.lat)).toBe(true)
  })

  it('keeps every marker over its own coordinate after repeated zooming', () => {
    let camera = fit
    for (const factor of [2, 0.7, 1.3, 0.4, 3, 0.2]) {
      camera = zoomAt(camera, factor, 300, 420, minScale, maxScale)
    }
    for (const coordinate of coordinates) {
      const point = screenPosition(
        coordinate.longitude,
        coordinate.latitude,
        camera,
      )
      const back = unprojectPoint(point.x, point.y, camera)
      expect(back.longitude).toBeCloseTo(coordinate.longitude, 6)
      expect(back.latitude).toBeCloseTo(coordinate.latitude, 6)
    }
  })

  it('restores the fitted view and clamps the centre to the basemap', () => {
    const reset = fitCamera(coordinates)
    expect(reset).toEqual(fit)

    const far = clampCamera({ lon: 140, lat: -40, scale: 1 }, minScale, maxScale)
    expect(far.lon).toBeLessThan(80)
    expect(far.lat).toBeGreaterThan(0)
    expect(far.scale).toBe(minScale)
  })

  it('frames a cluster inside the view', () => {
    const pair = coordinates.slice(0, 2)
    const camera = cameraForCoordinates(pair, 0.72, minScale, maxScale)
    for (const coordinate of pair) {
      const point = screenPosition(
        coordinate.longitude,
        coordinate.latitude,
        camera,
      )
      expect(point.x).toBeGreaterThan(0)
      expect(point.x).toBeLessThan(MAP_WIDTH)
      expect(point.y).toBeGreaterThan(0)
      expect(point.y).toBeLessThan(MAP_HEIGHT)
    }
  })

  it('interpolates a camera without passing the limits', () => {
    const target = { ...fit, scale: fit.scale * 4 }
    expect(lerpCamera(fit, target, 0)).toEqual(fit)
    expect(lerpCamera(fit, target, 1).scale).toBeCloseTo(target.scale, 6)
    const middle = lerpCamera(fit, target, 0.5)
    expect(middle.scale).toBeGreaterThan(fit.scale)
    expect(middle.scale).toBeLessThan(target.scale)
  })
})

describe('country borders and labels', () => {
  it('ships public-domain border lines inside the basemap region', () => {
    const provenance = countriesData.provenance
    expect(provenance.license).toContain('Public domain')
    expect(provenance.sources.length).toBeGreaterThan(0)
    expect(countriesData.borders.length).toBeGreaterThan(50)
    for (const line of countriesData.borders) {
      for (const [longitude, latitude] of line) {
        expect(longitude).toBeGreaterThanOrEqual(provenance.bbox.west)
        expect(longitude).toBeLessThanOrEqual(provenance.bbox.east)
        expect(latitude).toBeGreaterThanOrEqual(provenance.bbox.south)
        expect(latitude).toBeLessThanOrEqual(provenance.bbox.north)
      }
    }
  })

  it('uses Persian names from the dataset', () => {
    const names = labels.map((label) => label.name)
    expect(names).toContain('ایران')
    expect(names).toContain('عربستان سعودی')
    for (const name of names) expect(name).toMatch(/[\u0600-\u06FF]/)
  })

  it('shows large countries first and small ones only when zoomed in', () => {
    expect(labelMinZoom(156)).toBe(1)
    expect(labelMinZoom(42)).toBe(1)
    expect(labelMinZoom(18)).toBeGreaterThan(1)
    expect(labelMinZoom(2)).toBeGreaterThan(3)
  })

  it('keeps labels off the markers and off each other', () => {
    const markers = coordinates.map((coordinate) =>
      screenPosition(coordinate.longitude, coordinate.latitude, fit),
    )
    const placed = layoutCountryLabels(labels, {
      camera: fit,
      fitScale: fit.scale,
      project: (longitude, latitude) => screenPosition(longitude, latitude, fit),
      pxPerUnit: 1,
      obstacles: markers.map((marker) => ({ ...marker, w: 34, h: 34 })),
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
    })
    expect(placed.length).toBeGreaterThan(3)
    expect(placed.length).toBeLessThan(labels.length)

    for (const label of placed) {
      for (const marker of markers) {
        const overlap =
          Math.abs(marker.x - label.x) < 22 && Math.abs(marker.y - label.y) < 24
        expect(overlap).toBe(false)
      }
    }
    for (let i = 0; i < placed.length; i += 1) {
      for (let j = i + 1; j < placed.length; j += 1) {
        const distance = Math.hypot(placed[i].x - placed[j].x, placed[i].y - placed[j].y)
        expect(distance).toBeGreaterThan(6)
      }
    }
  })

  it('hides small-country labels at the fitted view', () => {
    const placed = layoutCountryLabels(labels, {
      camera: fit,
      fitScale: fit.scale,
      project: (longitude, latitude) => screenPosition(longitude, latitude, fit),
      pxPerUnit: 1,
      obstacles: [],
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
    })
    expect(placed.map((label) => label.name)).not.toContain('قطر')
    expect(placed.map((label) => label.name)).not.toContain('کویت')
  })
})

describe('marker label collision', () => {
  const label = (overrides: Partial<Parameters<typeof visibleMarkerLabels>[0][number]>) => ({
    id: 'a',
    x: 100,
    y: 100,
    text: 'بغداد',
    below: true,
    selected: false,
    priority: 32,
    ...overrides,
  })

  it('hides a label that would sit on its neighbour', () => {
    const shown = visibleMarkerLabels(
      [
        label({ id: 'baghdad', x: 100, y: 100 }),
        label({ id: 'samarra', x: 118, y: 112, text: 'سامرا', priority: 18 }),
      ],
      1,
    )
    expect(shown.has('baghdad')).toBe(true)
    expect(shown.has('samarra')).toBe(false)
    expect(shown.size).toBe(1)
  })

  it('keeps the selected label even if it collides', () => {
    const shown = visibleMarkerLabels(
      [
        label({ id: 'baghdad', x: 100, y: 100 }),
        label({ id: 'samarra', x: 110, y: 108, text: 'سامرا', selected: true, priority: 0 }),
      ],
      1,
    )
    expect(shown.has('samarra')).toBe(true)
    expect(shown.has('baghdad')).toBe(false)
  })

  it('keeps both labels when there is room', () => {
    const shown = visibleMarkerLabels(
      [
        label({ id: 'baghdad', x: 100, y: 100 }),
        label({ id: 'medina', x: 320, y: 260, text: 'مدینه' }),
      ],
      1,
    )
    expect(shown.size).toBe(2)
  })
})
