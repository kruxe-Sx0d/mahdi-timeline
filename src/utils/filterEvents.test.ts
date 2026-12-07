import { describe, expect, it } from 'vitest'

import {
  categoryById,
  chronologicallySortedEvents,
  people,
  periodById,
  places,
} from '../data/index'
import {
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
})
