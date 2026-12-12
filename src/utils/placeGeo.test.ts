import { describe, expect, it } from 'vitest'

import { datasets, events, mappedPlacesData, places, unmappedPlacesData } from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import type { Course } from '../types/course'
import type { HistoricalEvent } from '../types/event'
import type { Place } from '../types/place'
import { validateDatasets } from './dataValidation'
import {
  boundsOf,
  formatCoordinates,
  isApproximate,
  isMappedPlace,
  mappedPlaces,
  projectUnit,
} from './geo'

function placeWith(id: string): Place {
  const place = places.find((entry) => entry.id === id)
  if (!place) throw new Error(`missing place ${id}`)
  return place
}

function withPlace(updated: Place): Place[] {
  return datasets.places.map((entry) => (entry.id === updated.id ? updated : entry))
}

function withEvent(updated: HistoricalEvent): HistoricalEvent[] {
  return datasets.events.map((entry) => (entry.id === updated.id ? updated : entry))
}

const baseGeography = placeWith('qom').geography!

const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

describe('place coordinates', () => {
  it('passes validation with the shipped data', () => {
    expect(validateDatasets(datasets, [], courses).errors).toEqual([])
  })

  it('keeps coordinates on place records only', () => {
    for (const event of events) {
      expect(Object.keys(event)).not.toContain('geography')
      expect(Object.keys(event)).not.toContain('coordinates')
    }
    for (const place of places) {
      if (!place.geography) continue
      expect(typeof place.geography.latitude).toBe('number')
      expect(typeof place.geography.longitude).toBe('number')
    }
  })

  it('states a precision and a verification status for every coordinate', () => {
    for (const place of places) {
      if (!place.geography) continue
      expect(['exact', 'approximate', 'city-center', 'region']).toContain(place.geography.precision)
      expect(['verified', 'needs_verification']).toContain(place.geography.verificationStatus)
      expect(place.geography.sourceRefs.length).toBeGreaterThan(0)
      expect(place.geography.coordinateSource.url.startsWith('https://')).toBe(true)
    }
  })

  it('rejects a latitude outside the valid range', () => {
    const broken = { ...placeWith('qom'), geography: { ...baseGeography, latitude: 120 } }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('outside -90..90')
  })

  it('rejects a longitude outside the valid range', () => {
    const broken = { ...placeWith('qom'), geography: { ...baseGeography, longitude: -190 } }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('outside -180..180')
  })

  it('rejects non-numeric coordinates', () => {
    const broken = {
      ...placeWith('qom'),
      geography: { ...baseGeography, latitude: '34.6' as unknown as number },
    }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('latitude: must be a finite number')
  })

  it('rejects an unknown precision value', () => {
    const broken = {
      ...placeWith('qom'),
      geography: { ...baseGeography, precision: 'guess' as never },
    }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('precision: invalid value "guess"')
  })

  it('rejects an unknown verification status', () => {
    const broken = {
      ...placeWith('qom'),
      geography: { ...baseGeography, verificationStatus: 'maybe' as never },
    }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('verificationStatus: invalid value "maybe"')
  })

  it('rejects a coordinate record without sources', () => {
    const broken = { ...placeWith('qom'), geography: { ...baseGeography, sourceRefs: [] } }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('at least one source reference is required')
  })

  it('rejects an unknown source reference', () => {
    const broken = { ...placeWith('qom'), geography: { ...baseGeography, sourceRefs: ['nope'] } }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('unknown source "nope"')
  })

  it('rejects a malformed coordinate source url', () => {
    const broken = {
      ...placeWith('qom'),
      geography: { ...baseGeography, coordinateSource: { name: 'x', url: 'not-a-url' } },
    }
    const message = validateDatasets({ ...datasets, places: withPlace(broken) }).errors.join('\n')
    expect(message).toContain('coordinateSource.url: malformed url')
  })

  it('never draws a needs_verification coordinate', () => {
    const broken = {
      ...placeWith('qom'),
      geography: { ...baseGeography, verificationStatus: 'needs_verification' as const },
    }
    const list = withPlace(broken)
    expect(isMappedPlace(broken)).toBe(false)
    expect(mappedPlaces(list).map((place) => place.id)).not.toContain('qom')
    expect(validateDatasets({ ...datasets, places: list }, [], courses).errors).toEqual([])
  })

  it('maps the seven verified places and keeps Mount Radwa for the list only', () => {
    expect(places).toHaveLength(8)
    expect(mappedPlacesData).toHaveLength(7)
    expect(unmappedPlacesData.map((place) => place.id)).toEqual(['mount-radwa'])
    expect(mappedPlacesData.every((place) => place.geography?.verificationStatus === 'verified')).toBe(
      true,
    )
  })

  it('marks approximate coordinates as approximate', () => {
    expect(isApproximate(placeWith('kufa').geography!)).toBe(true)
    expect(isApproximate(placeWith('ray').geography!)).toBe(true)
    expect(isApproximate(placeWith('samarra').geography!)).toBe(false)
  })

  it('fits the map bounds around the mapped places', () => {
    const bounds = boundsOf(mappedPlacesData)
    expect(bounds.west).toBeLessThan(39.61)
    expect(bounds.east).toBeGreaterThan(58.79)
    expect(bounds.south).toBeLessThan(24.47)
    expect(bounds.north).toBeGreaterThan(36.21)
  })

  it('projects the same point consistently and keeps y growing southwards', () => {
    const samarra = projectUnit(43.9, 34.2)
    const medina = projectUnit(39.61, 24.47)
    expect(medina.y).toBeGreaterThan(samarra.y)
    expect(samarra.x).toBeGreaterThan(0.6)
    expect(samarra.x).toBeLessThan(0.63)
  })

  it('formats coordinates in Persian', () => {
    expect(formatCoordinates(34.2, 43.9)).toBe('۳۴٫۲۰ شمالی، ۴۳٫۹۰ شرقی')
  })
})

