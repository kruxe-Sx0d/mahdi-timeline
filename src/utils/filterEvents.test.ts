import { describe, expect, it } from 'vitest'

import {
  categoryById,
  chronologicallySortedEvents,
  people,
  periodById,
  places,
} from '../data/index'
import {
  activeFilterCount,
  buildSearchIndex,
  emptyFilters,
  filterEvents,
  type EventFilters,
} from './searchUtils'

const searchIndex = buildSearchIndex(chronologicallySortedEvents, {
  periodTitle: (id) => periodById.get(id)?.title ?? '',
  categoryTitle: (id) => categoryById.get(id)?.title ?? '',
  personText: (id) => {
    const person = people.find((entry) => entry.id === id)
    return person ? `${person.name} ${person.englishName} ${person.alternativeNames.join(' ')}` : ''
  },
  placeText: (id) => places.find((place) => place.id === id)?.name ?? '',
})

const filters = (overrides: Partial<EventFilters> = {}): EventFilters => ({
  ...emptyFilters,
  ...overrides,
})

describe('filterEvents', () => {
  it('returns every event when no filter is active', () => {
    expect(filterEvents(chronologicallySortedEvents, filters(), searchIndex)).toHaveLength(
      chronologicallySortedEvents.length,
    )
  })

  it('filters by period and category together', () => {
    const results = filterEvents(
      chronologicallySortedEvents,
      filters({ period: 'p3-minor-occultation', category: 'occultation' }),
      searchIndex,
    )
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((event) => event.period === 'p3-minor-occultation')).toBe(true)
    expect(results.every((event) => event.category === 'occultation')).toBe(true)
  })

  it('filters by date reliability and confidence', () => {
    const results = filterEvents(
      chronologicallySortedEvents,
      filters({ reliability: 'disputed', confidence: 'traditionally-reported' }),
      searchIndex,
    )
    expect(results.length).toBeGreaterThan(0)
    for (const event of results) {
      expect(event.dateReliability).toBe('disputed')
      expect(event.confidence).toBe('traditionally-reported')
    }
  })

  it('searches people and places through the index', () => {
    const byPerson = filterEvents(chronologicallySortedEvents, filters({ query: 'حسین بن روح' }), searchIndex)
    expect(byPerson.map((event) => event.id)).toContain('ibn-ruh-death')

    const byPlace = filterEvents(chronologicallySortedEvents, filters({ query: 'قم' }), searchIndex)
    expect(byPlace.map((event) => event.id)).toContain('ibn-ruh-qom')
  })

  it('combines a normalized query with filters', () => {
    const results = filterEvents(
      chronologicallySortedEvents,
      filters({ query: 'غیبت', period: 'p4-major-occultation' }),
      searchIndex,
    )
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((event) => event.period === 'p4-major-occultation')).toBe(true)
  })

  it('returns an empty list when filters cannot be combined', () => {
    const results = filterEvents(
      chronologicallySortedEvents,
      filters({ period: 'p1-background', category: 'occultation' }),
      searchIndex,
    )
    expect(results).toEqual([])
  })

  it('filters by the course that explains the event', () => {
    const mahdism = filterEvents(chronologicallySortedEvents, filters({ course: 'mahdism-iran' }), searchIndex)
    const iranShia = filterEvents(chronologicallySortedEvents, filters({ course: 'iran-shia' }), searchIndex)
    expect(mahdism.map((event) => event.id)).toContain('mukhtar-revolt')
    expect(mahdism.some((event) => event.id === 'buyid-baghdad')).toBe(false)
    expect(iranShia.map((event) => event.id)).toContain('buyid-baghdad')
    expect(mahdism.length + iranShia.length).toBeLessThan(chronologicallySortedEvents.length)
  })

  it('keeps Qom off the Askari surveillance event', () => {
    const qom = filterEvents(chronologicallySortedEvents, filters({ place: 'qom' }), searchIndex)
    expect(qom.map((event) => event.id)).not.toContain('askari-surveillance')

    const samarra = filterEvents(chronologicallySortedEvents, filters({ place: 'samarra' }), searchIndex)
    expect(samarra.map((event) => event.id)).toContain('askari-surveillance')
  })

  it('filters only events that link to any lesson', () => {
    const linked = filterEvents(chronologicallySortedEvents, filters({ course: 'linked' }), searchIndex)
    expect(linked).toHaveLength(19)
    expect(linked.every((event) => (event.relatedLessons ?? []).length > 0)).toBe(true)
  })

  it('filters by person and by place', () => {
    const byPerson = filterEvents(
      chronologicallySortedEvents,
      filters({ person: 'husayn-ibn-ruh' }),
      searchIndex,
    )
    expect(byPerson.length).toBeGreaterThan(0)
    expect(byPerson.every((event) => event.relatedPeople.includes('husayn-ibn-ruh'))).toBe(true)

    const byPlace = filterEvents(chronologicallySortedEvents, filters({ place: 'samarra' }), searchIndex)
    expect(byPlace.length).toBeGreaterThan(0)
    expect(byPlace.every((event) => event.relatedLocations.includes('samarra'))).toBe(true)
  })

  it('counts the new filters as active', () => {
    expect(activeFilterCount(filters({ course: 'iran-shia', person: 'mufid', place: 'baghdad' }))).toBe(3)
  })
})
