import type { Place, CoordinatePrecision, PlaceGeography } from '../types/place'

/** Shared geography helpers for the map, the list view and the tests. */

export interface MapBounds {
  west: number
  east: number
  south: number
  north: number
}

export const PRECISION_LABELS: Record<CoordinatePrecision, string> = {
  exact: 'موقعیت دقیق',
  approximate: 'موقعیت تقریبی',
  'city-center': 'مرکز شهر امروزی',
  region: 'محدوده تقریبی',
}

/** Approximate marks get the public label «موقعیت تقریبی». */
export function isApproximate(geography: PlaceGeography): boolean {
  return geography.precision === 'approximate' || geography.precision === 'region'
}

/**
 * Only a place whose coordinate record is verified becomes a map marker.
 * `needs_verification` coordinates stay in the list view and are never drawn.
 */
export function isMappedPlace(place: Place): boolean {
  return Boolean(
    place.geography &&
      place.geography.verificationStatus === 'verified' &&
      place.verificationStatus === 'verified',
  )
}

export function mappedPlaces(places: Place[]): Place[] {
  return places.filter(isMappedPlace)
}

export function placeCoordinate(place: Place): { latitude: number; longitude: number } | undefined {
  const geography = place.geography
  if (!geography) return undefined
  return { latitude: geography.latitude, longitude: geography.longitude }
}

/** Bounding box of a set of places, widened by a padding in degrees. */
export function boundsOf(places: Place[], padding = 1.5): MapBounds {
  const points = places.map(placeCoordinate).filter((point) => point !== undefined)
  if (points.length === 0) return { west: 32, east: 60, south: 20, north: 40 }
  const latitudes = points.map((point) => point.latitude)
  const longitudes = points.map((point) => point.longitude)
  return {
    west: Math.min(...longitudes) - padding,
    east: Math.max(...longitudes) + padding,
    south: Math.min(...latitudes) - padding,
    north: Math.max(...latitudes) + padding,
  }
}

/** Web Mercator on the unit square; y grows southwards. */
export function projectUnit(longitude: number, latitude: number): { x: number; y: number } {
  const clamped = Math.max(Math.min(latitude, 85), -85)
  const x = (longitude + 180) / 360
  const radians = (clamped * Math.PI) / 180
  const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + radians / 2)) / (2 * Math.PI)
  return { x, y }
}

/** Inverse of `projectUnit`: a unit-square point back to longitude/latitude. */
export function unprojectUnit(x: number, y: number): { longitude: number; latitude: number } {
  const longitude = x * 360 - 180
  const latitude = (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI
  return { longitude, latitude }
}

/** Persian coordinate string such as «۳۴٫۲۰ شمالی، ۴۳٫۹۰ شرقی». */
export function formatCoordinates(latitude: number, longitude: number): string {
  const number = (value: number) =>
    Math.abs(value)
      .toFixed(2)
      .replace('.', '٫')
      .replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
  const northSouth = latitude >= 0 ? 'شمالی' : 'جنوبی'
  const eastWest = longitude >= 0 ? 'شرقی' : 'غربی'
  return `${number(latitude)} ${northSouth}، ${number(longitude)} ${eastWest}`
}

/** The label shown under a place name on the map and in the list. */
export function placeNaming(place: Place): { historical?: string; modern?: string } {
  return { historical: place.historicalName, modern: place.modernName }
}
