import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { Container } from '../components/Container'
import { EmptyState } from '../components/EmptyState'
import { Filters } from '../components/Filters'
import { PeriodJumpLinks, Timeline, UndatedSection } from '../components/Timeline'
import { TimelineOverview } from '../components/TimelineOverview'
import {
  categoryById,
  chronologicallySortedEvents,
  counts,
  people,
  periodById,
  personById,
  placeById,
  places,
  sortedPeriods,
} from '../data/index'
import { courseIds } from '../lib/courseMeta'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { Confidence, DateReliability } from '../types/common'
import type { CourseId } from '../types/course'
import { eventsWithLessonLinks } from '../utils/courseLinks'
import { confidenceLabels, groupEventsByPeriod, isUndated, reliabilityLabels, sortEvents } from '../utils/dateUtils'
import { buildSearchIndex, filterEvents, type EventFilters } from '../utils/searchUtils'

const reliabilityValues = Object.keys(reliabilityLabels) as DateReliability[]
const confidenceValues = Object.keys(confidenceLabels) as Confidence[]

function sanitizeFilters(searchParams: URLSearchParams): EventFilters {
  const period = searchParams.get('period') ?? 'all'
  const category = searchParams.get('category') ?? 'all'
  const reliability = searchParams.get('reliability') ?? 'all'
  const confidence = searchParams.get('confidence') ?? 'all'
  const course = searchParams.get('course') ?? 'all'
  const person = searchParams.get('person') ?? 'all'
  const place = searchParams.get('place') ?? 'all'

  return {
    query: searchParams.get('q') ?? '',
    period: period !== 'all' && periodById.has(period) ? period : 'all',
    category: category !== 'all' && categoryById.has(category) ? category : 'all',
    course:
      course === 'linked' || (courseIds as readonly string[]).includes(course)
        ? (course as CourseId | 'linked')
        : 'all',
    person: person !== 'all' && personById.has(person) ? person : 'all',
    place: place !== 'all' && placeById.has(place) ? place : 'all',
    reliability:
      reliability !== 'all' && reliabilityValues.includes(reliability as DateReliability)
        ? (reliability as DateReliability)
        : 'all',
    confidence:
      confidence !== 'all' && confidenceValues.includes(confidence as Confidence)
        ? (confidence as Confidence)
        : 'all',
  }
}

export function TimelinePage() {
  useDocumentTitle('گاه‌شمار رویدادها')
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => sanitizeFilters(searchParams), [searchParams])

  const searchIndex = useMemo(
    () =>
      buildSearchIndex(chronologicallySortedEvents, {
        periodTitle: (id) => periodById.get(id)?.title ?? '',
        categoryTitle: (id) => categoryById.get(id)?.title ?? '',
        personText: (id) => {
          const person = people.find((entry) => entry.id === id)
          return person ? `${person.name} ${person.englishName} ${person.alternativeNames.join(' ')}` : ''
        },
        placeText: (id) => places.find((place) => place.id === id)?.name ?? '',
      }),
    [],
  )

  const filtered = useMemo(
    () => filterEvents(chronologicallySortedEvents, filters, searchIndex),
    [filters, searchIndex],
  )
  const groups = useMemo(() => groupEventsByPeriod(filtered, sortedPeriods), [filtered])
  const undated = useMemo(() => sortEvents(filtered.filter(isUndated)), [filtered])

  const updateFilters = (patch: Partial<EventFilters>) => {
    const next = { ...filters, ...patch }
    const params = new URLSearchParams()
    if (next.query.trim() !== '') params.set('q', next.query)
    if (next.period !== 'all') params.set('period', next.period)
    if (next.category !== 'all') params.set('category', next.category)
    if (next.course !== 'all') params.set('course', next.course)
    if (next.person !== 'all') params.set('person', next.person)
    if (next.place !== 'all') params.set('place', next.place)
    if (next.reliability !== 'all') params.set('reliability', next.reliability)
    if (next.confidence !== 'all') params.set('confidence', next.confidence)
    setSearchParams(params, { replace: true })
  }

  const resetFilters = () => setSearchParams(new URLSearchParams(), { replace: true })

  return (
    <Container className="py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">
          گاه‌شمار تعاملی
        </p>
        <h1 className="mt-3 text-3xl leading-snug font-bold text-ink sm:text-4xl">
          رویدادها به ترتیب زمان
        </h1>
        <p className="mt-4 text-base leading-loose text-muted">
          از سده نخست هجری تا پایان دوره عباسی: <span className="numeric text-ink-2">{counts.events.toLocaleString('fa-IR')}</span>{' '}
          رویداد در <span className="numeric text-ink-2">{counts.periods.toLocaleString('fa-IR')}</span> دوره
          تاریخی. این گاه‌شمار داستان شکل‌گیری اندیشه انتظار و تشیع در ایران را در توالی زمانی خود
          نشان می‌دهد. هر رویداد تاریخ هجری و میلادی خود را جداگانه دارد.
        </p>
        <p className="mt-3 text-sm leading-loose text-muted">
          برای شروع، یک دوره را برگزینید یا از کادر جست‌وجو استفاده کنید.{' '}
          <span className="numeric text-ink-2">{eventsWithLessonLinks(chronologicallySortedEvents).length.toLocaleString('fa-IR')}</span>{' '}
          رویداد به درس‌های آموزشی پیوند دارد؛ در هر رویداد می‌بینید کدام درس آن را توضیح می‌دهد، و در هر
          درس می‌بینید کدام رویدادها به آن مربوط‌اند.
        </p>
      </header>

      <div className="mt-8">
        <TimelineOverview />
      </div>

      <div className="mt-6">
        <Filters
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          resultCount={filtered.length}
          totalCount={counts.events}
        />
      </div>

      <div className="mt-6">
        <PeriodJumpLinks groups={groups} />
      </div>

      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState
            title="رویدادی با این فیلترها پیدا نشد"
            description="ممکن است ترکیب جست‌وجو و فیلترها بیش از حد محدود باشد یا واژه جست‌وجو با متن رویدادها هم‌خوان نباشد. فیلترها را پاک کنید و دوباره امتحان کنید."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-sm bg-accent px-4 py-2 text-sm font-medium text-page transition-colors hover:bg-accent-strong"
              >
                پاک کردن فیلترها
              </button>
            }
          />
        ) : (
          <>
            <Timeline groups={groups} />
            <UndatedSection events={undated} />
          </>
        )}
      </div>
    </Container>
  )
}
