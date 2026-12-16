import { describe, expect, it } from 'vitest'

import { horizonData, horizonArticleById, sortedHorizonArticles } from '../data/horizon'
import { datasets } from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { validateHorizon } from './dataValidation'
import { horizonReadingTime } from './readingTime'

const courses = [iranShiaCourse, mahdismIranCourse]

describe('«افق مهدوی» layer one', () => {
  it('passes its own validation', () => {
    const result = validateHorizon(horizonData, datasets, courses)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })

  it('has eight ordered articles across four axes of two', () => {
    expect(horizonData.articles).toHaveLength(8)
    expect(horizonData.axes).toHaveLength(4)
    expect(sortedHorizonArticles.map((article) => article.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(new Set(horizonData.articles.map((article) => article.id)).size).toBe(8)
    for (const axis of horizonData.axes) {
      expect(horizonData.articles.filter((article) => article.axis === axis.id)).toHaveLength(2)
    }
  })

  it('keeps every article inside the agreed shape and length', () => {
    for (const article of horizonData.articles) {
      const introWords = article.intro.split(/\s+/).filter(Boolean).length
      const bodyWords = article.sections
        .flatMap((section) => section.paragraphs)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length
      expect(introWords).toBeGreaterThanOrEqual(25)
      expect(introWords).toBeLessThanOrEqual(40)
      expect(bodyWords).toBeGreaterThanOrEqual(300)
      expect(bodyWords).toBeLessThanOrEqual(400)
      expect(article.sections.length).toBeGreaterThanOrEqual(2)
      expect(article.sections.length).toBeLessThanOrEqual(3)
      expect(article.references.length).toBeGreaterThanOrEqual(2)
      expect(article.references.length).toBeLessThanOrEqual(4)
      expect(horizonReadingTime(article)).toBeGreaterThanOrEqual(2)
      expect(horizonReadingTime(article)).toBeLessThanOrEqual(3)
    }
  })

  it('carries the analytical label and the thesis', () => {
    expect(horizonData.label).toBe('بخش تحلیلی و دیدگاهی')
    expect(horizonData.title).toBe('افق مهدوی')
    expect(horizonData.subtitle).toBe('تمدن، عدالت و مسئولیت اجتماعی')
    expect(horizonData.thesis.length).toBeGreaterThan(20)
  })

  it('offers three or four common objections with answers', () => {
    expect(horizonData.objections.length).toBeGreaterThanOrEqual(3)
    expect(horizonData.objections.length).toBeLessThanOrEqual(4)
    for (const objection of horizonData.objections) {
      expect(objection.question.length).toBeGreaterThan(5)
      expect(objection.answer.length).toBeGreaterThan(20)
    }
  })

  it('resolves every cross-link and reference confidence stays valid', () => {
    const result = validateHorizon(horizonData, datasets, courses)
    expect(result.errors).toEqual([])
    expect(horizonArticleById.size).toBe(8)
    for (const article of horizonData.articles) {
      for (const reference of article.references) {
        expect(['high', 'medium', 'low']).toContain(reference.confidence)
      }
    }
  })

  it('reports broken cross-references, bad axes and wrong lengths', () => {
    const [first, second, ...rest] = horizonData.articles
    const broken = {
      ...horizonData,
      articles: [
        {
          ...first,
          id: second.id,
          axis: 'unknown-axis',
          intro: 'کوتاه',
          sections: [],
          references: [],
          related: {
            lessons: [{ course: 'iran-shia', lessonId: 'missing-lesson' }],
            articles: ['missing-article'],
            events: ['missing-event'],
          },
        },
        second,
        ...rest,
      ],
    }
    const result = validateHorizon(broken as typeof horizonData, datasets, courses)
    const message = result.errors.join('\n')
    expect(message).toContain('duplicate id')
    expect(message).toContain('unknown axis')
    expect(message).toContain('intro has')
    expect(message).toContain('two or three sections')
    expect(message).toContain('two to four references')
    expect(message).toContain('unknown related lesson')
    expect(message).toContain('unknown related article')
    expect(message).toContain('unknown related event')
  })
})
