import { Link } from 'react-router'

import { formatCount } from '../utils/dateUtils'
import type { HistoricalEvent } from '../types/event'
import type { Period } from '../types/period'
import { EventCard } from './EventCard'

export interface TimelineGroupData {
  period: Period
  events: HistoricalEvent[]
}

/** The vertical timeline: one section per historical period, events in order. */
export function Timeline({ groups }: { groups: TimelineGroupData[] }) {
  return (
    <div className="flex flex-col gap-14">
      {groups.map(({ period, events }) => (
        <section key={period.id} id={period.id} aria-labelledby={`heading-${period.id}`} className="scroll-mt-24">
          <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="numeric text-xs tracking-wide text-accent-strong">
                {period.hijriRange} / {period.gregorianRange}
              </p>
              <h2 id={`heading-${period.id}`} className="mt-1.5 text-xl font-bold text-ink sm:text-2xl">
                {period.title}
              </h2>
              <p className="mt-1 font-latin text-xs text-subtle" dir="ltr">
                {period.englishTitle}
              </p>
            </div>
            <p className="text-xs text-muted">
              <span className="numeric">{formatCount(events.length)}</span> رویداد
            </p>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-loose text-muted">{period.summary}</p>

          <div className="mt-6 border-s border-line ps-6">
            <ol className="flex flex-col gap-5">
              {events.map((event, index) => (
                <li key={event.id} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-7 -start-[calc(1.5rem+5px)] size-2.5 rounded-full border-2 border-accent bg-page"
                  />
                  <EventCard event={event} order={index + 1} />
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}
    </div>
  )
}

/** Events whose date could not be reliably established are shown apart. */
export function UndatedSection({ events }: { events: HistoricalEvent[] }) {
  if (events.length === 0) return null
  return (
    <section aria-labelledby="undated-heading" className="mt-16 border-t border-line pt-8">
      <h2 id="undated-heading" className="text-xl font-bold text-ink">
        رویدادهای با تاریخ نامشخص
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-loose text-muted">
        برای این رویدادها سال‌بندی مطمئنی به دست نیامد؛ بنابراین در ترتیب زمانی گاهشمار قرار
        نمی‌گیرند و در پایان فهرست می‌آیند.
      </p>
      <div className="mt-6 flex flex-col gap-5">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}

export function PeriodJumpLinks({ groups }: { groups: TimelineGroupData[] }) {
  return (
    <nav aria-label="پرش به دوره‌ها" className="flex flex-wrap gap-2">
      {groups.map(({ period, events }) => (
        <Link
          key={period.id}
          to={`#${period.id}`}
          className="rounded-pill border border-line bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-accent-strong"
        >
          {period.title}
          <span className="numeric ms-2 text-subtle">{formatCount(events.length)}</span>
        </Link>
      ))}
    </nav>
  )
}
