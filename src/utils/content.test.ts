import { describe, expect, it } from 'vitest'

import {
  articles,
  articlesForEvent,
  datasets,
  facts,
  glossary,
  sortedGlossary,
  termById,
} from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { articleReadingTime, readingTimeMinutes } from './readingTime'
import { matchesQuery } from './searchUtils'
import { validateDatasets } from './dataValidation'

describe('content datasets', () => {
  it('contains articles, glossary terms and facts', () => {
    expect(articles.length).toBeGreaterThanOrEqual(18)
    expect(glossary.length).toBeGreaterThanOrEqual(26)
    expect(facts.length).toBeGreaterThanOrEqual(16)
  })

  it('passes the shared data validation, including the new datasets', () => {
    const { errors } = validateDatasets(datasets, [], [iranShiaCourse, mahdismIranCourse])
    expect(errors).toEqual([])
  })

  it('ties the Askari surveillance event to Samarra only', () => {
    const event = datasets.events.find((entry) => entry.id === 'askari-surveillance')
    expect(event?.relatedLocations).toEqual(['samarra'])
    // The Ghulat groups in Kufa, Basra and Qom stay as context in the text.
    expect(event?.description).toContain('قم')
    expect(event?.description).toContain('کوفه')
  })

  it('has a readable article for every learning level', () => {
    const levels = new Set(articles.map((article) => article.level))
    expect(levels.has('beginner')).toBe(true)
    expect(levels.has('intermediate')).toBe(true)
    expect(levels.has('advanced')).toBe(true)
  })

  it('links each glossary term to at least one article', () => {
    for (const term of glossary) {
      expect(term.relatedArticles.length).toBeGreaterThan(0)
    }
  })

  it('sorts the glossary alphabetically in Persian', () => {
    const terms = sortedGlossary.map((term) => term.term)
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b, 'fa')))
  })
})

describe('reading time', () => {
  it('never reports less than one minute', () => {
    expect(readingTimeMinutes('')).toBe(1)
    expect(readingTimeMinutes('یک جمله کوتاه.')).toBe(1)
  })

  it('grows with the length of the text', () => {
    const long = 'واژه '.repeat(1200)
    expect(readingTimeMinutes(long)).toBeGreaterThan(readingTimeMinutes('کوتاه'))
  })

  it('returns a sensible estimate for a real article', () => {
    const article = articles[0]
    expect(articleReadingTime(article)).toBeGreaterThanOrEqual(2)
    expect(articleReadingTime(article)).toBeLessThan(20)
  })
})

describe('article helpers', () => {
  it('finds articles that discuss an event', () => {
    const related = articlesForEvent('mahdi-birth')
    expect(related.length).toBeGreaterThan(0)
    expect(related.every((article) => article.relatedEvents.includes('mahdi-birth'))).toBe(true)
  })

  it('keeps glossary relations resolvable', () => {
    for (const term of glossary) {
      for (const related of term.relatedTerms) {
        expect(termById.get(related)).toBeDefined()
      }
    }
  })

  it('makes terms discoverable with normalized Persian search', () => {
    const sughra = termById.get('ghaybat-sughra')
    expect(sughra).toBeDefined()
    if (!sughra) return
    const haystack = [sughra.term, sughra.definition, sughra.historicalContext].join(' ')
    expect(matchesQuery(haystack, 'غیبت صغری')).toBe(true)
    expect(matchesQuery(haystack, 'غیبت صغري')).toBe(true)
  })
})
