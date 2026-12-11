import type { Category } from '../types/category'
import type { Article, GlossaryTerm, HistoricalFact } from '../types/content'
import type { HistoricalEvent } from '../types/event'
import type { ImageCredit } from '../types/image'
import type { Period } from '../types/period'
import type { Person } from '../types/person'
import type { Place } from '../types/place'
import type { Source } from '../types/source'
import { sortEvents } from '../utils/dateUtils'
import { isMappedPlace } from '../utils/geo'

import articlesJson from './articles.json'
import categoriesJson from './categories.json'
import eventsJson from './events.json'
import factsJson from './facts.json'
import glossaryJson from './glossary.json'
import imagesJson from './images.json'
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
export const articles = articlesJson as unknown as Article[]
export const glossary = glossaryJson as unknown as GlossaryTerm[]
export const facts = factsJson as unknown as HistoricalFact[]
export const images = imagesJson as unknown as ImageCredit[]

export interface Datasets {
  events: HistoricalEvent[]
  people: Person[]
  places: Place[]
  periods: Period[]
  categories: Category[]
  sources: Source[]
  articles: Article[]
  glossary: GlossaryTerm[]
  facts: HistoricalFact[]
  images: ImageCredit[]
}

export const datasets: Datasets = {
  events,
  people,
  places,
  periods,
  categories,
  sources,
  articles,
  glossary,
  facts,
  images,
}

function indexById<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

export const eventById = indexById(events)
export const personById = indexById(people)
export const placeById = indexById(places)
export const periodById = indexById(periods)
export const categoryById = indexById(categories)
export const sourceById = indexById(sources)
export const articleById = indexById(articles)
export const termById = indexById(glossary)
export const imageById = indexById(images)

export const sortedPeriods = [...periods].sort((a, b) => a.order - b.order)
/** Places with a verified coordinate; the map draws only these. */
export const mappedPlacesData = places.filter(isMappedPlace)
export const unmappedPlacesData = places.filter((place) => !isMappedPlace(place))
export const chronologicallySortedEvents = sortEvents(events)
export const sortedArticles = [...articles].sort((a, b) => a.title.localeCompare(b.title, 'fa'))
export const sortedGlossary = [...glossary].sort((a, b) => a.term.localeCompare(b.term, 'fa'))

/** Calculated counts — never hardcoded in the interface. */
export const counts = {
  events: events.length,
  people: people.length,
  places: places.length,
  sources: sources.length,
  periods: periods.length,
  articles: articles.length,
  glossary: glossary.length,
  facts: facts.length,
  images: images.length,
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

export function articlesForEvent(eventId: string): Article[] {
  return sortedArticles.filter((article) => article.relatedEvents.includes(eventId))
}

export function termsForEvent(eventId: string): GlossaryTerm[] {
  return sortedArticles
    .filter((article) => article.relatedEvents.includes(eventId))
    .flatMap((article) => article.relatedTerms)
    .filter((termId, index, all) => all.indexOf(termId) === index)
    .map((termId) => termById.get(termId))
    .filter((term): term is GlossaryTerm => Boolean(term))
}

export function articlesForPerson(personId: string): Article[] {
  return sortedArticles.filter((article) => article.relatedPeople.includes(personId))
}

export function articlesForTerm(termId: string): Article[] {
  return sortedArticles.filter((article) => article.relatedTerms.includes(termId))
}

export function articlesForSource(sourceId: string): Article[] {
  return sortedArticles.filter((article) => article.sourceIds.includes(sourceId))
}

export function factsForPeriod(periodId: string): HistoricalFact[] {
  return facts.filter((fact) => fact.relatedPeriod === periodId)
}

export function eventsForArticle(article: Article): HistoricalEvent[] {
  return article.relatedEvents
    .map((id) => eventById.get(id))
    .filter((event): event is HistoricalEvent => Boolean(event))
}
