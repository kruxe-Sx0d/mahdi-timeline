import { describe, expect, it } from 'vitest'

import { datasets } from '../data/index'
import { iranShiaCourse, iranShiaLessonById, sortedIranShiaLessons } from '../data/iranShia'
import { validateIranShia } from './dataValidation'

describe('history of Shiʿism in Iran course', () => {
  it('has several lessons with consecutive order', () => {
    expect(sortedIranShiaLessons.length).toBeGreaterThanOrEqual(6)
    expect(sortedIranShiaLessons.map((lesson) => lesson.order)).toEqual(
      sortedIranShiaLessons.map((_, index) => index + 1),
    )
    expect(new Set(sortedIranShiaLessons.map((lesson) => lesson.id)).size).toBe(
      sortedIranShiaLessons.length,
    )
  })

  it('passes its own validation', () => {
    const result = validateIranShia(iranShiaCourse, datasets)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })

  it('reports broken cross-references and duplicate ids', () => {
    const broken = {
      ...iranShiaCourse,
      lessons: [
        {
          ...iranShiaCourse.lessons[0],
          order: iranShiaCourse.lessons[1].order,
          terms: ['missing-term'],
          sources: ['missing-source'],
          articles: ['missing-article'],
          sections: [],
        },
        ...iranShiaCourse.lessons.slice(1),
      ],
    }
    const result = validateIranShia(broken, datasets)
    const message = result.errors.join('\n')
    expect(message).toContain('missing-term')
    expect(message).toContain('missing-source')
    expect(message).toContain('missing-article')
    expect(message).toContain('duplicate order')
  })

  it('every lesson carries objectives, chronology, takeaways, terms and sources', () => {
    for (const lesson of sortedIranShiaLessons) {
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(2)
      expect(lesson.chronology.length).toBeGreaterThan(0)
      expect(lesson.takeaways.length).toBeGreaterThan(0)
      expect(lesson.terms.length).toBeGreaterThan(0)
      expect(lesson.sources.length).toBeGreaterThan(0)
    }
  })

  it('links only to glossary terms that exist', () => {
    const termIds = new Set(datasets.glossary.map((term) => term.id))
    for (const lesson of sortedIranShiaLessons) {
      for (const termId of lesson.terms) {
        expect(termIds.has(termId)).toBe(true)
      }
    }
  })

  it('resolves lesson ids through the lookup map', () => {
    expect(iranShiaLessonById.size).toBe(sortedIranShiaLessons.length)
    expect(iranShiaLessonById.get('safavid-establishment')?.order).toBe(6)
  })
})
