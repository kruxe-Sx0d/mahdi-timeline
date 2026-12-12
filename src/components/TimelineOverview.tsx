import { useMemo } from 'react'
import { Link } from 'react-router'

import { chronologicallySortedEvents, sortedPeriods } from '../data/index'
import { courseIds, courseMeta } from '../lib/courseMeta'
import { eventsWithLessonLinks, lessonRefCount } from '../utils/courseLinks'
import { eventYearRange, formatCount, toPersianDigits } from '../utils/dateUtils'

/** One tint per era, reused by the ribbon above the cards. */
const eraColors = ['var(--chart-2)', 'var(--chart-1)', 'var(--chart-3)', 'var(--chart-5)']
const eraNumerals = ['۱', '۲', '۳', '۴']

const steps = [
  'یک دوره را برگزینید، یا در کادر جست‌وجو نام یک رویداد، شخص یا شهر را بنویسید.',
  'کارت هر رویداد تاریخ، خلاصه و نشان‌های اعتبار تاریخ را نشان می‌دهد.',
  'در صفحه هر رویداد، درس‌هایی را می‌بینید که آن را توضیح می‌دهند.',
]

export function TimelineOverview() {
  const eras = useMemo(
    () =>
      sortedPeriods.map((period) => {
        const periodEvents = chronologicallySortedEvents.filter((event) => event.period === period.id)
        const dated = periodEvents.filter((event) => event.dates.sortYear !== null)
        const milestone = dated.find((event) => event.featured) ?? dated[0]
        return { period, count: periodEvents.length, milestone }
      }),
    [],
  )

  const total = eras.reduce((sum, era) => sum + era.count, 0)
  const years = eventYearRange(chronologicallySortedEvents)
  const linkedEvents = eventsWithLessonLinks(chronologicallySortedEvents).length

  return (
    <section aria-labelledby="overview-heading" className="glass rounded-lg p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-2xs font-medium tracking-[0.16em] text-gold uppercase">یک نگاه کلی</p>
          <h2 id="overview-heading" className="mt-1.5 text-lg font-bold text-ink">
            مسیر تاریخ در چهار پرده
          </h2>
        </div>
        <p className="numeric text-2xs text-subtle">
          {years ? (
            <>
              {formatCount(total)} رویداد از {toPersianDigits(years.first)} تا{' '}
              {toPersianDigits(years.last)} م
            </>
          ) : (
            <>{formatCount(total)} رویداد</>
          )}
        </p>
      </div>

      <div aria-hidden className="mt-4 flex h-2 gap-1">
        {eras.map((era, index) => (
          <span
            key={era.period.id}
            className="rounded-full"
            style={{
              flexGrow: Math.max(era.count, 1),
              background: eraColors[index % eraColors.length],
              opacity: 0.85 - index * 0.08,
            }}
          />
        ))}
      </div>

      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {eras.map(({ period, count, milestone }, index) => (
          <li key={period.id} className="flex">
            <Link
              to={`/timeline?period=${period.id}`}
              className="group relative flex w-full flex-col overflow-hidden rounded-md border border-line/70 bg-surface-2/40 p-4 pt-5 transition duration-200 hover:-translate-y-0.5 hover:border-gold-line/70 hover:bg-surface-2/70 hover:shadow-[0_22px_36px_-28px_rgba(0,0,0,0.9)]"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px] opacity-80 transition group-hover:opacity-100"
                style={{ background: eraColors[index % eraColors.length] }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -top-5 end-0 text-6xl font-black tracking-tighter text-gold/10 select-none transition group-hover:text-gold/20"
              >
                {eraNumerals[index] ?? toPersianDigits(index + 1)}
              </span>

              <p className="numeric text-xs font-medium text-gold-strong">{period.hijriRange}</p>
              <h3 className="mt-2 line-clamp-2 min-h-10 text-sm leading-snug font-bold text-ink">
                {period.title}
              </h3>
              <p className="mt-1.5 text-xs text-subtle">{period.gregorianRange}</p>

              {milestone ? (
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
                  <span className="text-gold">نقطه عطف: </span>
                  {milestone.title}
                </p>
              ) : null}

              <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs">
                <span className="numeric text-ink-2">{formatCount(count)} رویداد</span>
                <span className="text-accent-strong transition group-hover:text-gold">
                  دیدن رویدادها ←
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <h3 className="text-2xs font-medium tracking-[0.12em] text-gold uppercase">
            چگونه این گاه‌شمار را بخوانیم
          </h3>
          <ol className="mt-2 flex flex-col gap-1.5">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-2 text-xs leading-relaxed text-muted">
                <span className="numeric mt-0.5 text-gold-strong">{toPersianDigits(index + 1)}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="text-2xs font-medium tracking-[0.12em] text-gold uppercase">
            پیوند با درس‌ها
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            <span className="numeric text-ink-2">{formatCount(linkedEvents)}</span> رویداد به درس‌های
            آموزشی پیوند دارد؛ در مجموع{' '}
            <span className="numeric text-ink-2">{formatCount(lessonRefCount(chronologicallySortedEvents))}</span>{' '}
            پیوند میان رویداد و درس.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {courseIds.map((id) => (
              <Link
                key={id}
                to={`/timeline?course=${id}`}
                className="rounded-pill border border-line bg-surface px-2.5 py-1 text-2xs text-muted transition-colors hover:border-accent hover:text-accent-strong"
              >
                رویدادهای {courseMeta[id].shortTitle}
              </Link>
            ))}
            <Link
              to="/learn"
              className="rounded-pill border border-accent/40 bg-accent-wash px-2.5 py-1 text-2xs text-accent-strong"
            >
              رفتن به درس‌ها ←
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
