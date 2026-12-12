import { BookOpen, GraduationCap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { courseMeta } from '../lib/courseMeta'
import type { Course } from '../types/course'
import type { EventLessonRef } from '../types/event'
import { resolveLessonRefs, type ResolvedLessonLink } from '../utils/courseLinks'
import { formatCount } from '../utils/dateUtils'

/**
 * Loaded lazily from the event page. The course bodies are imported on demand,
 * one chunk per course, so an event linked only to C1 never downloads C2.
 */
async function loadCourse(courseId: string): Promise<Course | null> {
  if (courseId === 'iran-shia') return (await import('../data/iranShia')).iranShiaCourse
  if (courseId === 'mahdism-iran') return (await import('../data/mahdismIran')).mahdismIranCourse
  return null
}

export default function EventLessonCards({ links }: { links: EventLessonRef[] }) {
  const key = links.map((link) => `${link.course}/${link.lessonId}`).join('|')
  // The result is stored with the reference key it belongs to, so a new set of
  // references never shows the previous list while its courses are loading.
  const [result, setResult] = useState<{ key: string; items: ResolvedLessonLink[] } | null>(null)

  useEffect(() => {
    let active = true
    const courseIds = Array.from(new Set(links.map((link) => link.course)))
    Promise.all(courseIds.map(loadCourse))
      .then((loaded) => {
        if (!active) return
        const courses = loaded.filter((course): course is Course => course !== null)
        setResult({ key, items: resolveLessonRefs(links, courses) })
      })
      .catch(() => {
        // A failed chunk must not break the page: show the rest of the event.
        if (active) setResult({ key, items: [] })
      })
    return () => {
      active = false
    }
  }, [key, links])

  const items = result && result.key === key ? result.items : null

  // Nothing resolved yet: show a short loading line that matches the final text size.
  if (items === null) {
    return <p className="mt-3 text-xs text-subtle">درس‌های مرتبط بارگذاری می‌شود…</p>
  }

  // Every stored reference is stale: render no heading and no empty list.
  if (items.length === 0) return null

  return (
    <>
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <GraduationCap className="size-5 text-accent" aria-hidden />
        این رویداد را بیشتر بشناسید
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-loose text-muted">
        این رویداد در درس‌های زیر توضیح داده می‌شود. برای خواندن زمینه تاریخی و پیامدهای آن، درس را
        باز کنید.
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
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
                درس <span className="numeric">{formatCount(item.lessonOrder)}</span>: {item.lessonTitle}
              </span>
              <span className="mt-2 text-xs leading-relaxed text-subtle">
                توضیح کامل این رویداد در این درس
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
