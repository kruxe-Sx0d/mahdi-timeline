import { projectUnit, unprojectUnit } from './geo'

/**
 * One camera for everything the map draws. The basemap, the country borders,
 * the markers and the labels all go through the same projection and the same
 * camera, so zooming can never pull a marker away from its coastline.
 */

export interface Camera {
  lon: number
  lat: number
  scale: number
}

export interface Coordinate {
  latitude: number
  longitude: number
}

/** Logical drawing surface: the SVG viewBox and the marker percentages use it. */
export const MAP_WIDTH = 1000
export const MAP_HEIGHT = 680

/** The camera centre never leaves this box of the stored basemap. */
export const REGION_BOUNDS = { west: 12, east: 73, south: 10, north: 46 }

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

/** Longitude/latitude to a point on the logical surface. */
export function screenPosition(
  longitude: number,
  latitude: number,
  camera: Camera,
): { x: number; y: number } {
  const unit = projectUnit(longitude, latitude)
  const center = projectUnit(camera.lon, camera.lat)
  return {
    x: MAP_WIDTH / 2 + (unit.x - center.x) * camera.scale,
    y: MAP_HEIGHT / 2 + (unit.y - center.y) * camera.scale,
  }
}

/** Inverse of `screenPosition`: the coordinate under a surface point. */
export function unprojectPoint(
  x: number,
  y: number,
  camera: Camera,
): { longitude: number; latitude: number } {
  const center = projectUnit(camera.lon, camera.lat)
  return unprojectUnit(
    center.x + (x - MAP_WIDTH / 2) / camera.scale,
    center.y + (y - MAP_HEIGHT / 2) / camera.scale,
  )
}

/** Camera that shows every given coordinate inside the middle half. */
export function fitCamera(points: Coordinate[]): Camera {
  if (points.length === 0) return { lon: 45, lat: 30, scale: 7000 }
  const units = points.map((point) => projectUnit(point.longitude, point.latitude))
  const spanX = Math.max(
    Math.max(...units.map((unit) => unit.x)) - Math.min(...units.map((unit) => unit.x)),
    0.02,
  )
  const spanY = Math.max(
    Math.max(...units.map((unit) => unit.y)) - Math.min(...units.map((unit) => unit.y)),
    0.02,
  )
  const longitudes = points.map((point) => point.longitude)
  const latitudes = points.map((point) => point.latitude)
  return {
    lon: (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
    lat: (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
    scale: Math.min((MAP_WIDTH * 0.5) / spanX, (MAP_HEIGHT * 0.5) / spanY),
  }
}

/** Camera that frames a set of coordinates, e.g. after a cluster is chosen. */
export function cameraForCoordinates(
  points: Coordinate[],
  fill: number,
  minScale: number,
  maxScale: number,
): Camera {
  const base = fitCamera(points)
  const longitudes = points.map((point) => point.longitude)
  const latitudes = points.map((point) => point.latitude)
  return clampCamera(
    {
      lon: (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
      lat: (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
      // `fitCamera` fills the middle half, so scale the fill accordingly.
      scale: (base.scale * fill) / 0.5,
    },
    minScale,
    maxScale,
  )
}

/**
 * Zooms by `factor` while the coordinate under (anchorX, anchorY) stays under
 * that point. A clamped scale still keeps the anchor, so repeated clicks never
 * drift.
 */
export function zoomAt(
  camera: Camera,
  factor: number,
  anchorX: number,
  anchorY: number,
  minScale: number,
  maxScale: number,
): Camera {
  const scale = clamp(camera.scale * factor, minScale, maxScale)
  if (scale === camera.scale) return camera
  const center = projectUnit(camera.lon, camera.lat)
  const anchor = {
    x: center.x + (anchorX - MAP_WIDTH / 2) / camera.scale,
    y: center.y + (anchorY - MAP_HEIGHT / 2) / camera.scale,
  }
  const nextCenter = unprojectUnit(
    anchor.x - (anchorX - MAP_WIDTH / 2) / scale,
    anchor.y - (anchorY - MAP_HEIGHT / 2) / scale,
  )
  return clampCamera(
    { lon: nextCenter.longitude, lat: nextCenter.latitude, scale },
    minScale,
    maxScale,
  )
}

export function clampCamera(
  camera: Camera,
  minScale: number,
  maxScale: number,
): Camera {
  return {
    lon: clamp(camera.lon, REGION_BOUNDS.west, REGION_BOUNDS.east),
    lat: clamp(camera.lat, REGION_BOUNDS.south, REGION_BOUNDS.north),
    scale: clamp(camera.scale, minScale, maxScale),
  }
}

/** `t` between 0 and 1; the scale moves geometrically, the centre linearly. */
export function lerpCamera(from: Camera, to: Camera, t: number): Camera {
  return {
    lon: from.lon + (to.lon - from.lon) * t,
    lat: from.lat + (to.lat - from.lat) * t,
    scale: from.scale * Math.pow(to.scale / from.scale, t),
  }
}
