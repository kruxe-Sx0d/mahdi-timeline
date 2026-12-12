import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cx } from '../lib/cx'
import { courseIds, courseMeta } from '../lib/courseMeta'
import { categories, people, places, sortedPeriods } from '../data/index'
import type { Confidence, DateReliability } from '../types/common'
import type { CourseId } from '../types/course'
import { confidenceLabels, reliabilityLabels } from '../utils/dateUtils'
import { activeFilterCount, type EventFilters } from '../utils/searchUtils'

const reliabilityOptions = Object.keys(reliabilityLabels) as DateReliability[]
const confidenceOptions = Object.keys(confidenceLabels) as Confidence[]

const selectClass =
  'h-11 w-full appearance-none glass rounded-sm ps-3 pe-8 text-start text-sm text-ink-2 transition-colors hover:border-line-strong'

const labelClass = 'mb-1.5 block text-2xs font-medium text-subtle'

const sortedPeople = [...people].sort((a, b) => a.name.localeCompare(b.name, 'fa'))
const sortedPlaces = [...places].sort((a, b) => a.name.localeCompare(b.name, 'fa'))

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <select id={id} className={selectClass} value={value} onChange={(event) => onChange(event.target.value)}>
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
        />
      </div>
    </div>
  )
}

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
  const advancedActive =
    (filters.course !== 'all' ? 1 : 0) +
    (filters.person !== 'all' ? 1 : 0) +
    (filters.place !== 'all' ? 1 : 0) +
    (filters.reliability !== 'all' ? 1 : 0) +
    (filters.confidence !== 'all' ? 1 : 0)

  // Names of the active advanced filters, so a collapsed panel still explains
  // why the timeline shows fewer events.
  const advancedLabels: string[] = []
  if (filters.course !== 'all') {
    advancedLabels.push(
      filters.course === 'linked' ? 'رویدادهای دارای درس' : courseMeta[filters.course].shortTitle,
    )
  }
  if (filters.person !== 'all') {
    advancedLabels.push(people.find((person) => person.id === filters.person)?.name ?? filters.person)
  }
  if (filters.place !== 'all') {
    advancedLabels.push(places.find((place) => place.id === filters.place)?.name ?? filters.place)
  }
  if (filters.reliability !== 'all') advancedLabels.push(reliabilityLabels[filters.reliability])
  if (filters.confidence !== 'all') advancedLabels.push(confidenceLabels[filters.confidence])

  const advancedSignature = [
    filters.course,
    filters.person,
    filters.place,
    filters.reliability,
    filters.confidence,
  ].join('|')
  // A filter arriving from the URL keeps the panel open, so the visitor sees
  // which filter is active. Closing it is remembered for the current filter
  // combination only.
  const [dismissedSignature, setDismissedSignature] = useState<string | null>(null)
  const advancedOpen = advancedActive > 0 && dismissedSignature !== advancedSignature

  return (
    <div className="glass rounded-lg p-4 shadow-card sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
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
              className="h-11 w-full glass rounded-sm ps-10 pe-9 text-sm text-ink placeholder:text-subtle"
              autoComplete="off"
            />
            {filters.query !== '' && (
              <button
                type="button"
                onClick={() => onChange({ query: '' })}
                aria-label="پاک کردن جست‌وجو"
                className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </div>

        <SelectField
          id="filter-period"
          label="دوره تاریخی"
          value={filters.period}
          onChange={(value) => onChange({ period: value })}
        >
          <option value="all">همه دوره‌ها</option>
          {sortedPeriods.map((period) => (
            <option key={period.id} value={period.id}>
              {period.title}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="filter-category"
          label="دسته‌بندی"
          value={filters.category}
          onChange={(value) => onChange({ category: value })}
        >
          <option value="all">همه دسته‌ها</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.title}
            </option>
          ))}
        </SelectField>
      </div>

      <details
        className="mt-4 border-t border-line pt-3"
        open={advancedOpen}
        onToggle={(event) => {
          if (!event.currentTarget.open) setDismissedSignature(advancedSignature)
        }}
      >
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 rounded-sm py-1.5 text-xs font-medium text-accent-strong">
          <SlidersHorizontal className="size-4 shrink-0" aria-hidden />
          جست‌وجوی بیشتر: درس‌ها، افراد، مکان‌ها و اعتبار تاریخ
          {advancedActive > 0 && (
            <span className="numeric rounded-pill bg-accent-wash px-1.5 py-0.5 text-2xs">
              {advancedActive.toLocaleString('fa-IR')}
            </span>
          )}
          {advancedLabels.length > 0 && (
            <span className="text-2xs font-normal text-muted">فیلتر فعال: {advancedLabels.join('، ')}</span>
          )}
        </summary>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            id="filter-course"
            label="درس مرتبط"
            value={filters.course}
            onChange={(value) => onChange({ course: value as CourseId | 'linked' | 'all' })}
          >
            <option value="all">همه رویدادها</option>
            <option value="linked">فقط رویدادهایی که درس دارند</option>
            {courseIds.map((id) => (
              <option key={id} value={id}>
                {courseMeta[id].shortTitle}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="filter-person"
            label="فرد تاریخی"
            value={filters.person}
            onChange={(value) => onChange({ person: value })}
          >
            <option value="all">همه افراد</option>
            {sortedPeople.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="filter-place"
            label="مکان"
            value={filters.place}
            onChange={(value) => onChange({ place: value })}
          >
            <option value="all">همه مکان‌ها</option>
            {sortedPlaces.map((place) => (
              <option key={place.id} value={place.id}>
                {place.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="filter-reliability"
            label="اعتبار تاریخ"
            value={filters.reliability}
            onChange={(value) => onChange({ reliability: value as DateReliability | 'all' })}
          >
            <option value="all">همه</option>
            {reliabilityOptions.map((value) => (
              <option key={value} value={value}>
                {reliabilityLabels[value]}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="filter-confidence"
            label="اعتبار تاریخی"
            value={filters.confidence}
            onChange={(value) => onChange({ confidence: value as Confidence | 'all' })}
          >
            <option value="all">همه</option>
            {confidenceOptions.map((value) => (
              <option key={value} value={value}>
                {confidenceLabels[value]}
              </option>
            ))}
          </SelectField>
        </div>
      </details>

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
            active === 0 ? 'cursor-default text-subtle' : 'text-accent-strong hover:bg-accent-wash',
          )}
        >
          پاک کردن فیلترها
          {active > 0 && (
            <span className="numeric rounded-pill bg-accent-wash px-1.5">
              ({active.toLocaleString('fa-IR')})
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
