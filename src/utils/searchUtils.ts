import type { Confidence, DateReliability } from '../types/common'
import type { CourseId } from '../types/course'
import type { HistoricalEvent } from '../types/event'

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g
const TATWEEL = /\u0640/g
const ZWNJ_ZWJ = /[\u200B-\u200D\uFEFF]/g
const WHITESPACE = /\s+/g

const PERSIAN_DIGIT_RANGE = /[\u06F0-\u06F9]/g
const ARABIC_INDIC_DIGIT_RANGE = /[\u0660-\u0669]/g

/**
 * Normalizes Persian, Arabic and Latin text for matching only.
 * The original strings in the datasets are never modified for display.
 *
 * - Arabic yeh/kaf → Persian yeh/kaf
 * - alef variants → bare alef, ة → ه (matching only)
 * - diacritics, tatweel and zero-width characters removed
 * - Persian and Arabic-Indic digits → Latin digits
 * - whitespace collapsed, lower-cased (English case-insensitive)
 */
export function normalizeText(input: string): string {
  return input
    .replace(PERSIAN_DIGIT_RANGE, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(ARABIC_INDIC_DIGIT_RANGE, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(ARABIC_DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(ZWNJ_ZWJ, ' ')
    .replace(/[\u0623\u0625\u0622\u0627\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u064A/g, '\u06CC')
    .replace(/\u0649/g, '\u06CC')
    .replace(/\u0643/g, '\u06A9')
    .toLowerCase()
    .replace(WHITESPACE, ' ')
    .trim()
}

/** Splits a query into normalized tokens; every token must match. */
export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeText(query)
  return normalized.length === 0 ? [] : normalized.split(' ').filter(Boolean)
}

/** True when every query token occurs in the haystack (already normalized). */
export function matchesQuery(haystack: string, query: string): boolean {
  const tokens = tokenizeQuery(query)
  if (tokens.length === 0) return true
  const normalizedHaystack = normalizeText(haystack)
  return tokens.every((token) => normalizedHaystack.includes(token))
}

export interface SearchIndexDeps {
  periodTitle: (periodId: string) => string
  categoryTitle: (categoryId: string) => string
  personText: (personId: string) => string
  placeText: (placeId: string) => string
}

/**
 * Builds one searchable string per event from its own text plus the titles of
 * its period, category, people and places. Source titles are deliberately not
 * searched.
 */
export function buildSearchIndex(
  events: HistoricalEvent[],
  deps: SearchIndexDeps,
): Record<string, string> {
  const index: Record<string, string> = {}
  for (const event of events) {
    index[event.id] = [
      event.title,
      event.englishTitle ?? '',
      event.summary,
      event.description,
      event.historicalContext ?? '',
      event.significance ?? '',
      (event.disputes ?? []).join(' '),
      deps.periodTitle(event.period),
      deps.categoryTitle(event.category),
      ...event.relatedPeople.map(deps.personText),
      ...event.relatedLocations.map(deps.placeText),
    ].join(' \n ')
  }
  return index
}

export interface EventFilters {
  query: string
  period: string
  category: string
  /** Events that link to a lesson of this course, or to any lesson (`linked`). */
  course: CourseId | 'linked' | 'all'
  person: string
  place: string
  reliability: DateReliability | 'all'
  confidence: Confidence | 'all'
}

export const emptyFilters: EventFilters = {
  query: '',
  period: 'all',
  category: 'all',
  course: 'all',
  person: 'all',
  place: 'all',
  reliability: 'all',
  confidence: 'all',
}

export function filterEvents(
  events: HistoricalEvent[],
  filters: EventFilters,
  searchIndex: Record<string, string>,
): HistoricalEvent[] {
  return events.filter((event) => {
    if (filters.period !== 'all' && event.period !== filters.period) return false
    if (filters.category !== 'all' && event.category !== filters.category) return false
    if (filters.course === 'linked' && (event.relatedLessons ?? []).length === 0) return false
    if (
      filters.course !== 'all' &&
      filters.course !== 'linked' &&
      !(event.relatedLessons ?? []).some((ref) => ref.course === filters.course)
    ) {
      return false
    }
    if (filters.person !== 'all' && !event.relatedPeople.includes(filters.person)) return false
    if (filters.place !== 'all' && !event.relatedLocations.includes(filters.place)) return false
    if (filters.reliability !== 'all' && event.dateReliability !== filters.reliability) return false
    if (filters.confidence !== 'all' && event.confidence !== filters.confidence) return false
    if (filters.query.trim() !== '' && !matchesQuery(searchIndex[event.id] ?? '', filters.query)) {
      return false
    }
    return true
  })
}

export function activeFilterCount(filters: EventFilters): number {
  let count = 0
  if (filters.query.trim() !== '') count += 1
  if (filters.period !== 'all') count += 1
  if (filters.category !== 'all') count += 1
  if (filters.course !== 'all') count += 1
  if (filters.person !== 'all') count += 1
  if (filters.place !== 'all') count += 1
  if (filters.reliability !== 'all') count += 1
  if (filters.confidence !== 'all') count += 1
  return count
}
