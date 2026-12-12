import { courseMeta } from '../lib/courseMeta'
import type { Course, CourseId } from '../types/course'
import type { EventLessonRef, HistoricalEvent } from '../types/event'
import { sortEvents } from './dateUtils'

/**
 * The only authoritative source of event ↔ lesson relationships is the
 * optional `relatedLessons` field on each event in `events.json`.
 * Every lesson page derives its event list from here, so the two directions
 * can never drift apart. Nothing is stored on the lesson records.
 */

export const COURSE_BASE_PATHS: Record<CourseId, string> = {
  'iran-shia': courseMeta['iran-shia'].basePath,
  'mahdism-iran': courseMeta['mahdism-iran'].basePath,
}

export interface ResolvedLessonLink {
  courseId: CourseId
  courseTitle: string
  lessonId: string
  lessonTitle: string
  lessonOrder: number
  /** Route of the lesson page, e.g. `/learn/iran-shia/buyid-period`. */
  to: string
}

/** Every event → lesson reference in dataset order, without duplicates. */
export function allLessonRefs(events: HistoricalEvent[]): EventLessonRef[] {
  const seen = new Set<string>()
  const refs: EventLessonRef[] = []
  for (const event of events) {
    for (const ref of event.relatedLessons ?? []) {
      const key = `${ref.course}/${ref.lessonId}`
      if (seen.has(key)) continue
      seen.add(key)
      refs.push(ref)
    }
  }
  return refs
}

/**
 * Resolves lesson references against the real course data, so titles and
 * order always come from the lesson itself. Unknown references are dropped
 * instead of rendering broken links.
 */
export function resolveLessonRefs(refs: EventLessonRef[], courses: Course[]): ResolvedLessonLink[] {
  const links: ResolvedLessonLink[] = []
  for (const ref of refs) {
    const course = courses.find((entry) => entry.id === ref.course)
    const lesson = course?.lessons.find((entry) => entry.id === ref.lessonId)
    if (!course || !lesson) continue
    const basePath = COURSE_BASE_PATHS[course.id as CourseId]
    if (!basePath) continue
    links.push({
      courseId: course.id as CourseId,
      courseTitle: course.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      lessonOrder: lesson.order,
      to: `${basePath}/${lesson.id}`,
    })
  }
  return links
}

export function lessonsForEvent(event: HistoricalEvent | undefined, courses: Course[]): ResolvedLessonLink[] {
  if (!event) return []
  return resolveLessonRefs(event.relatedLessons ?? [], courses)
}

/**
 * The reverse direction, derived from the event records on every call.
 * Results use the same chronological order as the unified timeline, so a
 * lesson never lists a newer event before an older one.
 */
export function eventsForLesson(
  events: HistoricalEvent[],
  courseId: CourseId,
  lessonId: string,
): HistoricalEvent[] {
  return sortEvents(
    events.filter((event) =>
      (event.relatedLessons ?? []).some((ref) => ref.course === courseId && ref.lessonId === lessonId),
    ),
  )
}

export function lessonRefCount(events: HistoricalEvent[]): number {
  return events.reduce((total, event) => total + (event.relatedLessons ?? []).length, 0)
}

export function eventsWithLessonLinks(events: HistoricalEvent[], courseId?: CourseId): HistoricalEvent[] {
  return events.filter((event) =>
    (event.relatedLessons ?? []).some((ref) => (courseId ? ref.course === courseId : true)),
  )
}
