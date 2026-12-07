import { ChevronDown, Search, X } from 'lucide-react'

import { cx } from '../lib/cx'
import { categories, sortedPeriods } from '../data/index'
import type { Confidence, DateReliability } from '../types/common'
import { confidenceLabels, reliabilityLabels } from '../utils/dateUtils'
import { activeFilterCount, type EventFilters } from '../utils/searchUtils'

const reliabilityOptions = Object.keys(reliabilityLabels) as DateReliability[]
const confidenceOptions = Object.keys(confidenceLabels) as Confidence[]

const selectClass =
  'h-11 w-full appearance-none rounded-sm border border-line bg-surface ps-3 pe-8 text-start text-sm text-ink-2 transition-colors hover:border-line-strong'

const labelClass = 'mb-1.5 block text-2xs font-medium text-subtle'

export function Filters({
  filters,
  onChange,
  onReset,
  resultCount,
  totalCount,
}: {
  filters: EventFilters
  onChange: (patch: Partial<EventFilters>) => void
  onReset: () => void
  resultCount: number
  totalCount: number
}) {
  const active = activeFilterCount(filters)

  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <div>
          <label htmlFor="timeline-search" className={labelClass}>
            جست‌وجو در عنوان، متن، افراد و مکان‌ها
          </label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
            <input
              id="timeline-search"
              type="search"
              value={filters.query}
              onChange={(event) => onChange({ query: event.target.value })}
              placeholder="مثلاً «غیبت صغری» یا «حسین بن روح»"
              className="h-11 w-full rounded-sm border border-line bg-surface-2 ps-10 pe-9 text-sm text-ink placeholder:text-subtle"
              autoComplete="off"
            />
            {filters.query !== '' && (
              <button
                type="button"
                onClick={() => onChange({ query: '' })}
                aria-label="پاک کردن جست‌وجو"
                className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="filter-period" className={labelClass}>
            دوره تاریخی
          </label>
          <div className="relative">
            <select
              id="filter-period"
              className={selectClass}
              value={filters.period}
              onChange={(event) => onChange({ period: event.target.value })}
            >
              <option value="all">همه دوره‌ها</option>
              {sortedPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.title}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-category" className={labelClass}>
            دسته‌بندی
          </label>
          <div className="relative">
            <select
              id="filter-category"
              className={selectClass}
              value={filters.category}
              onChange={(event) => onChange({ category: event.target.value })}
            >
              <option value="all">همه دسته‌ها</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-reliability" className={labelClass}>
            اعتبار تاریخ
          </label>
          <div className="relative">
            <select
              id="filter-reliability"
              className={selectClass}
              value={filters.reliability}
              onChange={(event) => onChange({ reliability: event.target.value as DateReliability | 'all' })}
            >
              <option value="all">همه</option>
              {reliabilityOptions.map((value) => (
                <option key={value} value={value}>
                  {reliabilityLabels[value]}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-confidence" className={labelClass}>
            اعتبار تاریخی
          </label>
          <div className="relative">
            <select
              id="filter-confidence"
              className={selectClass}
              value={filters.confidence}
              onChange={(event) => onChange({ confidence: event.target.value as Confidence | 'all' })}
            >
              <option value="all">همه</option>
              {confidenceOptions.map((value) => (
                <option key={value} value={value}>
                  {confidenceLabels[value]}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <p className="text-xs text-muted" aria-live="polite">
          <span className="numeric text-ink-2">{resultCount.toLocaleString('fa-IR')}</span> رویداد از{' '}
          <span className="numeric">{totalCount.toLocaleString('fa-IR')}</span> رویداد نمایش داده می‌شود
        </p>
        <button
          type="button"
          onClick={onReset}
          disabled={active === 0}
          className={cx(
            'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs transition-colors',
            active === 0 ? 'cursor-default text-subtle' : 'text-gold-bright hover:bg-gold-wash',
          )}
        >
          پاک کردن فیلترها
          {active > 0 && (
            <span className="numeric rounded-pill bg-gold-wash px-1.5">
              ({active.toLocaleString('fa-IR')})
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
