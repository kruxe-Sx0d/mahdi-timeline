import { describe, expect, it } from 'vitest'

import { datasets } from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import type { Course } from '../types/course'
import type { GlossaryTerm } from '../types/content'
import { validateDatasets } from './dataValidation'

const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

function termWithLinks(id: string): GlossaryTerm {
  const term = datasets.glossary.find((entry) => entry.id === id)
  if (!term) throw new Error(`missing term ${id}`)
  return term
}

function withGlossary(term: GlossaryTerm): GlossaryTerm[] {
  return datasets.glossary.map((entry) => (entry.id === term.id ? term : entry))
}

describe('glossary to course links', () => {
  it('passes validation with both courses', () => {
    expect(validateDatasets(datasets, [], courses).errors).toEqual([])
  })

  it('links the C2 Shaykhism lesson both ways', () => {
    const term = termWithLinks('shaykhiyya')
    expect(term.relatedLessons).toContainEqual({
      course: 'mahdism-iran',
      lessonId: 'qajar-shaykhism',
    })
    const lesson = mahdismIranCourse.lessons.find((entry) => entry.id === 'qajar-shaykhism')
    expect(lesson?.terms).toContain('shaykhiyya')
  })

  it('links the C1 Sarbadar lesson both ways', () => {
    const term = termWithLinks('sarbadaran')
    expect(term.relatedLessons).toContainEqual({ course: 'iran-shia', lessonId: 'seljuq-mongol' })
    const lesson = iranShiaCourse.lessons.find((entry) => entry.id === 'seljuq-mongol')
    expect(lesson?.terms).toContain('sarbadaran')
  })

  it('rejects an unknown course id', () => {
    const term = termWithLinks('rukn-rabi')
    const glossary = withGlossary({
      ...term,
      relatedLessons: [{ course: 'missing-course' as never, lessonId: 'qajar-shaykhism' }],
    })
    const message = validateDatasets({ ...datasets, glossary }, [], courses).errors.join('\n')
    expect(message).toContain('unknown relatedLessons course "missing-course"')
  })

  it('rejects an unknown lesson id', () => {
    const term = termWithLinks('bayan')
    const glossary = withGlossary({
      ...term,
      relatedLessons: [{ course: 'mahdism-iran', lessonId: 'missing-lesson' }],
    })
    const message = validateDatasets({ ...datasets, glossary }, [], courses).errors.join('\n')
    expect(message).toContain('unknown relatedLessons lesson "missing-lesson"')
  })

  it('rejects a link to a lesson that does not use the term', () => {
    const term = termWithLinks('azaliyya')
    const glossary = withGlossary({
      ...term,
      relatedLessons: [{ course: 'mahdism-iran', lessonId: 'qajar-shaykhism' }],
    })
    const message = validateDatasets({ ...datasets, glossary }, [], courses).errors.join('\n')
    expect(message).toContain('does not use the term')
  })

  it('rejects duplicate lesson links', () => {
    const term = termWithLinks('babiyya')
    const glossary = withGlossary({
      ...term,
      relatedLessons: [
        { course: 'mahdism-iran', lessonId: 'bab-claims-and-babi-movement' },
        { course: 'mahdism-iran', lessonId: 'bab-claims-and-babi-movement' },
      ],
    })
    const message = validateDatasets({ ...datasets, glossary }, [], courses).errors.join('\n')
    expect(message).toContain('duplicate relatedLessons entry')
  })

  it('rejects a term that leaves out a lesson using it', () => {
    const term = termWithLinks('bahai-faith')
    const glossary = withGlossary({
      ...term,
      relatedLessons: [{ course: 'mahdism-iran', lessonId: 'babism-to-bahaism' }],
    })
    const message = validateDatasets({ ...datasets, glossary }, [], courses).errors.join('\n')
    expect(message).toContain('lesson "contemporary-mahdism" is not listed')
  })

  it('rejects duplicate glossary ids', () => {
    const duplicated = [...datasets.glossary, datasets.glossary[0]]
    const message = validateDatasets({ ...datasets, glossary: duplicated }, [], courses).errors.join('\n')
    expect(message).toContain(`duplicate id "${datasets.glossary[0].id}" in glossary`)
  })
})
