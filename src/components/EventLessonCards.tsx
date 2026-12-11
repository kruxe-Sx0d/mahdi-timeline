import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'

import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { courseMeta } from '../lib/courseMeta'
import type { Course } from '../types/course'
import type { EventLessonRef } from '../types/event'
import { resolveLessonRefs } from '../utils/courseLinks'

/**
 * Loaded lazily from the event page: the lesson bodies stay in their own
 * chunks, so a timeline event never pulls all course text on first paint.
 */
const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

export default function EventLessonCards({ links }: { links: EventLessonRef[] }) {
  const items = resolveLessonRefs(links, courses)

  if (items.length === 0) return null

  return (
    <ul className="mt-1 grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            className="glass group flex h-full flex-col rounded-lg p-4 transition-colors hover:border-accent/40 hover:bg-surface-2/70"
          >
            <span className="flex items-center gap-1.5 text-2xs text-accent-strong">
              <BookOpen className="size-3.5" aria-hidden />
              {courseMeta[item.courseId].shortTitle}
            </span>
            <span className="mt-2 text-sm leading-relaxed font-medium text-ink group-hover:text-accent-strong">
              درس <span className="numeric">{item.lessonOrder}</span>: {item.lessonTitle}
            </span>
            <span className="mt-2 text-xs leading-relaxed text-subtle">توضیح کامل این رویداد در این درس</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
