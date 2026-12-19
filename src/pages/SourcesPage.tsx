import { BookMarked, FileText, Library, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { Badge } from '../components/Badge'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import {
  SourceItem,
  sourceTypeDescriptions,
  sourceTypeLabels,
  type SourceRelations,
} from '../components/SourceList'
import { articles, counts, glossary, people, places, sources } from '../data/index'
import { sortedHorizonArticles } from '../data/horizon'
import { horizonDeepIds, loadHorizonDeepLayer } from '../data/horizonDeep'
import { horizonMainIds, loadHorizonMainLayer } from '../data/horizonMain'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { HorizonDeepLayer, HorizonDeepSource, HorizonMainLayer, HorizonReference } from '../types/horizon'
import type { SourceType } from '../types/common'
import { formatCount } from '../utils/dateUtils'
import { matchesQuery } from '../utils/searchUtils'

const typeOrder: SourceType[] = ['primary', 'classical', 'academic', 'encyclopedia']

const deepCategoryLabels: Record<HorizonDeepSource['category'], string> = {
  primary: 'منبع اولیه',
  secondary: 'پژوهش ثانویه',
  reference: 'منبع مرجع',
  archival: 'سند آرشیوی',
}

/** Keeps the first record for each title and author pair. */
function uniqueReferences(references: HorizonReference[]): HorizonReference[] {
  const seen = new Set<string>()
  return references.filter((reference) => {
    const key = `${reference.title}|${reference.author}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function SourcesPage() {
  useDocumentTitle('منابع و کتاب‌شناسی')
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [horizonLayers, setHorizonLayers] = useState<{
    main: Record<string, HorizonMainLayer>
    deep: Record<string, HorizonDeepLayer>
    loaded: boolean
  }>({ main: {}, deep: {}, loaded: false })

  useEffect(() => {
    let active = true
    Promise.all([
      Promise.all(horizonMainIds.map((id) => loadHorizonMainLayer(id))),
      Promise.all(horizonDeepIds.map((id) => loadHorizonDeepLayer(id))),
    ]).then(([mainLayers, deepLayers]) => {
      if (!active) return
      const main: Record<string, HorizonMainLayer> = {}
      for (const layer of mainLayers) if (layer) main[layer.id] = layer
      const deep: Record<string, HorizonDeepLayer> = {}
      for (const layer of deepLayers) if (layer) deep[layer.id] = layer
      setHorizonLayers({ main, deep, loaded: true })
    })
    return () => {
      active = false
    }
  }, [])

  const updateQuery = (value: string) => {
    const params = new URLSearchParams()
    if (value.trim() !== '') params.set('q', value)
    setSearchParams(params, { replace: true })
  }

  const sortedSources = useMemo(
    () => [...sources].sort((a, b) => a.title.localeCompare(b.title, 'fa')),
    [],
  )

  const typeCounts = useMemo(() => {
    const result: Record<SourceType, number> = { primary: 0, classical: 0, academic: 0, encyclopedia: 0 }
    for (const source of sources) result[source.type] += 1
    return result
  }, [])

  const relationsBySource = useMemo(() => {
    const map = new Map<string, SourceRelations>()
    const get = (id: string) => {
      let entry = map.get(id)
      if (!entry) {
        entry = { articles: [], lessons: [], terms: [], people: [], places: [] }
        map.set(id, entry)
      }
      return entry
    }

    for (const article of articles) {
      for (const id of article.sourceIds) get(id).articles.push({ id: article.id, title: article.title })
    }
    for (const course of [iranShiaCourse, mahdismIranCourse]) {
      for (const lesson of course.lessons) {
        for (const id of lesson.sources) {
          get(id).lessons.push({ courseId: course.id, id: lesson.id, title: lesson.title })
        }
      }
    }
    for (const term of glossary) {
      for (const id of term.sourceIds) get(id).terms.push({ id: term.id, term: term.term })
    }
    for (const person of people) {
      for (const id of person.sourceIds) get(id).people.push({ id: person.id, name: person.name })
    }
    for (const place of places) {
      for (const id of place.sourceIds) get(id).places.push({ id: place.id, name: place.name })
    }

    return map
  }, [])

  const visibleSources = useMemo(() => {
    if (query.trim() === '') return sortedSources
    return sortedSources.filter((source) =>
      matchesQuery(
        [
          source.title,
          source.author,
          source.publication ?? '',
          source.scope,
          sourceTypeLabels[source.type],
        ].join(' '),
        query,
      ),
    )
  }, [query, sortedSources])

  const primaryAndClassical = typeCounts.primary + typeCounts.classical
  const withLinks = sources.filter((source) => Boolean(source.url)).length
  const deepArticles = sortedHorizonArticles.filter((article) => horizonDeepIds.includes(article.id))

  return (
    <>
      <PageHeader
        eyebrow="کتاب‌شناسی"
        title="منابع و پژوهش‌ها"
        lead={
          <>
            این صفحه کتاب‌شناسی پروژه است: منابع نخستین، آثار کلامی کلاسیک، پژوهش‌های دانشگاهی و
            مدخل‌های دانشنامه‌ای که روایت‌های این مجموعه بر آن‌ها تکیه دارد. برای هر اثر، اطلاعات
            کتاب‌شناختی و پیوند به بخش‌هایی که به آن ارجاع می‌دهند آمده است. ارجاع‌های «افق مهدوی» جدا
            از این فهرست در بخش پایانی صفحه آمده‌اند.
          </>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <Library className="size-4 text-accent" aria-hidden />
              منابع ثبت‌شده
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">{formatCount(counts.sources)}</dd>
          </div>
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <BookMarked className="size-4 text-accent" aria-hidden />
              منابع نخستین و کلاسیک
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">
              {formatCount(primaryAndClassical)}
            </dd>
          </div>
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <FileText className="size-4 text-accent" aria-hidden />
              منابع با نسخه آنلاین
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">{formatCount(withLinks)}</dd>
          </div>
        </dl>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        <div className="glass rounded-lg p-4 sm:p-5">
          <label htmlFor="sources-search" className="mb-1.5 block text-2xs font-medium text-subtle">
            جست‌وجو در کتاب‌شناسی
          </label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
            <input
              id="sources-search"
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="نام اثر، نویسنده یا موضوع"
              autoComplete="off"
              className="h-11 w-full rounded-sm border border-line/70 bg-surface-2/40 ps-10 pe-9 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => updateQuery('')}
                aria-label="پاک کردن جست‌وجو"
                className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-muted" aria-live="polite">
            <span className="numeric text-ink-2">{formatCount(visibleSources.length)}</span> منبع از{' '}
            <span className="numeric">{formatCount(counts.sources)}</span> منبع نمایش داده می‌شود.
          </p>
        </div>

        <nav aria-label="دسته‌های کتاب‌شناسی" className="mt-6 flex flex-wrap gap-2">
          {typeOrder.map((type) => (
            <a
              key={type}
              href={`#source-type-${type}`}
              className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface-2/40 px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/50 hover:text-accent-strong"
            >
              {sourceTypeLabels[type]}
              <span className="numeric text-subtle">{formatCount(typeCounts[type])}</span>
            </a>
          ))}
          <a
            href="#horizon-bibliography"
            className="inline-flex items-center gap-2 rounded-pill border border-gold-line bg-gold-wash px-3 py-1.5 text-xs text-gold-strong transition-colors hover:border-gold"
          >
            کتاب‌نامه «افق مهدوی»
          </a>
        </nav>

        {visibleSources.length === 0 ? (
          <p className="mt-10 text-sm text-muted">
            منبعی با این عبارت پیدا نشد. عبارت کوتاه‌تری امتحان کنید.
          </p>
        ) : (
          <div className="mt-10 flex flex-col gap-12">
            {typeOrder.map((type) => {
              const items = visibleSources.filter((source) => source.type === type)
              if (items.length === 0) return null
              return (
                <section key={type} aria-labelledby={`source-type-${type}`} className="scroll-mt-24">
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <h2 id={`source-type-${type}`} className="text-xl font-bold text-ink">
                        {sourceTypeLabels[type]}
                      </h2>
                      <p className="mt-1 max-w-3xl text-sm leading-loose text-muted">
                        {sourceTypeDescriptions[type]}
                      </p>
                    </div>
                    <p className="numeric text-xs text-subtle">{formatCount(items.length)} منبع</p>
                  </div>
                  <div className="mt-5 grid gap-4 xl:grid-cols-2">
                    {items.map((source) => (
                      <SourceItem
                        key={source.id}
                        source={source}
                        related={relationsBySource.get(source.id)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}

        <section
          id="horizon-bibliography"
          aria-labelledby="horizon-bibliography-title"
          className="mt-16 scroll-mt-24 border-t border-line pt-10"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-gold-strong uppercase">
            بخش تحلیلی و دیدگاهی
          </p>
          <h2 id="horizon-bibliography-title" className="mt-2 text-2xl font-bold text-ink">
            کتاب‌نامه «افق مهدوی»
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-loose text-muted">
            مقاله‌های «افق مهدوی» تحلیلی و دیدگاهی‌اند و ارجاع‌های آن‌ها جدا از کتاب‌شناسی اصلی این صفحه
            آمده است. برخی از این آثار در فهرست بالا هم هستند و برخی تنها در همین بخش ثبت شده‌اند.
          </p>

          <div className="mt-8 flex flex-col gap-10">
            <div>
              <h3 className="text-lg font-bold text-ink">ارجاع‌های «خلاصه و آشنایی» و «متن اصلی»</h3>
              <p className="mt-1 max-w-3xl text-sm leading-loose text-muted">
                ارجاع‌های پایانی هر مقاله، همراه با ارجاع‌های افزوده‌شده در متن اصلی همان مقاله.
              </p>
              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                {sortedHorizonArticles.map((article) => {
                  const references = uniqueReferences([
                    ...article.references,
                    ...(horizonLayers.main[article.id]?.references ?? []),
                  ])
                  return (
                    <article key={article.id} className="glass rounded-lg p-5">
                      <h4 className="text-base leading-snug font-bold text-ink">
                        <Link
                          to={`/horizon/${article.id}`}
                          className="underline-offset-4 hover:text-accent-strong hover:underline"
                        >
                          {article.title}
                        </Link>
                      </h4>
                      <ul className="mt-3 flex flex-col gap-1.5 text-sm leading-relaxed text-muted">
                        {references.map((reference) => (
                          <li key={`${reference.title}|${reference.author}`}>
                            <span className="text-ink-2">{reference.title}</span>
                            <span> — {reference.author}</span>
                            {reference.publication && <span className="text-subtle"> ({reference.publication})</span>}
                          </li>
                        ))}
                      </ul>
                    </article>
                  )
                })}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-ink">کتاب‌نامه «مطالعه عمیق‌تر»</h3>
              <p className="mt-1 max-w-3xl text-sm leading-loose text-muted">
                فهرست منابع چهار مطالعه عمیق «افق مهدوی» (مقاله‌های نخست تا چهارم)، با دسته‌بندی نوع منبع.
              </p>
              {horizonLayers.loaded ? (
                <div className="mt-5 grid gap-4 xl:grid-cols-2">
                  {deepArticles.map((article) => {
                    const layer = horizonLayers.deep[article.id]
                    if (!layer) return null
                    return (
                      <article key={article.id} className="glass rounded-lg p-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <h4 className="text-base leading-snug font-bold text-ink">{article.title}</h4>
                          <Link
                            to={`/horizon/${article.id}?layer=deep`}
                            className="text-xs text-accent-strong underline-offset-4 hover:underline"
                          >
                            مطالعه عمیق‌تر
                          </Link>
                        </div>
                        <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed">
                          {layer.sources.map((source) => (
                            <li key={source.id}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-ink-2">{source.title}</span>
                                <Badge tone="neutral">{deepCategoryLabels[source.category]}</Badge>
                              </div>
                              <p className="mt-0.5 text-xs text-muted">
                                {source.author}
                                {source.publication && ` — ${source.publication}`}
                              </p>
                              {source.url && (
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-1 inline-block text-xs text-accent-strong underline-offset-4 hover:underline"
                                  dir="ltr"
                                >
                                  {new URL(source.url).hostname}
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-5 text-sm text-muted" aria-live="polite">
                  در حال بارگذاری کتاب‌نامه «مطالعه عمیق‌تر»…
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="glass mt-14 rounded-lg p-6">
          <h2 className="text-lg font-bold text-ink">درباره این کتاب‌شناسی</h2>
          <div className="prose-fa mt-3 space-y-3 text-sm">
            <p>
              این فهرست منابع نخستین، آثار کلامی کلاسیک، پژوهش‌های دانشگاهی و مدخل‌های دانشنامه‌ای را در
              یک جا گرد آورده است. اطلاعات کتاب‌شناختی هر اثر برای شناخت آن و ادامه مطالعه آمده و نشانی
              اینترنتی، در صورت وجود، به متن اصلی راهنمایی می‌کند.
            </p>
            <p>
              برای خواندن متن کامل آثار کلاسیک و بررسی نسخه‌های چاپی، مراجعه به کتابخانه یا نسخه‌های
              معتبر منتشرشده بهترین راه است. این کتاب‌شناسی ابزار ادامه مطالعه است، نه جایگزین آن.
            </p>
            <p>
              ارجاع‌های مقاله‌های «افق مهدوی»، در هر دو لایه اصلی و مطالعه‌های عمیق‌تر، در بخش «کتاب‌نامه
              «افق مهدوی»» آمده است تا با کتاب‌شناسی تاریخی آمیخته نشود.
            </p>
          </div>
        </section>
      </Container>
    </>
  )
}
