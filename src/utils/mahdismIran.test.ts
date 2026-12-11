import { describe, expect, it } from 'vitest'

import { datasets } from '../data/index'
import {
  mahdismIranCourse,
  mahdismIranLessonById,
  sortedMahdismIranLessons,
} from '../data/mahdismIran'
import { validateMahdism } from './dataValidation'

describe('history of Mahdism in Iran course', () => {
  it('keeps lessons in consecutive order with unique ids', () => {
    expect(sortedMahdismIranLessons.length).toBeGreaterThanOrEqual(6)
    expect(sortedMahdismIranLessons.map((lesson) => lesson.order)).toEqual(
      sortedMahdismIranLessons.map((_, index) => index + 1),
    )
    expect(new Set(sortedMahdismIranLessons.map((lesson) => lesson.id)).size).toBe(
      sortedMahdismIranLessons.length,
    )
  })

  it('passes its own validation', () => {
    const result = validateMahdism(mahdismIranCourse, datasets)
    expect(result.errors).toEqual([])
  })

  it('reports unknown cross-references', () => {
    const broken = {
      ...mahdismIranCourse,
      lessons: [
        {
          ...mahdismIranCourse.lessons[0],
          terms: ['missing-term'],
          sources: ['missing-source'],
        },
        ...mahdismIranCourse.lessons.slice(1),
      ],
    }
    const message = validateMahdism(broken, datasets).errors.join('\n')
    expect(message).toContain('missing-term')
    expect(message).toContain('missing-source')
  })

  it('gives every lesson objectives, chronology, takeaways and sources', () => {
    for (const lesson of sortedMahdismIranLessons) {
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(2)
      expect(lesson.chronology.length).toBeGreaterThan(0)
      expect(lesson.takeaways.length).toBeGreaterThan(0)
      expect(lesson.sources.length).toBeGreaterThan(0)
    }
  })

  it('links only to glossary terms that exist', () => {
    const termIds = new Set(datasets.glossary.map((term) => term.id))
    for (const lesson of sortedMahdismIranLessons) {
      for (const termId of lesson.terms) {
        expect(termIds.has(termId)).toBe(true)
      }
    }
  })

  it('resolves lesson ids through the lookup map', () => {
    expect(mahdismIranLessonById.size).toBe(sortedMahdismIranLessons.length)
    expect(mahdismIranLessonById.get('qajar-shaykhism')?.order).toBe(5)
  })
})
