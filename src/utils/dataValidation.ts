import type {
  Confidence,
  DatePrecision,
  DateReliability,
  HistoricalDate,
  SourceType,
  VerificationStatus,
} from '../types/common'
import type { Article, ArticleCategory, ContentLevel, GlossaryTerm, HistoricalFact } from '../types/content'
import type { HistoricalEvent } from '../types/event'
import type { Course } from '../types/course'
import type { Step } from '../types/step'
import type { Person } from '../types/person'
import type { CoordinatePrecision } from '../types/place'
import type { Source } from '../types/source'
import type { Datasets } from '../data/index'
import type {
  HorizonData,
  HorizonDeepLayer,
  HorizonDeepParagraph,
  HorizonDeepSourceCategory,
  HorizonMainLayer,
} from '../types/horizon'
import { horizonDeepReadingTime, horizonMainReadingTime, stripCitationMarkers } from './readingTime'

const PRECISIONS: DatePrecision[] = ['day', 'month', 'year', 'range', 'century', 'unknown']
const RELIABILITIES: DateReliability[] = ['exact', 'approximate', 'disputed', 'unknown']
const CONFIDENCES: Confidence[] = ['well-documented', 'traditionally-reported', 'disputed', 'uncertain']
const VERIFICATIONS: VerificationStatus[] = ['verified', 'needs_verification']
const SOURCE_TYPES: SourceType[] = ['primary', 'classical', 'academic', 'encyclopedia']
const ARTICLE_CATEGORIES: ArticleCategory[] = ['foundations', 'background', 'scholarship']
const COORDINATE_PRECISIONS: CoordinatePrecision[] = ['exact', 'approximate', 'city-center', 'region']
const CONTENT_LEVELS: ContentLevel[] = ['beginner', 'intermediate', 'advanced']
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export interface ValidationResult {
  errors: string[]
  warnings: string[]
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

interface DateContext {
  errors: string[]
  warnings: string[]
  sourceIds: Set<string>
}

function validateDate(date: HistoricalDate, path: string, ctx: DateContext): void {
  const where = `${path}.dates`
  if (typeof date !== 'object' || date === null) {
    ctx.errors.push(`${where}: missing date object`)
    return
  }
  if (date.hijri !== null && typeof date.hijri !== 'string') {
    ctx.errors.push(`${where}.hijri: must be a string or null`)
  }
  if (date.gregorian !== null && typeof date.gregorian !== 'string') {
    ctx.errors.push(`${where}.gregorian: must be a string or null`)
  }
  if (!PRECISIONS.includes(date.precision)) {
    ctx.errors.push(`${where}.precision: invalid value "${String(date.precision)}"`)
  }
  if (date.sortYear !== null) {
    if (typeof date.sortYear !== 'number' || !Number.isFinite(date.sortYear)) {
      ctx.errors.push(`${where}.sortYear: must be a number or null`)
    } else if (date.sortYear < 600 || date.sortYear > 2200) {
      ctx.errors.push(`${where}.sortYear: ${date.sortYear} is outside the supported range`)
    }
    if (!date.hijri && !date.gregorian) {
      ctx.errors.push(`${where}: sortYear is set but no hijri/gregorian date is provided`)
    }
  }
  if (!Array.isArray(date.alternatives)) {
    ctx.errors.push(`${where}.alternatives: must be an array`)
  } else {
    date.alternatives.forEach((alternative, index) => {
      const altPath = `${where}.alternatives[${index}]`
      if (!isNonEmptyString(alternative.label)) {
        ctx.errors.push(`${altPath}.label: required`)
      }
      if (alternative.sourceId && !ctx.sourceIds.has(alternative.sourceId)) {
        ctx.errors.push(`${altPath}.sourceId: unknown source "${alternative.sourceId}"`)
      }
    })
  }
  if (date.precision === 'unknown') {
    if (date.sortYear !== null) {
      ctx.errors.push(`${where}: unknown precision must not carry a sortYear`)
    }
    if (date.hijri !== null || date.gregorian !== null) {
      ctx.errors.push(`${where}: unknown precision must not carry a displayed date`)
    }
  }
}

/**
 * Checks one place coordinate record. `needs_verification` is allowed and is
 * never an error: such a record simply never becomes a public map marker.
 */
function validatePlaceGeography(
  geography: unknown,
  path: string,
  sourceIds: Set<string>,
  errors: string[],
): void {
  if (typeof geography !== 'object' || geography === null) {
    errors.push(`${path}: must be an object`)
    return
  }
  const record = geography as Record<string, unknown>
  const latitude = record.latitude
  const longitude = record.longitude
  if (typeof latitude !== 'number' || !Number.isFinite(latitude)) {
    errors.push(`${path}.latitude: must be a finite number`)
  } else if (latitude < -90 || latitude > 90) {
    errors.push(`${path}.latitude: ${latitude} is outside -90..90`)
  }
  if (typeof longitude !== 'number' || !Number.isFinite(longitude)) {
    errors.push(`${path}.longitude: must be a finite number`)
  } else if (longitude < -180 || longitude > 180) {
    errors.push(`${path}.longitude: ${longitude} is outside -180..180`)
  }
  if (!COORDINATE_PRECISIONS.includes(record.precision as CoordinatePrecision)) {
    errors.push(`${path}.precision: invalid value "${String(record.precision)}"`)
  }
  if (!VERIFICATIONS.includes(record.verificationStatus as VerificationStatus)) {
    errors.push(`${path}.verificationStatus: invalid value "${String(record.verificationStatus)}"`)
  }
  if (record.note !== undefined && !isNonEmptyString(record.note)) {
    errors.push(`${path}.note: must be a non-empty string when present`)
  }
  const refs = record.sourceRefs
  if (!Array.isArray(refs) || refs.length === 0) {
    errors.push(`${path}: at least one source reference is required`)
  } else {
    for (const sourceId of refs) {
      if (!isNonEmptyString(sourceId)) errors.push(`${path}.sourceRefs: entries must be strings`)
      else if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
    }
  }
  const coordinateSource = record.coordinateSource
  if (typeof coordinateSource !== 'object' || coordinateSource === null) {
    errors.push(`${path}.coordinateSource: required`)
  } else {
    const source = coordinateSource as Record<string, unknown>
    if (!isNonEmptyString(source.name)) errors.push(`${path}.coordinateSource.name: required`)
    if (!isNonEmptyString(source.url)) errors.push(`${path}.coordinateSource.url: required`)
    else if (!validateUrl(source.url)) {
      errors.push(`${path}.coordinateSource.url: malformed url "${source.url}"`)
    }
  }
}

function validateDatedFact(
  fact: HistoricalDate & { reliability: DateReliability },
  path: string,
  ctx: DateContext,
): void {
  validateDate(fact, path, ctx)
  if (!RELIABILITIES.includes(fact.reliability)) {
    ctx.errors.push(`${path}.dates.reliability: invalid value "${String(fact.reliability)}"`)
  }
}

/**
 * Checks structure and integrity of every dataset. `needs_verification` is valid, not an error.
 * The course list stays optional for datasets that carry no lesson links. When event or
 * glossary records do carry `relatedLessons`, passing no course list is itself an error:
 * a reference nobody can resolve must not pass validation quietly.
 */
export function validateDatasets(
  data: Datasets,
  extraSourceIds: string[] = [],
  courses: Course[] = [],
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  for (const [name, list] of Object.entries(data)) {
    if (!Array.isArray(list) || list.length === 0) {
      errors.push(`dataset "${name}" is empty or not an array`)
    }
  }
  if (errors.length > 0) return { errors, warnings }

  const periodIds = new Set(data.periods.map((period) => period.id))
  const categoryIds = new Set(data.categories.map((category) => category.id))
  const personIds = new Set(data.people.map((person) => person.id))
  const placeIds = new Set(data.places.map((place) => place.id))
  const sourceIds = new Set(data.sources.map((source) => source.id))
  const eventIds = new Set(data.events.map((event) => event.id))
  const articleIds = new Set(data.articles.map((article) => article.id))
  const termIds = new Set(data.glossary.map((term) => term.id))
  const ctx: DateContext = { errors, warnings, sourceIds }

  const duplicates = (items: Array<{ id: string }>, label: string) => {
    const seen = new Set<string>()
    for (const item of items) {
      if (seen.has(item.id)) errors.push(`duplicate id "${item.id}" in ${label}`)
      seen.add(item.id)
    }
  }

  duplicates(data.events, 'events')
  duplicates(data.people, 'people')
  duplicates(data.places, 'places')
  duplicates(data.periods, 'periods')
  duplicates(data.categories, 'categories')
  duplicates(data.sources, 'sources')
  duplicates(data.articles, 'articles')
  duplicates(data.glossary, 'glossary')
  duplicates(data.facts, 'facts')
  duplicates(data.images, 'images')

  for (const period of data.periods) {
    if (!ID_PATTERN.test(period.id)) errors.push(`period "${period.id}": id must be kebab-case`)
    if (!isNonEmptyString(period.title)) errors.push(`period "${period.id}": title required`)
    if (typeof period.order !== 'number') errors.push(`period "${period.id}": order must be a number`)
    if (typeof period.startYear !== 'number' || typeof period.endYear !== 'number') {
      errors.push(`period "${period.id}": startYear/endYear must be numbers`)
    } else if (period.startYear > period.endYear) {
      errors.push(`period "${period.id}": startYear is after endYear`)
    }
  }
  const orderValues = data.periods.map((period) => period.order)
  if (new Set(orderValues).size !== orderValues.length) errors.push('periods: order values must be unique')

  for (const category of data.categories) {
    if (!ID_PATTERN.test(category.id)) errors.push(`category "${category.id}": id must be kebab-case`)
    if (!isNonEmptyString(category.title)) errors.push(`category "${category.id}": title required`)
  }

  for (const source of data.sources) {
    const path = `source "${source.id}"`
    if (!ID_PATTERN.test(source.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(source.title)) errors.push(`${path}: title required`)
    if (!isNonEmptyString(source.author)) errors.push(`${path}: author required`)
    if (!SOURCE_TYPES.includes(source.type)) errors.push(`${path}: invalid type "${String(source.type)}"`)
    if (!VERIFICATIONS.includes(source.verificationStatus)) {
      errors.push(`${path}: invalid verificationStatus "${String(source.verificationStatus)}"`)
    }
    if (source.url !== undefined && source.url !== null && source.url !== '') {
      if (!validateUrl(source.url)) errors.push(`${path}: malformed url "${source.url}"`)
      if (source.verificationStatus === 'verified' && !source.url) {
        errors.push(`${path}: verified source is expected to carry a checked url`)
      }
    }
    if (!isNonEmptyString(source.scope)) errors.push(`${path}: scope required`)
  }

  for (const place of data.places) {
    const path = `place "${place.id}"`
    if (!ID_PATTERN.test(place.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(place.name)) errors.push(`${path}: name required`)
    if (!isNonEmptyString(place.description)) errors.push(`${path}: description required`)
    if (!isNonEmptyString(place.historicalRelevance)) errors.push(`${path}: historicalRelevance required`)
    if (!Array.isArray(place.sourceIds) || place.sourceIds.length === 0) {
      errors.push(`${path}: at least one sourceId is required`)
    } else {
      for (const sourceId of place.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
    if (!VERIFICATIONS.includes(place.verificationStatus)) {
      errors.push(`${path}: invalid verificationStatus`)
    }
    for (const field of ['historicalName', 'modernName'] as const) {
      const value = place[field]
      if (value !== undefined && !isNonEmptyString(value)) {
        errors.push(`${path}: ${field} must be a non-empty string when present`)
      }
    }
    if (place.geography !== undefined) {
      validatePlaceGeography(place.geography, `${path}.geography`, sourceIds, errors)
    }
  }

  for (const person of data.people as Person[]) {
    const path = `person "${person.id}"`
    if (!ID_PATTERN.test(person.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(person.name)) errors.push(`${path}: name required`)
    if (!isNonEmptyString(person.englishName)) errors.push(`${path}: englishName required`)
    if (!Array.isArray(person.alternativeNames)) errors.push(`${path}: alternativeNames must be an array`)
    if (!isNonEmptyString(person.role)) errors.push(`${path}: role required`)
    if (!isNonEmptyString(person.biography)) errors.push(`${path}: biography required`)
    if (!VERIFICATIONS.includes(person.verificationStatus)) {
      errors.push(`${path}: invalid verificationStatus`)
    }
    if (!Array.isArray(person.sourceIds) || person.sourceIds.length === 0) {
      errors.push(`${path}: at least one sourceId is required`)
    } else {
      for (const sourceId of person.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
    if (person.relatedEvents) {
      for (const eventId of person.relatedEvents) {
        if (!eventIds.has(eventId)) errors.push(`${path}: unknown relatedEvents entry "${eventId}"`)
      }
    }
    const dates = person.dates ?? {}
    for (const key of ['birth', 'death', 'deputyshipStart', 'deputyshipEnd'] as const) {
      const fact = dates[key]
      if (fact) validateDatedFact(fact, `${path}.${key}`, ctx)
    }
    if (Object.keys(dates).length === 0) {
      warnings.push(`${path}: no dates recorded`)
    }
  }

  // Lesson links can only be checked against the courses themselves. A caller
  // that validates event data without the course list must not let a broken
  // reference through silently.
  const eventHasLessonRefs = (data.events as HistoricalEvent[]).some(
    (event) => (event.relatedLessons ?? []).length > 0,
  )
  if (eventHasLessonRefs && courses.length === 0) {
    errors.push('events: relatedLessons are present but no course data was supplied to validation')
  }

  for (const event of data.events as HistoricalEvent[]) {
    const path = `event "${event.id}"`
    if (!ID_PATTERN.test(event.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(event.title)) errors.push(`${path}: title required`)
    if (!isNonEmptyString(event.summary)) errors.push(`${path}: summary required`)
    if (!isNonEmptyString(event.description)) errors.push(`${path}: description required`)
    if (!periodIds.has(event.period)) errors.push(`${path}: unknown period "${event.period}"`)
    if (!categoryIds.has(event.category)) errors.push(`${path}: unknown category "${event.category}"`)
    if (!RELIABILITIES.includes(event.dateReliability)) {
      errors.push(`${path}: invalid dateReliability "${String(event.dateReliability)}"`)
    }
    if (!CONFIDENCES.includes(event.confidence)) {
      errors.push(`${path}: invalid confidence "${String(event.confidence)}"`)
    }
    if (!VERIFICATIONS.includes(event.verificationStatus)) {
      errors.push(`${path}: invalid verificationStatus "${String(event.verificationStatus)}"`)
    }
    validateDate(event.dates, path, ctx)
    if (event.dateReliability === 'unknown' && event.dates.precision !== 'unknown') {
      errors.push(`${path}: unknown dateReliability requires unknown precision`)
    }
    if (!Array.isArray(event.relatedPeople)) {
      errors.push(`${path}: relatedPeople must be an array`)
    } else {
      for (const personId of event.relatedPeople) {
        if (!personIds.has(personId)) errors.push(`${path}: unknown person "${personId}"`)
      }
    }
    if (!Array.isArray(event.relatedLocations)) {
      errors.push(`${path}: relatedLocations must be an array`)
    } else {
      const seenPlaces = new Set<string>()
      for (const placeId of event.relatedLocations) {
        if (!placeIds.has(placeId)) errors.push(`${path}: unknown location "${placeId}"`)
        if (seenPlaces.has(placeId)) errors.push(`${path}: duplicate location "${placeId}"`)
        seenPlaces.add(placeId)
      }
    }
    if (!Array.isArray(event.sourceIds) || event.sourceIds.length === 0) {
      errors.push(`${path}: at least one source reference is required`)
    } else {
      for (const sourceId of event.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
    if (event.verificationStatus === 'needs_verification') {
      warnings.push(`${path}: marked needs_verification`)
    }
    // Event → lesson links live only here. Lesson pages derive the reverse
    // direction from these entries (see `src/utils/courseLinks.ts`).
    if (event.relatedLessons !== undefined) {
      if (!Array.isArray(event.relatedLessons)) {
        errors.push(`${path}: relatedLessons must be an array`)
      } else {
        const seenLessons = new Set<string>()
        for (const ref of event.relatedLessons) {
          if (
            !ref ||
            typeof ref !== 'object' ||
            !isNonEmptyString(ref.course) ||
            !isNonEmptyString(ref.lessonId)
          ) {
            errors.push(`${path}: relatedLessons entry needs a course and a lessonId`)
            continue
          }
          const label = `${ref.course}/${ref.lessonId}`
          if (seenLessons.has(label)) {
            errors.push(`${path}: duplicate relatedLessons entry "${label}"`)
          }
          seenLessons.add(label)
          if (courses.length === 0) continue
          const course = courses.find((entry) => entry.id === ref.course)
          if (!course) {
            errors.push(`${path}: unknown relatedLessons course "${ref.course}"`)
            continue
          }
          if (!course.lessons.some((entry) => entry.id === ref.lessonId)) {
            errors.push(`${path}: unknown relatedLessons lesson "${ref.lessonId}" in ${course.id}`)
          }
        }
      }
    }
  }

  for (const article of data.articles as Article[]) {
    const path = `article "${article.id}"`
    if (!ID_PATTERN.test(article.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(article.title)) errors.push(`${path}: title required`)
    if (!isNonEmptyString(article.summary)) errors.push(`${path}: summary required`)
    if (!isNonEmptyString(article.introduction)) errors.push(`${path}: introduction required`)
    if (!ARTICLE_CATEGORIES.includes(article.category)) {
      errors.push(`${path}: invalid category "${String(article.category)}"`)
    }
    if (!CONTENT_LEVELS.includes(article.level)) {
      errors.push(`${path}: invalid level "${String(article.level)}"`)
    }
    if (!Array.isArray(article.sections) || article.sections.length === 0) {
      errors.push(`${path}: at least one section is required`)
    } else {
      article.sections.forEach((section, index) => {
        const sectionPath = `${path}.sections[${index}]`
        if (!isNonEmptyString(section.heading)) errors.push(`${sectionPath}: heading required`)
        if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
        } else if (!section.paragraphs.every(isNonEmptyString)) {
          errors.push(`${sectionPath}: paragraphs must be non-empty strings`)
        }
      })
    }
    for (const eventId of article.relatedEvents) {
      if (!eventIds.has(eventId)) errors.push(`${path}: unknown relatedEvents entry "${eventId}"`)
    }
    for (const personId of article.relatedPeople) {
      if (!personIds.has(personId)) errors.push(`${path}: unknown relatedPeople entry "${personId}"`)
    }
    for (const articleId of article.relatedArticles) {
      if (!articleIds.has(articleId)) {
        errors.push(`${path}: unknown relatedArticles entry "${articleId}"`)
      }
    }
    for (const termId of article.relatedTerms) {
      if (!termIds.has(termId)) errors.push(`${path}: unknown relatedTerms entry "${termId}"`)
    }
    if (!Array.isArray(article.sourceIds) || article.sourceIds.length === 0) {
      errors.push(`${path}: at least one sourceId is required`)
    } else {
      for (const sourceId of article.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
  }

  const termHasLessonRefs = (data.glossary as GlossaryTerm[]).some(
    (term) => (term.relatedLessons ?? []).length > 0,
  )
  if (termHasLessonRefs && courses.length === 0) {
    errors.push('glossary: relatedLessons are present but no course data was supplied to validation')
  }

  for (const term of data.glossary as GlossaryTerm[]) {
    const path = `term "${term.id}"`
    if (!ID_PATTERN.test(term.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(term.term)) errors.push(`${path}: term required`)
    if (!isNonEmptyString(term.definition)) errors.push(`${path}: definition required`)
    if (!isNonEmptyString(term.historicalContext)) errors.push(`${path}: historicalContext required`)
    for (const relatedId of term.relatedTerms) {
      if (!termIds.has(relatedId)) errors.push(`${path}: unknown relatedTerms entry "${relatedId}"`)
      if (relatedId === term.id) errors.push(`${path}: relatedTerms must not reference itself`)
    }
    for (const articleId of term.relatedArticles) {
      if (!articleIds.has(articleId)) {
        errors.push(`${path}: unknown relatedArticles entry "${articleId}"`)
      }
    }
    if (!Array.isArray(term.sourceIds) || term.sourceIds.length === 0) {
      errors.push(`${path}: at least one sourceId is required`)
    } else {
      for (const sourceId of term.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
    if (term.relatedLessons !== undefined) {
      if (!Array.isArray(term.relatedLessons)) {
        errors.push(`${path}: relatedLessons must be an array`)
      } else {
        const seenLessons = new Set<string>()
        for (const ref of term.relatedLessons) {
          const label = `${ref.course}/${ref.lessonId}`
          if (seenLessons.has(label)) {
            errors.push(`${path}: duplicate relatedLessons entry "${label}"`)
          }
          seenLessons.add(label)
          if (courses.length === 0) continue
          const course = courses.find((entry) => entry.id === ref.course)
          if (!course) {
            errors.push(`${path}: unknown relatedLessons course "${ref.course}"`)
            continue
          }
          const lesson = course.lessons.find((entry) => entry.id === ref.lessonId)
          if (!lesson) {
            errors.push(`${path}: unknown relatedLessons lesson "${ref.lessonId}" in ${course.id}`)
            continue
          }
          if (!lesson.terms.includes(term.id)) {
            errors.push(`${path}: relatedLessons points to "${label}" but that lesson does not use the term`)
          }
        }
      }
    }
  }

  // The other direction: a term that publishes course links must list every
  // lesson that uses it, so the two sides can never drift apart.
  for (const course of courses) {
    for (const lesson of course.lessons) {
      for (const termId of lesson.terms) {
        const term = (data.glossary as GlossaryTerm[]).find((entry) => entry.id === termId)
        if (!term || !Array.isArray(term.relatedLessons) || term.relatedLessons.length === 0) continue
        const documented = term.relatedLessons.some(
          (ref) => ref.course === course.id && ref.lessonId === lesson.id,
        )
        if (!documented) {
          errors.push(
            `term "${termId}": has relatedLessons but ${course.id} lesson "${lesson.id}" is not listed`,
          )
        }
      }
    }
  }

  for (const fact of data.facts as HistoricalFact[]) {
    const path = `fact "${fact.id}"`
    if (!ID_PATTERN.test(fact.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(fact.title)) errors.push(`${path}: title required`)
    if (!isNonEmptyString(fact.content)) errors.push(`${path}: content required`)
    if (fact.relatedPeriod && !periodIds.has(fact.relatedPeriod)) {
      errors.push(`${path}: unknown relatedPeriod "${fact.relatedPeriod}"`)
    }
    for (const eventId of fact.relatedEvents) {
      if (!eventIds.has(eventId)) errors.push(`${path}: unknown relatedEvents entry "${eventId}"`)
    }
    for (const articleId of fact.relatedArticles) {
      if (!articleIds.has(articleId)) {
        errors.push(`${path}: unknown relatedArticles entry "${articleId}"`)
      }
    }
    if (!Array.isArray(fact.sourceIds) || fact.sourceIds.length === 0) {
      errors.push(`${path}: at least one sourceId is required`)
    } else {
      for (const sourceId of fact.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
  }

  for (const image of data.images) {
    const path = `image "${image.id}"`
    if (!ID_PATTERN.test(image.id)) errors.push(`${path}: id must be kebab-case`)
    if (!isNonEmptyString(image.file)) errors.push(`${path}: file required`)
    else if (!image.file.startsWith('/images/')) errors.push(`${path}: file must live under /images/`)
    if (!isNonEmptyString(image.title)) errors.push(`${path}: original title required`)
    if (!isNonEmptyString(image.creator)) errors.push(`${path}: creator required (use "نامشخص" when unknown)`)
    if (!isNonEmptyString(image.license)) errors.push(`${path}: license required`)
    if (!isNonEmptyString(image.alt)) errors.push(`${path}: alt text required`)
    if (!isNonEmptyString(image.caption)) errors.push(`${path}: caption required`)
    if (!isNonEmptyString(image.sourceUrl)) errors.push(`${path}: sourceUrl required`)
    else if (!validateUrl(image.sourceUrl)) errors.push(`${path}: malformed sourceUrl "${image.sourceUrl}"`)
    if (image.licenseUrl && !validateUrl(image.licenseUrl)) {
      errors.push(`${path}: malformed licenseUrl "${image.licenseUrl}"`)
    }
    if (typeof image.licenseVerified !== 'boolean') {
      errors.push(`${path}: licenseVerified must be a boolean`)
    }
    if (image.bytes !== undefined && (typeof image.bytes !== 'number' || image.bytes <= 0)) {
      errors.push(`${path}: bytes must be a positive number when present`)
    }
  }

  const imageFiles = new Set(data.images.map((image) => image.file))
  const imageIds = new Set(data.images.map((image) => image.id))
  if (imageFiles.size !== data.images.length) {
    errors.push('images: more than one entry points to the same file')
  }

  for (const event of data.events) {
    if (event.image && !imageFiles.has(event.image.src)) {
      errors.push(`event "${event.id}": image "${event.image.src}" has no entry in images.json`)
    }
  }
  for (const article of data.articles) {
    if (article.imageId && !imageIds.has(article.imageId)) {
      errors.push(`article "${article.id}": unknown imageId "${article.imageId}"`)
    }
  }

  const eventsWithPeriod = new Set(data.events.map((event) => event.period))
  for (const period of data.periods) {
    if (!eventsWithPeriod.has(period.id)) warnings.push(`period "${period.id}" has no events`)
  }

  const usedSources = new Set<string>([
    ...data.events.flatMap((event) => event.sourceIds),
    ...data.people.flatMap((person) => person.sourceIds),
    ...data.places.flatMap((place) => place.sourceIds),
    ...data.articles.flatMap((article) => article.sourceIds),
    ...data.glossary.flatMap((term) => term.sourceIds),
    ...data.facts.flatMap((fact) => fact.sourceIds),
    ...extraSourceIds,
  ])
  for (const source of data.sources as Source[]) {
    if (!usedSources.has(source.id)) warnings.push(`source "${source.id}" is not referenced anywhere`)
  }

  return { errors, warnings }
}

/**
 * Validates the seven-step course. Kept separate from `validateDatasets`
 * because `steps.json` is loaded lazily with the lesson route.
 */
export function validateSteps(steps: Step[], data: Datasets): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!Array.isArray(steps) || steps.length === 0) {
    errors.push('dataset "steps" is empty or not an array')
    return { errors, warnings }
  }

  const termIds = new Set(data.glossary.map((term) => term.id))
  const eventIds = new Set(data.events.map((event) => event.id))
  const articleIds = new Set(data.articles.map((article) => article.id))
  const sourceIds = new Set(data.sources.map((source) => source.id))
  const orders = new Set<number>()

  for (const step of steps) {
    const path = `step "${step.id}"`
    if (!ID_PATTERN.test(step.id)) errors.push(`${path}: id must be kebab-case`)
    if (!Number.isInteger(step.order) || step.order < 1) {
      errors.push(`${path}: order must be a positive integer`)
    } else if (orders.has(step.order)) {
      errors.push(`${path}: duplicate order ${step.order}`)
    } else {
      orders.add(step.order)
    }
    if (!isNonEmptyString(step.title)) errors.push(`${path}: title required`)
    if (!isNonEmptyString(step.subtitle)) errors.push(`${path}: subtitle required`)
    if (!isNonEmptyString(step.intro)) errors.push(`${path}: intro required`)
    if (!Number.isFinite(step.durationMinutes) || step.durationMinutes < 1) {
      errors.push(`${path}: durationMinutes must be a positive number`)
    }
    if (!Array.isArray(step.objectives) || step.objectives.length < 2) {
      errors.push(`${path}: at least two learning objectives are required`)
    } else if (!step.objectives.every(isNonEmptyString)) {
      errors.push(`${path}: objectives must be non-empty strings`)
    }
    if (!Array.isArray(step.takeaways) || step.takeaways.length === 0) {
      errors.push(`${path}: at least one takeaway is required`)
    } else if (!step.takeaways.every(isNonEmptyString)) {
      errors.push(`${path}: takeaways must be non-empty strings`)
    }
    if (!Array.isArray(step.sections) || step.sections.length === 0) {
      errors.push(`${path}: at least one section is required`)
    } else {
      step.sections.forEach((section, index) => {
        const sectionPath = `${path}.sections[${index}]`
        if (!isNonEmptyString(section.heading)) errors.push(`${sectionPath}: heading required`)
        if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
        } else if (!section.paragraphs.every(isNonEmptyString)) {
          errors.push(`${sectionPath}: paragraphs must be non-empty strings`)
        }
      })
    }
    if (!Array.isArray(step.chronology) || step.chronology.length === 0) {
      errors.push(`${path}: at least one chronology entry is required`)
    } else {
      step.chronology.forEach((entry, index) => {
        if (!isNonEmptyString(entry.date) || !isNonEmptyString(entry.label)) {
          errors.push(`${path}.chronology[${index}]: date and label are required`)
        }
      })
    }
    for (const termId of step.terms) {
      if (!termIds.has(termId)) errors.push(`${path}: unknown term "${termId}"`)
    }
    for (const eventId of step.events) {
      if (!eventIds.has(eventId)) errors.push(`${path}: unknown event "${eventId}"`)
    }
    for (const articleId of step.articles) {
      if (!articleIds.has(articleId)) errors.push(`${path}: unknown article "${articleId}"`)
    }
    if (!Array.isArray(step.sources) || step.sources.length === 0) {
      errors.push(`${path}: at least one source is required`)
    } else {
      for (const sourceId of step.sources) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
  }

  for (let index = 1; index <= steps.length; index += 1) {
    if (!orders.has(index)) warnings.push(`steps: no lesson with order ${index}`)
  }

  return { errors, warnings }
}

const LATIN_LETTER = /[A-Za-z]/

/**
 * Validates the C1 course «تاریخ تشیع در ایران». The course data is loaded
 * lazily with its own routes, so it is checked separately from `validateDatasets`.
 */
/**
 * Validates a multi-lesson course. `label` prefixes every message so the two
 * courses (C1 and C2) stay distinguishable in the validation output.
 */
export function validateCourse(course: Course, data: Datasets, label: string): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!Array.isArray(course.lessons) || course.lessons.length === 0) {
    errors.push(`dataset "${label}" is empty or not an array`)
    return { errors, warnings }
  }
  if (!ID_PATTERN.test(course.id)) errors.push(`${label} "${course.id}": id must be kebab-case`)
  if (!isNonEmptyString(course.title)) errors.push(`${label}: title required`)
  if (!isNonEmptyString(course.introduction)) errors.push(`${label}: introduction required`)
  if (course.lessons.length < 6 || course.lessons.length > 10) {
    warnings.push(`${label}: ${course.lessons.length} lessons is outside the 6–10 target`)
  }

  const termIds = new Set(data.glossary.map((term) => term.id))
  const articleIds = new Set(data.articles.map((article) => article.id))
  const sourceIds = new Set(data.sources.map((source) => source.id))
  const imageIds = new Set(data.images.map((image) => image.id))
  const lessonIds = new Set<string>()
  const orders = new Set<number>()

  for (const lesson of course.lessons) {
    const path = `${label} lesson "${lesson.id}"`
    if (!ID_PATTERN.test(lesson.id)) errors.push(`${path}: id must be kebab-case`)
    if (lessonIds.has(lesson.id)) errors.push(`${path}: duplicate id`)
    lessonIds.add(lesson.id)

    if (!Number.isInteger(lesson.order) || lesson.order < 1) {
      errors.push(`${path}: order must be a positive integer`)
    } else if (orders.has(lesson.order)) {
      errors.push(`${path}: duplicate order ${lesson.order}`)
    } else {
      orders.add(lesson.order)
    }

    for (const field of ['title', 'subtitle', 'period', 'intro'] as const) {
      if (!isNonEmptyString(lesson[field])) errors.push(`${path}: ${field} required`)
      else if (LATIN_LETTER.test(lesson[field])) {
        errors.push(`${path}: ${field} contains Latin letters`)
      }
    }
    if (!Number.isFinite(lesson.durationMinutes) || lesson.durationMinutes < 1) {
      errors.push(`${path}: durationMinutes must be a positive number`)
    }
    if (!Array.isArray(lesson.objectives) || lesson.objectives.length < 2) {
      errors.push(`${path}: at least two learning objectives are required`)
    } else {
      lesson.objectives.forEach((objective, index) => {
        if (!isNonEmptyString(objective)) errors.push(`${path}.objectives[${index}]: required`)
        else if (LATIN_LETTER.test(objective)) {
          errors.push(`${path}.objectives[${index}]: contains Latin letters`)
        }
      })
    }
    if (!Array.isArray(lesson.takeaways) || lesson.takeaways.length === 0) {
      errors.push(`${path}: at least one takeaway is required`)
    } else {
      lesson.takeaways.forEach((takeaway, index) => {
        if (!isNonEmptyString(takeaway)) errors.push(`${path}.takeaways[${index}]: required`)
        else if (LATIN_LETTER.test(takeaway)) {
          errors.push(`${path}.takeaways[${index}]: contains Latin letters`)
        }
      })
    }

    let bodyWords = 0
    if (!Array.isArray(lesson.sections) || lesson.sections.length === 0) {
      errors.push(`${path}: at least one section is required`)
    } else {
      lesson.sections.forEach((section, index) => {
        const sectionPath = `${path}.sections[${index}]`
        if (!isNonEmptyString(section.heading)) errors.push(`${sectionPath}: heading required`)
        else if (LATIN_LETTER.test(section.heading)) {
          errors.push(`${sectionPath}: heading contains Latin letters`)
        }
        if (section.imageId !== undefined && !imageIds.has(section.imageId)) {
          errors.push(`${sectionPath}: unknown imageId "${section.imageId}"`)
        }
        if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
          return
        }
        section.paragraphs.forEach((paragraph, paragraphIndex) => {
          if (!isNonEmptyString(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: required`)
            return
          }
          if (LATIN_LETTER.test(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: contains Latin letters`)
          }
          bodyWords += paragraph.split(/\s+/).filter(Boolean).length
        })
      })
    }
    bodyWords += lesson.intro.split(/\s+/).filter(Boolean).length
    if (bodyWords < 600) warnings.push(`${path}: only ${bodyWords} words of prose`)

    if (!Array.isArray(lesson.chronology) || lesson.chronology.length === 0) {
      errors.push(`${path}: at least one chronology entry is required`)
    } else {
      lesson.chronology.forEach((entry, index) => {
        if (!isNonEmptyString(entry.date) || !isNonEmptyString(entry.label)) {
          errors.push(`${path}.chronology[${index}]: date and label are required`)
        }
      })
    }

    for (const termId of lesson.terms) {
      if (!termIds.has(termId)) errors.push(`${path}: unknown term "${termId}"`)
    }
    for (const articleId of lesson.articles) {
      if (!articleIds.has(articleId)) errors.push(`${path}: unknown article "${articleId}"`)
    }
    if (!Array.isArray(lesson.sources) || lesson.sources.length === 0) {
      errors.push(`${path}: at least one source is required`)
    } else {
      for (const sourceId of lesson.sources) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}: unknown source "${sourceId}"`)
      }
    }
  }

  for (let index = 1; index <= course.lessons.length; index += 1) {
    if (!orders.has(index)) warnings.push(`${label}: no lesson with order ${index}`)
  }
  if (!course.lessons.some((lesson) => lesson.articles.length > 0)) {
    warnings.push(`${label}: no lesson links to an existing article`)
  }

  return { errors, warnings }
}

/** C1 — «تاریخ تشیع در ایران». */
export function validateIranShia(course: Course, data: Datasets): ValidationResult {
  return validateCourse(course, data, 'iranShia')
}

/** C2 — «تاریخ اندیشه مهدویت در ایران». */
export function validateMahdism(course: Course, data: Datasets): ValidationResult {
  return validateCourse(course, data, 'mahdismIran')
}

const HORIZON_AXIS_IDS = ['civilization', 'revolution', 'resistance', 'expectation'] as const
const HORIZON_REFERENCE_CONFIDENCES = ['high', 'medium', 'low'] as const

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

/**
 * Validates «افق مهدوی» (Layer 1): eight analytical articles in four axes.
 * Reference confidence is an internal audit field and is checked for a valid
 * value, never for display.
 */
export function validateHorizon(
  horizon: HorizonData,
  data: Datasets,
  courses: Course[] = [],
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  for (const field of ['label', 'title', 'subtitle', 'thesis', 'introduction'] as const) {
    if (!isNonEmptyString(horizon[field])) errors.push(`horizon: ${field} required`)
  }

  const axisIds = new Set<string>()
  if (!Array.isArray(horizon.axes) || horizon.axes.length !== 4) {
    errors.push('horizon: exactly four axes are required')
  } else {
    const orders = new Set<number>()
    for (const axis of horizon.axes) {
      const path = `horizon axis "${axis.id}"`
      if (!HORIZON_AXIS_IDS.includes(axis.id)) {
        errors.push(`${path}: invalid axis id "${String(axis.id)}"`)
      }
      if (axisIds.has(axis.id)) errors.push(`${path}: duplicate axis id`)
      axisIds.add(axis.id)
      if (!Number.isInteger(axis.order) || axis.order < 1) {
        errors.push(`${path}: order must be a positive integer`)
      } else if (orders.has(axis.order)) {
        errors.push(`${path}: duplicate order ${axis.order}`)
      } else {
        orders.add(axis.order)
      }
      if (!isNonEmptyString(axis.title)) errors.push(`${path}: title required`)
      if (!isNonEmptyString(axis.description)) errors.push(`${path}: description required`)
    }
    for (const id of HORIZON_AXIS_IDS) {
      if (!axisIds.has(id)) errors.push(`horizon: missing axis "${id}"`)
    }
  }

  if (!Array.isArray(horizon.objections) || horizon.objections.length < 3 || horizon.objections.length > 4) {
    errors.push('horizon: three or four common objections are required')
  } else {
    horizon.objections.forEach((objection, index) => {
      if (!isNonEmptyString(objection.question)) {
        errors.push(`horizon objection[${index}]: question required`)
      }
      if (!isNonEmptyString(objection.answer)) {
        errors.push(`horizon objection[${index}]: answer required`)
      }
    })
  }

  if (!Array.isArray(horizon.articles) || horizon.articles.length !== 8) {
    errors.push('horizon: exactly eight articles are required')
    if (!Array.isArray(horizon.articles)) return { errors, warnings }
  }

  const articleIds = new Set(data.articles.map((article) => article.id))
  const eventIds = new Set(data.events.map((event) => event.id))
  const seenIds = new Set<string>()
  const seenOrders = new Set<number>()
  const axisUse = new Map<string, number>()

  for (const article of horizon.articles) {
    const path = `horizon article "${article.id}"`
    if (!ID_PATTERN.test(article.id)) errors.push(`${path}: id must be kebab-case`)
    if (seenIds.has(article.id)) errors.push(`${path}: duplicate id`)
    seenIds.add(article.id)

    if (!Number.isInteger(article.order) || article.order < 1) {
      errors.push(`${path}: order must be a positive integer`)
    } else if (seenOrders.has(article.order)) {
      errors.push(`${path}: duplicate order ${article.order}`)
    } else {
      seenOrders.add(article.order)
    }

    if (!axisIds.has(article.axis)) {
      errors.push(`${path}: unknown axis "${String(article.axis)}"`)
    } else {
      axisUse.set(article.axis, (axisUse.get(article.axis) ?? 0) + 1)
    }

    for (const field of ['title', 'summary', 'intro', 'keyIdea', 'closing', 'reflection'] as const) {
      if (!isNonEmptyString(article[field])) {
        errors.push(`${path}: ${field} required`)
      } else if (LATIN_LETTER.test(article[field])) {
        errors.push(`${path}: ${field} contains Latin letters`)
      }
    }

    if (isNonEmptyString(article.intro)) {
      const introWords = wordCount(article.intro)
      if (introWords < 25 || introWords > 40) {
        errors.push(`${path}: intro has ${introWords} words (expected 25–40)`)
      }
    }

    let bodyWords = 0
    if (!Array.isArray(article.sections) || article.sections.length < 2 || article.sections.length > 3) {
      errors.push(`${path}: two or three sections are required`)
    }
    if (Array.isArray(article.sections)) {
      article.sections.forEach((section, index) => {
        const sectionPath = `${path}.sections[${index}]`
        if (!isNonEmptyString(section.heading)) {
          errors.push(`${sectionPath}: heading required`)
        } else if (LATIN_LETTER.test(section.heading)) {
          errors.push(`${sectionPath}: heading contains Latin letters`)
        }
        if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
          return
        }
        section.paragraphs.forEach((paragraph, paragraphIndex) => {
          if (!isNonEmptyString(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: required`)
            return
          }
          if (LATIN_LETTER.test(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: contains Latin letters`)
          }
          bodyWords += wordCount(paragraph)
        })
      })
    }
    if (bodyWords < 300 || bodyWords > 400) {
      errors.push(`${path}: body has ${bodyWords} words (expected 300–400)`)
    }

    if (!Array.isArray(article.references) || article.references.length < 2 || article.references.length > 4) {
      errors.push(`${path}: two to four references are required`)
    } else {
      article.references.forEach((reference, index) => {
        const refPath = `${path}.references[${index}]`
        if (!isNonEmptyString(reference.title)) errors.push(`${refPath}: title required`)
        if (!isNonEmptyString(reference.author)) errors.push(`${refPath}: author required`)
        if (
          reference.publication !== undefined &&
          !isNonEmptyString(reference.publication)
        ) {
          errors.push(`${refPath}: publication must be a non-empty string when present`)
        }
        if (!HORIZON_REFERENCE_CONFIDENCES.includes(reference.confidence)) {
          errors.push(`${refPath}: invalid confidence "${String(reference.confidence)}"`)
        }
      })
    }

    if (article.related) {
      for (const ref of article.related.lessons ?? []) {
        if (!ref || typeof ref !== 'object' || !isNonEmptyString(ref.course) || !isNonEmptyString(ref.lessonId)) {
          errors.push(`${path}: related lesson needs a course and a lessonId`)
          continue
        }
        if (courses.length === 0) continue
        const course = courses.find((entry) => entry.id === ref.course)
        if (!course) {
          errors.push(`${path}: unknown related lesson course "${ref.course}"`)
        } else if (!course.lessons.some((entry) => entry.id === ref.lessonId)) {
          errors.push(`${path}: unknown related lesson "${ref.lessonId}" in ${course.id}`)
        }
      }
      for (const articleId of article.related.articles ?? []) {
        if (!articleIds.has(articleId)) {
          errors.push(`${path}: unknown related article "${articleId}"`)
        }
      }
      for (const eventId of article.related.events ?? []) {
        if (!eventIds.has(eventId)) {
          errors.push(`${path}: unknown related event "${eventId}"`)
        }
      }
    }
  }

  for (let index = 1; index <= horizon.articles.length; index += 1) {
    if (!seenOrders.has(index)) warnings.push(`horizon: no article with order ${index}`)
  }
  for (const id of axisIds) {
    if ((axisUse.get(id) ?? 0) === 0) errors.push(`horizon axis "${id}": no articles assigned`)
  }

  return { errors, warnings }
}

/**
 * Validates «افق مهدوی» Layer 2 («متن اصلی»): one layered text per article,
 * with 4–6 sections, 650–850 Persian words, a 5–8 minute reading time, inline
 * images that resolve to the manifest, and valid extra references.
 */
export function validateHorizonMain(
  horizon: HorizonData,
  layers: HorizonMainLayer[],
  data: Datasets,
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const articleById = new Map(horizon.articles.map((article) => [article.id, article]))
  const imageById = new Map(data.images.map((image) => [image.id, image]))
  const seenLayerIds = new Set<string>()
  const usedImages = new Map<string, string>()

  const list = Array.isArray(layers) ? layers : []
  if (list.length !== horizon.articles.length) {
    errors.push(
      `horizon main: expected ${horizon.articles.length} layers, got ${list.length}`,
    )
  }

  for (const layer of list) {
    const id = isNonEmptyString(layer?.id) ? layer.id : '?'
    const path = `horizon main ${id}`
    if (!isNonEmptyString(layer?.id)) {
      errors.push(`${path}: id required`)
      continue
    }
    if (seenLayerIds.has(layer.id)) errors.push(`${path}: duplicate layer id`)
    seenLayerIds.add(layer.id)
    const article = articleById.get(layer.id)
    if (!article) {
      errors.push(`${path}: unknown article slug`)
      continue
    }

    let words = 0
    if (!isNonEmptyString(layer.intro)) {
      errors.push(`${path}: intro required`)
    } else {
      if (LATIN_LETTER.test(layer.intro)) errors.push(`${path}: intro contains Latin letters`)
      words += wordCount(layer.intro)
      const introWords = wordCount(layer.intro)
      if (introWords < 25 || introWords > 110) {
        errors.push(`${path}: intro has ${introWords} words (expected 25–110)`)
      }
    }

    if (!Array.isArray(layer.sections) || layer.sections.length < 4 || layer.sections.length > 6) {
      errors.push(`${path}: four to six sections are required`)
    }
    if (Array.isArray(layer.sections)) {
      layer.sections.forEach((section, sectionIndex) => {
        const sectionPath = `${path}.sections[${sectionIndex}]`
        if (!isNonEmptyString(section.heading)) {
          errors.push(`${sectionPath}: heading required`)
        } else if (LATIN_LETTER.test(section.heading)) {
          errors.push(`${sectionPath}: heading contains Latin letters`)
        }
        if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
          return
        }
        section.paragraphs.forEach((paragraph, paragraphIndex) => {
          if (!isNonEmptyString(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: required`)
            return
          }
          if (LATIN_LETTER.test(paragraph)) {
            errors.push(`${sectionPath}.paragraphs[${paragraphIndex}]: contains Latin letters`)
          }
          words += wordCount(paragraph)
        })
      })
    }
    if (words < 650 || words > 850) {
      errors.push(`${path}: text has ${words} words (expected 650–850)`)
    }

    const minutes = horizonMainReadingTime(layer)
    if (!Number.isFinite(minutes) || minutes < 5 || minutes > 8) {
      errors.push(`${path}: reading time is ${minutes} minutes (expected 5–8)`)
    }

    if (layer.references !== undefined && !Array.isArray(layer.references)) {
      errors.push(`${path}: references must be an array when present`)
    } else {
      const seenRefs = new Set(article.references.map((reference) => reference.title))
      for (const [refIndex, reference] of (layer.references ?? []).entries()) {
        const refPath = `${path}.references[${refIndex}]`
        if (!isNonEmptyString(reference.title)) {
          errors.push(`${refPath}: title required`)
        } else if (seenRefs.has(reference.title)) {
          errors.push(`${refPath}: duplicate reference title "${reference.title}"`)
        } else {
          seenRefs.add(reference.title)
        }
        if (!isNonEmptyString(reference.author)) errors.push(`${refPath}: author required`)
        if (!HORIZON_REFERENCE_CONFIDENCES.includes(reference.confidence)) {
          errors.push(`${refPath}: invalid confidence "${String(reference.confidence)}"`)
        }
      }
    }

    if (!Array.isArray(layer.images) || layer.images.length < 1 || layer.images.length > 3) {
      errors.push(`${path}: one to three images are required`)
    }
    if (Array.isArray(layer.images)) {
      layer.images.forEach((image, imageIndex) => {
        const imagePath = `${path}.images[${imageIndex}]`
        if (!isNonEmptyString(image?.imageId)) {
          errors.push(`${imagePath}: imageId required`)
          return
        }
        const manifest = imageById.get(image.imageId)
        if (!manifest) {
          errors.push(`${imagePath}: unknown imageId "${image.imageId}"`)
          return
        }
        if (usedImages.has(image.imageId)) {
          errors.push(
            `${imagePath}: image "${image.imageId}" is already used in ${usedImages.get(image.imageId)}`,
          )
        } else {
          usedImages.set(image.imageId, layer.id)
        }
        if (!isNonEmptyString(manifest.alt)) {
          errors.push(`${imagePath}: image "${image.imageId}" needs alt text`)
        }
        if (!isNonEmptyString(manifest.caption) && !isNonEmptyString(image.caption)) {
          errors.push(`${imagePath}: image "${image.imageId}" needs a caption`)
        }
        if (image.caption !== undefined) {
          if (!isNonEmptyString(image.caption)) {
            errors.push(`${imagePath}: caption must be non-empty when present`)
          } else if (LATIN_LETTER.test(image.caption)) {
            errors.push(`${imagePath}: caption contains Latin letters`)
          }
        }
        if (!isNonEmptyString(manifest.creator)) {
          errors.push(`${imagePath}: image "${image.imageId}" needs a creator or source name`)
        }
        if (!isNonEmptyString(manifest.sourceUrl)) {
          errors.push(`${imagePath}: image "${image.imageId}" needs a source link`)
        }
        if (!isNonEmptyString(manifest.license)) {
          errors.push(`${imagePath}: image "${image.imageId}" needs a license field`)
        }
        const section = Array.isArray(layer.sections)
          ? layer.sections[image.section - 1]
          : undefined
        if (!Number.isInteger(image.section) || !section) {
          errors.push(`${imagePath}: section ${String(image.section)} is out of range`)
        } else if (
          !Number.isInteger(image.beforeParagraph) ||
          image.beforeParagraph < 1 ||
          image.beforeParagraph > section.paragraphs.length
        ) {
          errors.push(
            `${imagePath}: beforeParagraph ${String(image.beforeParagraph)} is out of range for section ${image.section}`,
          )
        }
      })
    }
  }

  for (const article of horizon.articles) {
    if (!seenLayerIds.has(article.id)) {
      errors.push(`horizon main: missing layer for article "${article.id}"`)
    }
  }

  if (usedImages.size < 12 || usedImages.size > 16) {
    errors.push(`horizon main: ${usedImages.size} images used (expected 12–16)`)
  }

  return { errors, warnings }
}

const HORIZON_DEEP_CATEGORIES: HorizonDeepSourceCategory[] = [
  'primary',
  'secondary',
  'reference',
  'archival',
]
const HORIZON_DEEP_MARKER = /\{\{([^{}]*)\}\}/g

function deepMarkerIds(text: string): string[] {
  return [...text.matchAll(HORIZON_DEEP_MARKER)].map((match) => match[1])
}

/**
 * Validates «افق مهدوی» Layer 3 («مطالعه عمیق‌تر»): research-oriented studies
 * with core prose of 1,000–1,400 Persian words, 8–12 minutes, 5–7 terms,
 * 5–8 sources, 2+ scholarly perspectives, 3–5 open questions, a three-group
 * guided reading path, and inline citation markers that resolve to stable
 * source ids.
 */
export function validateHorizonDeep(
  horizon: HorizonData,
  layers: HorizonDeepLayer[],
  expectedIds: string[],
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const articleById = new Map(horizon.articles.map((article) => [article.id, article]))
  const expected = new Set(expectedIds)
  const list = Array.isArray(layers) ? layers : []
  const seenLayerIds = new Set<string>()

  const checkParagraph = (
    paragraph: HorizonDeepParagraph,
    path: string,
    sourceIds: Set<string>,
    cited: Set<string>,
  ) => {
    if (!paragraph || typeof paragraph !== 'object' || !isNonEmptyString(paragraph.text)) {
      errors.push(`${path}: text required`)
      return
    }
    const markers = deepMarkerIds(paragraph.text)
    for (const marker of markers) {
      if (!sourceIds.has(marker)) {
        errors.push(`${path}: citation "${marker}" does not resolve to a source id`)
      } else {
        cited.add(marker)
      }
    }
    const plain = stripCitationMarkers(paragraph.text)
    if (LATIN_LETTER.test(plain)) errors.push(`${path}: contains Latin letters`)
    if (/[{}]/.test(plain)) errors.push(`${path}: malformed citation marker`)
    if (!Array.isArray(paragraph.sourceIds)) {
      errors.push(`${path}: sourceIds must be an array`)
      return
    }
    const declared = new Set<string>()
    for (const id of paragraph.sourceIds) {
      if (!isNonEmptyString(id) || !sourceIds.has(id)) {
        errors.push(`${path}: unknown sourceId "${String(id)}"`)
      } else {
        declared.add(id)
      }
    }
    const markerSet = new Set(markers)
    if (markerSet.size !== declared.size || [...markerSet].some((id) => !declared.has(id))) {
      errors.push(`${path}: inline markers and sourceIds must list the same sources`)
    }
  }

  for (const layer of list) {
    const id = isNonEmptyString(layer?.id) ? layer.id : '?'
    const path = `horizon deep ${id}`
    if (!isNonEmptyString(layer?.id)) {
      errors.push(`${path}: id required`)
      continue
    }
    if (seenLayerIds.has(layer.id)) errors.push(`${path}: duplicate layer id`)
    seenLayerIds.add(layer.id)
    if (!articleById.has(layer.id)) {
      errors.push(`${path}: unknown article slug`)
      continue
    }
    if (expectedIds.length > 0 && !expected.has(layer.id)) {
      errors.push(`${path}: layer is not in the targeted article list`)
    }

    for (const field of ['intro', 'centralQuestion', 'scope'] as const) {
      if (!isNonEmptyString(layer[field])) {
        errors.push(`${path}: ${field} required`)
      } else if (LATIN_LETTER.test(layer[field])) {
        errors.push(`${path}: ${field} contains Latin letters`)
      }
    }

    // Sources
    const sources = Array.isArray(layer.sources) ? layer.sources : []
    if (sources.length < 5 || sources.length > 8) {
      errors.push(`${path}: five to eight sources are required (got ${sources.length})`)
    }
    const sourceIds = new Set<string>()
    let primaryCount = 0
    let secondaryCount = 0
    sources.forEach((source, index) => {
      const sourcePath = `${path}.sources[${index}]`
      if (!isNonEmptyString(source?.id)) {
        errors.push(`${sourcePath}: id required`)
        return
      }
      if (!ID_PATTERN.test(source.id)) {
        errors.push(`${sourcePath}: id "${source.id}" must be lowercase latin kebab-case`)
      }
      if (sourceIds.has(source.id)) errors.push(`${sourcePath}: duplicate source id "${source.id}"`)
      sourceIds.add(source.id)
      if (!HORIZON_DEEP_CATEGORIES.includes(source.category)) {
        errors.push(`${sourcePath}: invalid category "${String(source.category)}"`)
      }
      if (source.category === 'primary' || source.category === 'archival') primaryCount += 1
      if (source.category === 'secondary') secondaryCount += 1
      for (const field of ['title', 'author', 'note'] as const) {
        if (!isNonEmptyString(source[field])) {
          errors.push(`${sourcePath}: ${field} required`)
        } else if (LATIN_LETTER.test(source[field])) {
          errors.push(`${sourcePath}: ${field} contains Latin letters`)
        }
      }
      for (const field of ['publication', 'locator'] as const) {
        if (source[field] !== undefined) {
          if (!isNonEmptyString(source[field])) {
            errors.push(`${sourcePath}: ${field} must be non-empty when present`)
          } else if (LATIN_LETTER.test(source[field])) {
            errors.push(`${sourcePath}: ${field} contains Latin letters`)
          }
        }
      }
      if (source.url !== undefined) {
        if (!isNonEmptyString(source.url) || !validateUrl(source.url)) {
          errors.push(`${sourcePath}: url must be a valid http(s) URL`)
        }
      }
    })
    if (primaryCount < 2) {
      errors.push(`${path}: at least two primary sources are required (got ${primaryCount})`)
    }
    if (secondaryCount < 3) {
      errors.push(`${path}: at least three secondary sources are required (got ${secondaryCount})`)
    }

    // Core prose
    const cited = new Set<string>()
    let coreWords = 0
    if (isNonEmptyString(layer.intro)) coreWords += wordCount(layer.intro)
    if (isNonEmptyString(layer.centralQuestion)) coreWords += wordCount(layer.centralQuestion)
    if (isNonEmptyString(layer.scope)) coreWords += wordCount(layer.scope)

    if (!Array.isArray(layer.sections) || layer.sections.length < 2 || layer.sections.length > 6) {
      errors.push(`${path}: two to six sections are required`)
    }
    if (Array.isArray(layer.sections)) {
      const headings = new Set<string>()
      layer.sections.forEach((section, sectionIndex) => {
        const sectionPath = `${path}.sections[${sectionIndex}]`
        if (!isNonEmptyString(section?.heading)) {
          errors.push(`${sectionPath}: heading required`)
        } else {
          if (LATIN_LETTER.test(section.heading)) {
            errors.push(`${sectionPath}: heading contains Latin letters`)
          }
          if (headings.has(section.heading)) {
            errors.push(`${sectionPath}: duplicate heading "${section.heading}"`)
          }
          headings.add(section.heading)
          coreWords += wordCount(section.heading)
        }
        if (!Array.isArray(section?.paragraphs) || section.paragraphs.length === 0) {
          errors.push(`${sectionPath}: at least one paragraph is required`)
          return
        }
        section.paragraphs.forEach((paragraph, paragraphIndex) => {
          const paragraphPath = `${sectionPath}.paragraphs[${paragraphIndex}]`
          checkParagraph(paragraph, paragraphPath, sourceIds, cited)
          if (isNonEmptyString(paragraph?.text)) {
            coreWords += wordCount(stripCitationMarkers(paragraph.text))
          }
        })
      })
    }

    if (!Array.isArray(layer.criticalEvaluation) || layer.criticalEvaluation.length === 0) {
      errors.push(`${path}: criticalEvaluation requires at least one paragraph`)
    } else {
      layer.criticalEvaluation.forEach((paragraph, index) => {
        const paragraphPath = `${path}.criticalEvaluation[${index}]`
        checkParagraph(paragraph, paragraphPath, sourceIds, cited)
        if (isNonEmptyString(paragraph?.text)) {
          coreWords += wordCount(stripCitationMarkers(paragraph.text))
        }
      })
    }

    if (coreWords < 1000 || coreWords > 1400) {
      errors.push(`${path}: core prose has ${coreWords} words (expected 1,000–1,400)`)
    }

    const minutes = horizonDeepReadingTime(layer)
    if (!Number.isFinite(minutes) || minutes < 8 || minutes > 12) {
      errors.push(`${path}: reading time is ${minutes} minutes (expected 8–12)`)
    }

    // Terms
    const terms = Array.isArray(layer.terms) ? layer.terms : []
    if (terms.length < 5 || terms.length > 7) {
      errors.push(`${path}: five to seven terms are required (got ${terms.length})`)
    }
    const seenTerms = new Set<string>()
    terms.forEach((term, index) => {
      const termPath = `${path}.terms[${index}]`
      if (!isNonEmptyString(term?.term)) {
        errors.push(`${termPath}: term required`)
      } else {
        if (LATIN_LETTER.test(term.term)) errors.push(`${termPath}: term contains Latin letters`)
        if (seenTerms.has(term.term)) errors.push(`${termPath}: duplicate term "${term.term}"`)
        seenTerms.add(term.term)
      }
      if (!isNonEmptyString(term?.original)) {
        errors.push(`${termPath}: original form required`)
      }
      for (const field of ['definition', 'usage', 'contrast'] as const) {
        if (!isNonEmptyString(term?.[field])) {
          errors.push(`${termPath}: ${field} required`)
        } else if (LATIN_LETTER.test(term[field])) {
          errors.push(`${termPath}: ${field} contains Latin letters`)
        }
      }
    })

    // Perspectives
    const perspectives = Array.isArray(layer.perspectives) ? layer.perspectives : []
    if (perspectives.length < 2) {
      errors.push(`${path}: at least two scholarly perspectives are required`)
    }
    perspectives.forEach((perspective, index) => {
      const perspectivePath = `${path}.perspectives[${index}]`
      for (const field of ['name', 'argument', 'evidence', 'criticism'] as const) {
        if (!isNonEmptyString(perspective?.[field])) {
          errors.push(`${perspectivePath}: ${field} required`)
        } else if (LATIN_LETTER.test(perspective[field])) {
          errors.push(`${perspectivePath}: ${field} contains Latin letters`)
        }
      }
      if (perspective.label !== undefined) {
        if (!isNonEmptyString(perspective.label)) {
          errors.push(`${perspectivePath}: label must be non-empty when present`)
        } else if (LATIN_LETTER.test(perspective.label)) {
          errors.push(`${perspectivePath}: label contains Latin letters`)
        }
      }
      if (!Array.isArray(perspective?.sourceIds) || perspective.sourceIds.length === 0) {
        errors.push(`${perspectivePath}: at least one sourceId is required`)
      } else {
        for (const id of perspective.sourceIds) {
          if (!sourceIds.has(id)) {
            errors.push(`${perspectivePath}: unknown sourceId "${String(id)}"`)
          } else {
            cited.add(id)
          }
        }
      }
    })

    // Questions
    const questions = Array.isArray(layer.questions) ? layer.questions : []
    if (questions.length < 3 || questions.length > 5) {
      errors.push(`${path}: three to five open research questions are required (got ${questions.length})`)
    }
    questions.forEach((question, index) => {
      const questionPath = `${path}.questions[${index}]`
      if (!isNonEmptyString(question?.question)) {
        errors.push(`${questionPath}: question required`)
      } else if (LATIN_LETTER.test(question.question)) {
        errors.push(`${questionPath}: question contains Latin letters`)
      }
      if (question?.note !== undefined) {
        if (!isNonEmptyString(question.note)) {
          errors.push(`${questionPath}: note must be non-empty when present`)
        } else if (LATIN_LETTER.test(question.note)) {
          errors.push(`${questionPath}: note contains Latin letters`)
        }
      }
    })

    // Guided reading
    const groups = Array.isArray(layer.guidedReading) ? layer.guidedReading : []
    if (groups.length !== 3) {
      errors.push(`${path}: guidedReading needs exactly three groups (got ${groups.length})`)
    }
    const groupKeys = new Set<string>()
    const guidedSources = new Set<string>()
    groups.forEach((group, index) => {
      const groupPath = `${path}.guidedReading[${index}]`
      if (!['primary', 'secondary', 'reference'].includes(group?.key)) {
        errors.push(`${groupPath}: invalid key "${String(group?.key)}"`)
      } else if (groupKeys.has(group.key)) {
        errors.push(`${groupPath}: duplicate key "${group.key}"`)
      } else {
        groupKeys.add(group.key)
      }
      for (const field of ['heading', 'note'] as const) {
        if (!isNonEmptyString(group?.[field])) {
          errors.push(`${groupPath}: ${field} required`)
        } else if (LATIN_LETTER.test(group[field])) {
          errors.push(`${groupPath}: ${field} contains Latin letters`)
        }
      }
      if (!Array.isArray(group?.sourceIds) || group.sourceIds.length === 0) {
        errors.push(`${groupPath}: at least one sourceId is required`)
      } else {
        for (const id of group.sourceIds) {
          if (!sourceIds.has(id)) {
            errors.push(`${groupPath}: unknown sourceId "${String(id)}"`)
          } else if (guidedSources.has(id)) {
            errors.push(`${groupPath}: source "${id}" is already in an earlier reading group`)
          } else {
            guidedSources.add(id)
          }
        }
      }
    })
    for (const key of ['primary', 'secondary', 'reference']) {
      if (!groupKeys.has(key)) errors.push(`${path}: guidedReading is missing the "${key}" group`)
    }
    for (const id of sourceIds) {
      if (!guidedSources.has(id)) {
        errors.push(`${path}: source "${id}" is not in any guided reading group`)
      }
      if (!cited.has(id)) {
        errors.push(`${path}: source "${id}" is never cited in the study`)
      }
    }
  }

  for (const id of expectedIds) {
    if (!seenLayerIds.has(id)) {
      errors.push(`horizon deep: missing layer for the targeted article "${id}"`)
    }
  }

  return { errors, warnings }
}
