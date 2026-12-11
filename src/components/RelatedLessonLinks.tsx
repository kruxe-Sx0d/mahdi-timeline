import { Link } from 'react-router'

import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import type { Course } from '../types/course'
import type { GlossaryLessonRef } from '../types/content'

/**
 * Loaded lazily from `TermCard`: the course data keeps living in its own
 * chunk, so the glossary page never pulls the lesson text on first paint.
 */
const courses: Course[] = [iranShiaCourse, mahdismIranCourse]

const basePaths: Record<string, string> = {
  'iran-shia': '/learn/iran-shia',
  'mahdism-iran': '/learn/mahdism-iran',
}

function resolve(ref: GlossaryLessonRef) {
  const course = courses.find((entry) => entry.id === ref.course)
  const lesson = course?.lessons.find((entry) => entry.id === ref.lessonId)
  if (!course || !lesson) return undefined
  return {
    courseTitle: course.title,
    lessonTitle: lesson.title,
    order: lesson.order,
    to: `${basePaths[course.id]}/${lesson.id}`,
  }
}

export default function RelatedLessonLinks({ links }: { links: GlossaryLessonRef[] }) {
  const items = links.map(resolve).filter((item) => item !== undefined)

  if (items.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      <span className="text-2xs text-subtle">درس‌های مرتبط:</span>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          title={item.courseTitle}
          className="rounded-pill border border-accent/40 bg-accent-wash px-2 py-0.5 text-2xs text-accent-strong transition-colors hover:border-accent/70"
        >
          <span className="numeric">{item.order}.</span> {item.lessonTitle}
        </Link>
      ))}
    </div>
  )
}