describe('event to place relationships', () => {
  it('rejects a duplicate place inside one event', () => {
    const event = events.find((entry) => entry.id === 'mukhtar-revolt')!
    const broken = { ...event, relatedLocations: ['kufa', 'kufa'] }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }).errors.join('\n')
    expect(message).toContain('duplicate location "kufa"')
  })

  it('rejects an unknown place reference', () => {
    const event = events.find((entry) => entry.id === 'mukhtar-revolt')!
    const broken = { ...event, relatedLocations: ['atlantis'] }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }).errors.join('\n')
    expect(message).toContain('unknown location "atlantis"')
  })

  it('derives the place side from the event records', () => {
    const kufaEvents = events.filter((event) => event.relatedLocations.includes('kufa'))
    // 7 since Session 3D.1 removed Kufa from askari-surveillance.
    expect(kufaEvents).toHaveLength(7)
    expect(kufaEvents.map((event) => event.id)).toContain('mukhtar-revolt')
  })

  it('drops the reverse relationship when the event link is removed', () => {
    const event = events.find((entry) => entry.id === 'mukhtar-revolt')!
    const next = withEvent({ ...event, relatedLocations: [] })
    const kufaEvents = next.filter((entry) => entry.relatedLocations.includes('kufa'))
    expect(kufaEvents).toHaveLength(6)
  })

  it('moves the reverse relationship when the event link changes', () => {
    const event = events.find((entry) => entry.id === 'mukhtar-revolt')!
    const next = withEvent({ ...event, relatedLocations: ['qom'] })
    expect(next.filter((entry) => entry.relatedLocations.includes('kufa'))).toHaveLength(6)
    expect(next.filter((entry) => entry.relatedLocations.includes('qom')).map((entry) => entry.id)).toContain(
      'mukhtar-revolt',
    )
  })

  it('leaves the unmapped place out of the map while keeping its events', () => {
    const radwaEvents = events.filter((event) => event.relatedLocations.includes('mount-radwa'))
    expect(radwaEvents).toHaveLength(2)
    expect(mappedPlacesData.map((place) => place.id)).not.toContain('mount-radwa')
  })

  it('gives every mapped place at least one historical event', () => {
    for (const place of mappedPlacesData) {
      const linked = events.filter((event) => event.relatedLocations.includes(place.id))
      expect(linked.length).toBeGreaterThan(0)
    }
  })
})
