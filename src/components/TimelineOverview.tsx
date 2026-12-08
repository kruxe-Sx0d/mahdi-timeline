import { useMemo } from 'react'
import { Link } from 'react-router'

import { chronologicallySortedEvents, sortedPeriods } from '../data/index'
import { formatCount, toPersianDigits } from '../utils/dateUtils'

/** One tint per era, reused by the ribbon above the cards. */
const eraColors = ['var(--chart-2)', 'var(--chart-1)', 'var(--chart-3)', 'var(--chart-5)']
const eraNumerals = ['۱', '۲', '۳', '۴']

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
  const firstYear = Math.min(...eras.map((era) => era.period.startYear))
  const lastYear = Math.max(...eras.map((era) => era.period.endYear))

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
          {formatCount(total)} رویداد از {toPersianDigits(firstYear)} تا {toPersianDigits(lastYear)} م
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

              <p className="numeric text-2xs font-medium text-gold-strong">{period.hijriRange}</p>
              <h3 className="mt-2 line-clamp-2 min-h-10 text-sm leading-snug font-bold text-ink">
                {period.title}
              </h3>
              <p className="mt-1.5 text-2xs text-subtle">{period.gregorianRange}</p>

              {milestone ? (
                <p className="mt-3 line-clamp-2 text-2xs leading-relaxed text-muted">
                  <span className="text-gold">نقطه عطف: </span>
                  {milestone.title}
                </p>
              ) : null}

              <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-2xs">
                <span className="numeric text-ink-2">{formatCount(count)} رویداد</span>
                <span className="text-accent-strong transition group-hover:text-gold">
                  دیدن رویدادها ←
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
