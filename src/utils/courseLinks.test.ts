import { describe, expect, it } from 'vitest'

import { datasets, events } from '../data/index'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import type { Course } from '../types/course'
import type { HistoricalEvent } from '../types/event'
import {
  COURSE_BASE_PATHS,
  eventsForLesson,
  eventsWithLessonLinks,
  lessonRefCount,
  lessonsForEvent,
} from './courseLinks'
import { validateDatasets } from './dataValidation'

const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

function eventWith(id: string): HistoricalEvent {
  const event = datasets.events.find((entry) => entry.id === id)
  if (!event) throw new Error(`missing event ${id}`)
  return event
}

function withEvent(updated: HistoricalEvent): HistoricalEvent[] {
  return datasets.events.map((entry) => (entry.id === updated.id ? updated : entry))
}

describe('event to course lesson links', () => {
  it('passes validation with both courses', () => {
    expect(validateDatasets(datasets, [], courses).errors).toEqual([])
  })

  it('keeps the relationship only on the event records', () => {
    for (const lesson of [...iranShiaCourse.lessons, ...mahdismIranCourse.lessons]) {
      expect(Object.keys(lesson)).not.toContain('events')
    }
    expect(lessonRefCount(events)).toBe(19)
    expect(eventsWithLessonLinks(events)).toHaveLength(19)
  })

  it('resolves a lesson title from the course data', () => {
    const links = lessonsForEvent(eventWith('buyid-baghdad'), courses)
    expect(links).toHaveLength(1)
    expect(links[0]).toMatchObject({
      courseId: 'iran-shia',
      lessonId: 'buyid-period',
      courseTitle: iranShiaCourse.title,
      lessonTitle: 'دوره آل بویه',
      lessonOrder: 4,
      to: '/learn/iran-shia/buyid-period',
    })
  })

  it('derives the reverse direction from the events in chronological order', () => {
    const buyid = eventsForLesson(events, 'iran-shia', 'buyid-period').map((event) => event.id)
    // 334, 352, 413, 436 and 460 AH — oldest first, even though events.json
    // stores these records in a different order.
    expect(buyid).toEqual([
      'buyid-baghdad',
      'ashura-baghdad',
      'mufid-death',
      'murtada-death',
      'tusi-ghayba',
    ])
    const rawOrder = events
      .filter((event) =>
        (event.relatedLessons ?? []).some(
          (ref) => ref.course === 'iran-shia' && ref.lessonId === 'buyid-period',
        ),
      )
      .map((event) => event.id)
    expect(rawOrder).not.toEqual(buyid)

    const mahdism = eventsForLesson(events, 'mahdism-iran', 'mahdism-and-early-expectations')
    expect(mahdism).toHaveLength(10)
  })

  it('orders the C2 reverse list by year as well', () => {
    const mahdism = eventsForLesson(events, 'mahdism-iran', 'mahdism-and-early-expectations')
    const years = mahdism.map((event) => event.dates.sortYear)
    expect(years).toEqual([...years].sort((a, b) => Number(a) - Number(b)))
    expect(years[0]).toBeLessThan(Number(years[years.length - 1]))
  })

  it('drops the reverse link when the event link is removed', () => {
    const event = eventWith('mufid-death')
    const without = { ...event, relatedLessons: [] }
    expect(eventsForLesson(withEvent(without), 'iran-shia', 'buyid-period')).toHaveLength(4)
  })

  it('moves the reverse link when the event link changes', () => {
    const event = eventWith('mufid-death')
    const moved = { ...event, relatedLessons: [{ course: 'iran-shia' as const, lessonId: 'early-shia-communities' }] }
    const next = withEvent(moved)
    expect(eventsForLesson(next, 'iran-shia', 'buyid-period')).toHaveLength(4)
    expect(eventsForLesson(next, 'iran-shia', 'early-shia-communities').map((e) => e.id)).toContain(
      'mufid-death',
    )
  })

  it('keeps only the lesson that teaches each Qom-related event', () => {
    // The lesson link exists only where the lesson text explains the event.
    // al-Kafi's Qom transmission is stated in lesson 2; the other three events
    // are not taught by any lesson and stay unlinked.
    expect(lessonsForEvent(eventWith('kulayni-kafi'), courses).map((link) => link.lessonId)).toEqual([
      'early-shia-communities',
    ])
    for (const id of ['ibn-ruh-qom', 'saduq-kamal', 'saduq-birth']) {
      expect(lessonsForEvent(eventWith(id), courses)).toEqual([])
      expect(eventWith(id).relatedLessons ?? []).toEqual([])
    }

    const lessonTwo = eventsForLesson(events, 'iran-shia', 'early-shia-communities').map((event) => event.id)
    expect(lessonTwo).toContain('kulayni-kafi')
    expect(lessonTwo).not.toContain('askari-surveillance')
  })

  it('resolves several lessons of one course in order', () => {
    const event = {
      ...eventWith('buyid-baghdad'),
      relatedLessons: [
        { course: 'iran-shia' as const, lessonId: 'buyid-period' },
        { course: 'iran-shia' as const, lessonId: 'early-shia-communities' },
      ],
    }
    const links = lessonsForEvent(event, courses)
    expect(links.map((link) => link.lessonId)).toEqual(['buyid-period', 'early-shia-communities'])
    expect(new Set(links.map((link) => link.to)).size).toBe(2)
  })

  it('leaves nothing to show when a stored reference no longer resolves', () => {
    const stale = {
      ...eventWith('buyid-baghdad'),
      relatedLessons: [{ course: 'iran-shia' as const, lessonId: 'lesson-that-was-renamed' }],
    }
    expect(lessonsForEvent(stale, courses)).toEqual([])
    expect(lessonsForEvent({ ...stale, relatedLessons: [] }, courses)).toEqual([])
  })

  it('builds valid routes for every reference', () => {
    for (const event of eventsWithLessonLinks(events)) {
      for (const link of lessonsForEvent(event, courses)) {
        expect(link.to).toBe(`${COURSE_BASE_PATHS[link.courseId]}/${link.lessonId}`)
        expect(link.lessonTitle.length).toBeGreaterThan(0)
      }
    }
  })

  it('rejects an unknown course id', () => {
    const event = eventWith('buyid-baghdad')
    const broken = { ...event, relatedLessons: [{ course: 'missing-course' as never, lessonId: 'buyid-period' }] }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }, [], courses).errors.join('\n')
    expect(message).toContain('unknown relatedLessons course "missing-course"')
  })

  it('rejects an unknown lesson id', () => {
    const event = eventWith('buyid-baghdad')
    const broken = { ...event, relatedLessons: [{ course: 'iran-shia' as const, lessonId: 'missing-lesson' }] }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }, [], courses).errors.join('\n')
    expect(message).toContain('unknown relatedLessons lesson "missing-lesson"')
  })

  it('rejects a duplicate lesson reference on one event', () => {
    const event = eventWith('buyid-baghdad')
    const duplicated = {
      ...event,
      relatedLessons: [
        { course: 'iran-shia' as const, lessonId: 'buyid-period' },
        { course: 'iran-shia' as const, lessonId: 'buyid-period' },
      ],
    }
    const message = validateDatasets({ ...datasets, events: withEvent(duplicated) }, [], courses).errors.join('\n')
    expect(message).toContain('duplicate relatedLessons entry "iran-shia/buyid-period"')
  })

  it('rejects an empty or incomplete reference', () => {
    const event = eventWith('buyid-baghdad')
    const broken = {
      ...event,
      relatedLessons: [{ course: 'iran-shia' as const, lessonId: '' }],
    }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }, [], courses).errors.join('\n')
    expect(message).toContain('needs a course and a lessonId')
  })

  it('rejects a non-array relatedLessons value', () => {
    const event = eventWith('buyid-baghdad')
    const broken = { ...event, relatedLessons: 'iran-shia' as never }
    const message = validateDatasets({ ...datasets, events: withEvent(broken) }, [], courses).errors.join('\n')
    expect(message).toContain('relatedLessons must be an array')
  })
})
