import { describe, expect, it } from 'vitest'

import { datasets, type Datasets } from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import type { Course } from '../types/course'
import { validateDatasets } from './dataValidation'

const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

function clone(): Datasets {
  return JSON.parse(JSON.stringify(datasets)) as Datasets
}

/** Drops every lesson link so a dataset-only call is valid again. */
function withoutLessonLinks(): Datasets {
  const data = clone()
  for (const event of data.events) delete event.relatedLessons
  for (const term of data.glossary) delete term.relatedLessons
  return data
}

describe('validateDatasets', () => {
  it('accepts the shipped datasets with course data', () => {
    const { errors } = validateDatasets(datasets, [], courses)
    expect(errors).toEqual([])
  })

  it('rejects lesson links when no course data is supplied', () => {
    const { errors } = validateDatasets(datasets)
    expect(errors).toContain(
      'events: relatedLessons are present but no course data was supplied to validation',
    )
    expect(errors).toContain(
      'glossary: relatedLessons are present but no course data was supplied to validation',
    )
  })

  it('accepts a dataset without lesson links and without course data', () => {
    const { errors } = validateDatasets(withoutLessonLinks())
    expect(errors).toEqual([])
  })

  it('reports duplicate ids', () => {
    const data = clone()
    data.events.push({ ...data.events[0] })
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('duplicate id'))).toBe(true)
  })

  it('reports unknown period and category references', () => {
    const data = clone()
    data.events[0].period = 'missing-period'
    data.events[0].category = 'missing-category'
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('unknown period'))).toBe(true)
    expect(errors.some((error) => error.includes('unknown category'))).toBe(true)
  })

  it('reports missing people, places and sources', () => {
    const data = clone()
    data.events[0].relatedPeople = ['missing-person']
    data.events[0].relatedLocations = ['missing-place']
    data.events[0].sourceIds = ['missing-source']
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('unknown person'))).toBe(true)
    expect(errors.some((error) => error.includes('unknown location'))).toBe(true)
    expect(errors.some((error) => error.includes('unknown source'))).toBe(true)
  })

  it('requires a source for every person and place', () => {
    const data = clone()
    data.people[0].sourceIds = []
    data.places[0].sourceIds = []
    const { errors } = validateDatasets(data)
    expect(errors.filter((error) => error.includes('at least one sourceId')).length).toBe(2)
  })

  it('rejects malformed urls and invalid enums', () => {
    const data = clone()
    data.sources[0].url = 'not a url'
    data.events[0].confidence = 'certain' as never
    data.events[0].dateReliability = 'probably' as never
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('malformed url'))).toBe(true)
    expect(errors.some((error) => error.includes('invalid confidence'))).toBe(true)
    expect(errors.some((error) => error.includes('invalid dateReliability'))).toBe(true)
  })

  it('rejects inconsistent date structures', () => {
    const data = clone()
    data.events[0].dates.sortYear = 1800
    data.events[0].dates.hijri = null
    data.events[0].dates.gregorian = null
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('no hijri/gregorian date'))).toBe(true)
  })

  it('treats needs_verification as valid, not as an error', () => {
    const data = clone()
    data.events[0].verificationStatus = 'needs_verification'
    data.sources[0].verificationStatus = 'needs_verification'
    const { errors, warnings } = validateDatasets(data)
    expect(errors.some((error) => error.includes('verificationStatus'))).toBe(false)
    expect(warnings.some((warning) => warning.includes('needs_verification'))).toBe(true)
  })

  it('rejects unknown person relatedEvents', () => {
    const data = clone()
    data.people[0].relatedEvents = ['missing-event']
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('relatedEvents'))).toBe(true)
  })
})
