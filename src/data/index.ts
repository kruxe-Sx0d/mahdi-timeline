import type { Category } from '../types/category'
import type { HistoricalEvent } from '../types/event'
import type { Period } from '../types/period'
import type { Person } from '../types/person'
import type { Place } from '../types/place'
import type { Source } from '../types/source'
import { sortEvents } from '../utils/dateUtils'

import categoriesJson from './categories.json'
import eventsJson from './events.json'
import periodsJson from './periods.json'
import peopleJson from './people.json'
import placesJson from './places.json'
import sourcesJson from './sources.json'

export const events = eventsJson as unknown as HistoricalEvent[]
export const people = peopleJson as unknown as Person[]
export const places = placesJson as unknown as Place[]
export const periods = periodsJson as unknown as Period[]
export const categories = categoriesJson as unknown as Category[]
export const sources = sourcesJson as unknown as Source[]

export interface Datasets {
  events: HistoricalEvent[]
  people: Person[]
  places: Place[]
  periods: Period[]
  categories: Category[]
  sources: Source[]
}

export const datasets: Datasets = { events, people, places, periods, categories, sources }

function indexById<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

export const eventById = indexById(events)
export const personById = indexById(people)
export const placeById = indexById(places)
export const periodById = indexById(periods)
export const categoryById = indexById(categories)
export const sourceById = indexById(sources)

export const sortedPeriods = [...periods].sort((a, b) => a.order - b.order)
export const chronologicallySortedEvents = sortEvents(events)

/** Calculated counts — never hardcoded in the interface. */
export const counts = {
  events: events.length,
  people: people.length,
  places: places.length,
  sources: sources.length,
  periods: periods.length,
  verifiedSources: sources.filter((s) => s.verificationStatus === 'verified').length,
  unverifiedSources: sources.filter((s) => s.verificationStatus === 'needs_verification').length,
  unverifiedEvents: events.filter((e) => e.verificationStatus === 'needs_verification').length,
  undatedEvents: events.filter((e) => e.dates.sortYear === null).length,
}

export function eventsForSource(sourceId: string): HistoricalEvent[] {
  return chronologicallySortedEvents.filter((event) => event.sourceIds.includes(sourceId))
}

export function eventsForPerson(personId: string): HistoricalEvent[] {
  return chronologicallySortedEvents.filter((event) => event.relatedPeople.includes(personId))
}

export function eventsForPlace(placeId: string): HistoricalEvent[] {
  return chronologicallySortedEvents.filter((event) => event.relatedLocations.includes(placeId))
}

export function periodForEvent(event: HistoricalEvent): Period | undefined {
  return periodById.get(event.period)
}

export function categoryForEvent(event: HistoricalEvent): Category | undefined {
  return categoryById.get(event.category)
}
