import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, GraduationCap, MapPin, Users } from 'lucide-react'
import { Suspense, lazy, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { Badge, ConfidenceBadge, ReliabilityBadge } from '../components/Badge'
import { Container } from '../components/Container'
import { EventFigure } from '../components/EventFigure'
import { PersonCard } from '../components/PersonCard'
import { SourceList } from '../components/SourceList'
import {
  articlesForEvent,
  categoryById,
  chronologicallySortedEvents,
  eventById,
  people,
  periodById,
  places,
  sourceById,
  termById,
} from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import {
  confidenceLabels,
  formatDate,
  precisionLabels,
  reliabilityLabels,
} from '../utils/dateUtils'
import { NotFound } from './NotFound'

/** The course chunks load only on event pages that link to a lesson. */
const EventLessonCards = lazy(() => import('../components/EventLessonCards'))

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <div className="prose-fa mt-3">{children}</div>
    </section>
  )
}

export function EventDetail() {
  const { eventId } = useParams()
  const event = eventId ? eventById.get(eventId) : undefined
  useDocumentTitle(event?.title ?? 'رویداد پیدا نشد')

  if (!event) return <NotFound />

  const category = categoryById.get(event.category)
  const period = periodById.get(event.period)
  const relatedPeople = event.relatedPeople
    .map((id) => people.find((person) => person.id === id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person))
  const relatedPlaces = event.relatedLocations
    .map((id) => places.find((place) => place.id === id))
    .filter((place): place is NonNullable<typeof place> => Boolean(place))

  const relatedArticles = articlesForEvent(event.id)
  const relatedTerms = Array.from(
    new Set(relatedArticles.flatMap((article) => article.relatedTerms)),
  )
    .map((id) => termById.get(id))
    .filter((term): term is NonNullable<typeof term> => Boolean(term))

  const index = chronologicallySortedEvents.findIndex((entry) => entry.id === event.id)
  const previous = index > 0 ? chronologicallySortedEvents[index - 1] : undefined
  const next =
    index >= 0 && index < chronologicallySortedEvents.length - 1
      ? chronologicallySortedEvents[index + 1]
      : undefined

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <Link to="/" className="hover:text-accent-strong">
          خانه
        </Link>
        <span aria-hidden>/</span>
        <Link to="/timeline" className="hover:text-accent-strong">
          گاه‌شمار
        </Link>
        <span aria-hidden>/</span>
        <span className="text-muted">{event.title}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article>
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {category && <Badge tone="accent">{category.title}</Badge>}
              {period && (
                <Link
                  to={`/timeline?period=${period.id}`}
                  className="rounded-pill border border-line px-2.5 py-1 text-2xs text-muted transition-colors hover:border-accent hover:text-accent-strong"
                >
                  {period.title}
                </Link>
              )}
              <ReliabilityBadge value={event.dateReliability} />
              <ConfidenceBadge value={event.confidence} />
            </div>

            <h1 className="mt-4 text-3xl leading-[1.35] font-bold text-ink sm:text-4xl">{event.title}</h1>
            {event.englishTitle && (
              <p className="mt-2 font-latin text-sm text-subtle" dir="ltr">
                {event.englishTitle}
              </p>
            )}
            <p className="mt-3 numeric flex flex-wrap items-center gap-2 text-sm text-accent-strong">
              <CalendarDays className="size-4" aria-hidden />
              {formatDate(event.dates)}
            </p>
          </header>

          <p className="mt-6 border-s-2 border-accent ps-4 text-base leading-loose text-ink-2">
            {event.summary}
          </p>

          {event.image && <EventFigure image={event.image} className="mt-6" />}

          <Section title="توضیح تاریخی">
            <p>{event.description}</p>
          </Section>

          {event.historicalContext && (
            <Section title="زمینه تاریخی">
              <p>{event.historicalContext}</p>
            </Section>
          )}

          {event.significance && (
            <Section title="اهمیت تاریخی">
              <p>{event.significance}</p>
            </Section>
          )}

          {event.disputes && event.disputes.length > 0 && (
            <Section title="اختلاف منابع و تفسیرها">
              <ul className="space-y-3">
                {event.disputes.map((dispute) => (
                  <li key={dispute} className="flex gap-3">
                    <span
                      aria-hidden
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-disputed"
                    />
                    <span className="text-sm leading-loose text-ink-2">{dispute}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(event.relatedLessons?.length || relatedTerms.length > 0) && (
            <section className="mt-10 border-t border-line pt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <GraduationCap className="size-5 text-accent" aria-hidden />
                این رویداد را بیشتر بشناسید
              </h2>
              {event.relatedLessons && event.relatedLessons.length > 0 ? (
                <>
                  <p className="mt-2 max-w-2xl text-sm leading-loose text-muted">
                    این رویداد در درس‌های زیر توضیح داده می‌شود. برای خواندن زمینه تاریخی و پیامدهای
                    آن، درس را باز کنید.
                  </p>
                  <Suspense
                    fallback={<p className="mt-3 text-xs text-subtle">درس‌های مرتبط بارگذاری می‌شود…</p>}
                  >
                    <EventLessonCards links={event.relatedLessons} />
                  </Suspense>
                </>
              ) : null}
              {relatedTerms.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-medium text-accent-strong">واژه‌های مرتبط</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {relatedTerms.map((term) => (
                      <Link
                        key={term.id}
                        to={`/glossary#term-${term.id}`}
                        className="rounded-pill border border-line px-2.5 py-1 text-2xs text-muted transition-colors hover:border-accent/50 hover:text-accent-strong"
                      >
                        {term.term}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {relatedPeople.length > 0 && (
            <Section title="افراد مرتبط">
              <div className="mt-1 grid gap-4">
                {relatedPeople.map((person) => (
                  <PersonCard key={person.id} person={person} />
                ))}
              </div>
            </Section>
          )}

          {relatedPlaces.length > 0 && (
            <Section title="مکان‌های مرتبط">
              <ul className="mt-1 grid gap-3 sm:grid-cols-2">
                {relatedPlaces.map((place) => (
                  <li key={place.id} className="glass rounded-lg p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                      <MapPin className="size-4 text-accent" aria-hidden />
                      {place.name}
                      <span className="font-latin text-2xs font-normal text-subtle" dir="ltr">
                        {place.englishName}
                      </span>
                    </h3>
                    <p className="mt-2 text-xs leading-loose text-muted">{place.historicalRelevance}</p>
                    <Link
                      to={`/map?place=${place.id}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-2xs text-accent-strong underline-offset-4 hover:underline"
                    >
                      <MapPin className="size-3.5" aria-hidden />
                      نمایش این مکان روی نقشه
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {relatedArticles.length > 0 && (
            <Section title="برای مطالعه بیشتر">
              <ul className="mt-1 grid gap-2">
                {relatedArticles.map((article) => (
                  <li key={article.id}>
                    <Link
                      to={`/learn/${article.id}`}
                      className="glass group flex items-center justify-between gap-3 rounded-lg px-4 py-3 transition-colors hover:border-accent/40"
                    >
                      <span className="flex items-center gap-2 text-sm text-ink-2 group-hover:text-accent-strong">
                        <BookOpen className="size-4 shrink-0 text-accent" aria-hidden />
                        {article.title}
                      </span>
                      <ArrowLeft className="size-4 shrink-0 text-subtle" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="منابع این رویداد">
            <div className="mt-1">
              <SourceList sourceIds={event.sourceIds} />
            </div>
          </Section>

          <nav aria-label="رویدادهای پیش و پس" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                to={`/timeline/${previous.id}`}
                className="group flex flex-col gap-1 glass rounded-lg p-4 transition-colors hover:border-line-strong"
              >
                <span className="flex items-center gap-1 text-2xs text-subtle">
                  <ArrowRight className="size-3.5" aria-hidden />
                  رویداد پیشین
                </span>
                <span className="text-sm font-medium text-ink group-hover:text-accent-strong">
                  {previous.title}
                </span>
                <span className="numeric text-2xs text-subtle">{formatDate(previous.dates)}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                to={`/timeline/${next.id}`}
                className="group flex flex-col gap-1 glass rounded-lg p-4 text-end transition-colors hover:border-line-strong sm:col-start-2"
              >
                <span className="flex items-center justify-end gap-1 text-2xs text-subtle">
                  رویداد بعدی
                  <ArrowLeft className="size-3.5" aria-hidden />
                </span>
                <span className="text-sm font-medium text-ink group-hover:text-accent-strong">{next.title}</span>
                <span className="numeric text-2xs text-subtle">{formatDate(next.dates)}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <section className="glass rounded-lg p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <CalendarDays className="size-4 text-accent" aria-hidden />
              تاریخ‌گذاری
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <dt className="text-xs text-subtle">هجری قمری</dt>
                <dd className="numeric text-ink-2">{event.dates.hijri ?? '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <dt className="text-xs text-subtle">میلادی</dt>
                <dd className="numeric text-ink-2">{event.dates.gregorian ?? '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <dt className="text-xs text-subtle">دقت تاریخ</dt>
                <dd className="text-xs text-muted">{precisionLabels[event.dates.precision]}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-xs text-subtle">اعتبار تاریخ</dt>
                <dd className="text-xs text-muted">{reliabilityLabels[event.dateReliability]}</dd>
              </div>
            </dl>

            {event.dates.alternatives.length > 0 && (
              <div className="mt-4 border-t border-line pt-3">
                <h3 className="text-xs font-medium text-accent-strong">تاریخ‌های جایگزین در منابع</h3>
                <ul className="mt-2 space-y-2">
                  {event.dates.alternatives.map((alternative) => {
                    const source = alternative.sourceId ? sourceById.get(alternative.sourceId) : undefined
                    return (
                      <li key={alternative.label} className="text-xs leading-relaxed text-muted">
                        <span className="text-ink-2">{alternative.label}</span>
                        <span className="numeric block text-subtle">
                          {[alternative.hijri, alternative.gregorian].filter(Boolean).join(' / ')}
                        </span>
                        {source && <span className="mt-0.5 block text-2xs text-subtle">منبع: {source.title}</span>}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </section>

          <section className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">ارزیابی تاریخی</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <ConfidenceBadge value={event.confidence} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              «اعتبار تاریخی» درباره میزان استناد رویداد در منابع است و با «اعتبار تاریخ» که به دقت
              سال‌بندی می‌پردازد، یکی نیست. ارزیابی این رویداد: {confidenceLabels[event.confidence]}.
            </p>
          </section>

          {relatedPeople.length > 0 && (
            <section className="glass rounded-lg p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <Users className="size-4 text-accent" aria-hidden />
                افراد کلیدی
              </h2>
              <ul className="mt-3 space-y-1.5">
                {relatedPeople.map((person) => (
                  <li key={person.id} className="text-xs text-muted">
                    <span className="text-ink-2">{person.name}</span>
                    <span className="block text-2xs text-subtle">{person.role}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">منابع پیوست</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              این رویداد به <span className="numeric text-ink-2">{event.sourceIds.length.toLocaleString('fa-IR')}</span>{' '}
              منبع ارجاع دارد. جزئیات کتاب‌شناختی در بخش منابع آمده است.
            </p>
            <Link
              to="/sources"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent-strong underline-offset-4 hover:underline"
            >
              کتاب‌شناسی کامل
              <ArrowLeft className="size-3.5" aria-hidden />
            </Link>
          </section>
        </aside>
      </div>
    </Container>
  )
}
