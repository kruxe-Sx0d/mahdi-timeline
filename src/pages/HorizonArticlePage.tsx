import { ArrowLeft, ArrowRight, Clock, Link2, RotateCcw, Sparkles } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { Container } from '../components/Container'
import { ContextFigure } from '../components/ContextFigure'
import { HorizonLabel, axisVisuals } from '../components/HorizonCard'
import { articleById, eventById, imageById } from '../data/index'
import {
  horizonArticleById,
  horizonAxisById,
  horizonData,
  sortedHorizonArticles,
} from '../data/horizon'
import { loadHorizonMainLayer } from '../data/horizonMain'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { HorizonArticle, HorizonMainLayer, HorizonReference } from '../types/horizon'
import { formatCount } from '../utils/dateUtils'
import { horizonMainReadingTime, horizonReadingTime } from '../utils/readingTime'
import { NotFound } from './NotFound'

const courses = [iranShiaCourse, mahdismIranCourse]
const lessonBasePaths: Record<string, string> = {
  'iran-shia': '/learn/iran-shia',
  'mahdism-iran': '/learn/mahdism-iran',
}

type HorizonLayerId = 'summary' | 'main'

const layerOptions: { id: HorizonLayerId; label: string }[] = [
  { id: 'summary', label: 'خلاصه و آشنایی' },
  { id: 'main', label: 'متن اصلی' },
]

/** Portrait/poster illustrations that should not be cropped to 16:9. */
const containImageIds = new Set(['punch-rhodes-colossus', 'kitchener-recruitment-poster'])

interface RelatedLink {
  key: string
  to: string
  kind: string
  title: string
  meta?: string
}

/** Resolves the optional cross-links stored on a horizon article. */
function relatedLinks(article: HorizonArticle): RelatedLink[] {
  const links: RelatedLink[] = []

  for (const ref of article.related?.lessons ?? []) {
    const course = courses.find((entry) => entry.id === ref.course)
    const lesson = course?.lessons.find((entry) => entry.id === ref.lessonId)
    const basePath = lessonBasePaths[ref.course]
    if (!course || !lesson || !basePath) continue
    links.push({
      key: `lesson-${ref.course}-${ref.lessonId}`,
      to: `${basePath}/${lesson.id}`,
      kind: 'درس',
      title: lesson.title,
      meta: course.title,
    })
  }

  for (const id of article.related?.articles ?? []) {
    const related = articleById.get(id)
    if (!related) continue
    links.push({
      key: `article-${id}`,
      to: `/learn/${related.id}`,
      kind: 'مقاله آموزشی',
      title: related.title,
    })
  }

  for (const id of article.related?.events ?? []) {
    const event = eventById.get(id)
    if (!event) continue
    links.push({
      key: `event-${id}`,
      to: `/timeline/${event.id}`,
      kind: 'رویداد در گاه‌شمار',
      title: event.title,
    })
  }

  return links
}

export function HorizonArticlePage() {
  const { slug } = useParams()
  const article = slug ? horizonArticleById.get(slug) : undefined
  if (!article) return <NotFound />

  return <HorizonArticleView key={article.id} article={article} />
}

function HorizonArticleView({ article }: { article: HorizonArticle }) {
  useDocumentTitle(`${article.title} | ${horizonData.title}`)

  const [searchParams, setSearchParams] = useSearchParams()
  const layer: HorizonLayerId = searchParams.get('layer') === 'main' ? 'main' : 'summary'
  const [mainState, setMainState] = useState<{
    status: 'idle' | 'ready' | 'error'
    data?: HorizonMainLayer
  }>({ status: 'idle' })
  const tabsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (layer !== 'main' || mainState.status !== 'idle') return
    loadHorizonMainLayer(article.id)
      .then((data) => setMainState(data ? { status: 'ready', data } : { status: 'error' }))
      .catch(() => setMainState({ status: 'error' }))
  }, [layer, article.id, mainState.status])

  const axis = horizonAxisById.get(article.axis)
  if (!axis) return <NotFound />
  const visual = axisVisuals[axis.id]

  const index = sortedHorizonArticles.findIndex((entry) => entry.id === article.id)
  const previous = index > 0 ? sortedHorizonArticles[index - 1] : undefined
  const next =
    index >= 0 && index < sortedHorizonArticles.length - 1
      ? sortedHorizonArticles[index + 1]
      : undefined
  const links = relatedLinks(article)
  const mainLayer = mainState.status === 'ready' ? mainState.data : undefined
  const readingMinutes =
    layer === 'main' ? (mainLayer ? horizonMainReadingTime(mainLayer) : null) : horizonReadingTime(article)
  const layerQuery = layer === 'main' ? '?layer=main' : ''

  const selectLayer = (nextLayer: HorizonLayerId) => {
    if (nextLayer === layer) return
    const nextParams = new URLSearchParams(searchParams)
    if (nextLayer === 'main') nextParams.set('layer', 'main')
    else nextParams.delete('layer')
    setSearchParams(nextParams, { replace: true })
    requestAnimationFrame(() => {
      document.getElementById(`horizon-layer-tab-${nextLayer}`)?.focus({ preventScroll: true })
      const anchor = tabsRef.current
      if (!anchor) return
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const top = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 96)
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
    })
  }

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, tabIndex: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowLeft') nextIndex = (tabIndex + 1) % layerOptions.length
    else if (event.key === 'ArrowRight') {
      nextIndex = (tabIndex - 1 + layerOptions.length) % layerOptions.length
    } else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = layerOptions.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    selectLayer(layerOptions[nextIndex].id)
  }

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <Link to="/" className="hover:text-accent-strong">
          خانه
        </Link>
        <span aria-hidden>/</span>
        <Link to="/horizon" className="hover:text-accent-strong">
          {horizonData.title}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-muted">{axis.title}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_290px]">
        <article>
          <header className="glass relative overflow-hidden rounded-xl px-6 py-8 sm:px-9 sm:py-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -end-16 size-64 rounded-full bg-accent/20 blur-3xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2 text-2xs">
                <HorizonLabel text={horizonData.label} />
                <span className={`rounded-pill border px-2.5 py-1 ${visual.badge}`}>{axis.title}</span>
                {readingMinutes !== null && (
                  <span className="numeric inline-flex items-center gap-1 text-subtle">
                    <Clock className="size-3" aria-hidden />
                    {formatCount(readingMinutes)} دقیقه مطالعه
                  </span>
                )}
              </div>
              <h1 className="mt-4 text-3xl leading-[1.35] font-bold text-ink sm:text-4xl">
                {article.title}
              </h1>
              <p className="mt-2 text-sm text-accent-strong">{article.summary}</p>
              <p className="mt-5 border-s-2 border-accent/50 ps-4 text-base leading-loose text-ink-2">
                {article.intro}
              </p>
            </div>
          </header>

          <div
            id="horizon-layer-tabs"
            ref={tabsRef}
            role="tablist"
            aria-label="لایه‌های مقاله"
            className="glass mt-6 flex w-full rounded-xl p-1 sm:inline-flex sm:w-auto"
          >
            {layerOptions.map((option, tabIndex) => {
              const selected = layer === option.id
              return (
                <button
                  key={option.id}
                  id={`horizon-layer-tab-${option.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="horizon-layer-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectLayer(option.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, tabIndex)}
                  className={
                    selected
                      ? 'flex-1 rounded-lg border border-accent/60 bg-accent-wash px-4 py-2.5 text-sm font-bold text-accent-strong shadow-sm sm:flex-none'
                      : 'flex-1 rounded-lg border border-transparent px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:text-accent-strong sm:flex-none'
                  }
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <div
            id="horizon-layer-panel"
            role="tabpanel"
            aria-labelledby={`horizon-layer-tab-${layer}`}
            tabIndex={0}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {layer === 'summary' ? (
              <SummaryLayer
                article={article}
                links={links}
                previous={previous}
                next={next}
                layerQuery={layerQuery}
              />
            ) : mainLayer ? (
              <MainLayer
                article={article}
                layer={mainLayer}
                links={links}
                previous={previous}
                next={next}
                layerQuery={layerQuery}
                onShowSummary={() => selectLayer('summary')}
              />
            ) : mainState.status === 'error' ? (
              <div className="glass mt-8 rounded-lg p-5 text-sm text-muted">
                <p role="alert">بارگذاری متن اصلی ممکن نشد.</p>
                <button
                  type="button"
                  onClick={() => setMainState({ status: 'idle' })}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-pill border border-accent/40 bg-accent-wash px-3 py-1.5 text-xs font-medium text-accent-strong transition-colors hover:border-accent"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  تلاش دوباره
                </button>
              </div>
            ) : (
              <p role="status" className="glass mt-8 rounded-lg p-5 text-sm text-muted">
                در حال بارگذاری متن اصلی…
              </p>
            )}
          </div>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <nav aria-label="فهرست این مقاله" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">
              {layer === 'main' ? 'در متن اصلی' : 'در این مقاله'}
            </h2>
            {layer === 'main' ? (
              mainLayer ? (
                <ol className="mt-3 flex flex-col gap-2">
                  {mainLayer.sections.map((section, sectionIndex) => (
                    <li key={section.heading} className="text-xs leading-relaxed">
                      <a
                        href={`#horizon-main-section-${sectionIndex + 1}`}
                        className="text-muted transition-colors hover:text-accent-strong"
                      >
                        {section.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-xs text-subtle">در حال بارگذاری…</p>
              )
            ) : (
              <ol className="mt-3 flex flex-col gap-2">
                {article.sections.map((section, sectionIndex) => (
                  <li key={section.heading} className="text-xs leading-relaxed">
                    <a
                      href={`#horizon-section-${sectionIndex + 1}`}
                      className="text-muted transition-colors hover:text-accent-strong"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </nav>

          <nav aria-label={`فهرست مقاله‌های ${horizonData.title}`} className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">{horizonData.label}</h2>
            <p className="mt-1 text-2xs text-subtle">{horizonData.title} · هشت مقاله</p>
            <ol className="mt-3 flex flex-col gap-2">
              {sortedHorizonArticles.map((entry) => (
                <li key={entry.id} className="text-xs leading-relaxed">
                  <Link
                    to={`/horizon/${entry.id}${layerQuery}`}
                    aria-current={entry.id === article.id ? 'page' : undefined}
                    className={
                      entry.id === article.id
                        ? 'font-bold text-accent-strong'
                        : 'text-muted transition-colors hover:text-accent-strong'
                    }
                  >
                    <span className="numeric">{formatCount(entry.order)}.</span> {entry.title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </Container>
  )
}

function KeyIdeaBox({ text }: { text: string }) {
  return (
    <section className="glass mt-9 rounded-xl border-gold-line p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-sm font-bold text-gold-strong">
        <Sparkles className="size-4" aria-hidden />
        ایدهٔ کلیدی
      </h2>
      <p className="mt-2.5 text-base leading-loose font-medium text-ink sm:text-lg">{text}</p>
    </section>
  )
}

function CrossLinks({ links }: { links: RelatedLink[] }) {
  if (links.length === 0) return null
  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <Link2 className="size-4 text-accent" aria-hidden />
        در امتداد همین بحث
      </h2>
      <p className="mt-1 text-xs text-muted">
        پیوند به درس‌ها، مقاله‌ها و رویدادهای تاریخی مرتبط در بخش‌های دیگر سایت.
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {links.map((link) => (
          <li key={link.key}>
            <Link
              to={link.to}
              className="glass group flex items-center justify-between gap-3 rounded-lg px-4 py-3 transition-colors hover:text-accent-strong"
            >
              <span className="min-w-0">
                <span className="block text-2xs text-subtle">{link.kind}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink-2 group-hover:text-accent-strong">
                  {link.title}
                </span>
              </span>
              <ArrowLeft className="size-4 shrink-0 text-subtle" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ReferenceList({
  references,
  note,
}: {
  references: HorizonReference[]
  note: string
}) {
  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="text-lg font-bold text-ink">منابع و مطالعه بیشتر</h2>
      <p className="mt-1 text-xs text-muted">{note}</p>
      <ol className="mt-4 flex flex-col gap-3">
        {references.map((reference) => (
          <li key={reference.title} className="glass rounded-lg px-4 py-3.5">
            <p className="text-sm font-bold text-ink">{reference.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {reference.author}
              {reference.publication ? ` · ${reference.publication}` : ''}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function ArticleNav({
  previous,
  next,
  layerQuery,
}: {
  previous?: HorizonArticle
  next?: HorizonArticle
  layerQuery: string
}) {
  return (
    <nav aria-label="مقاله‌های دیگر" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
      {previous ? (
        <Link
          to={`/horizon/${previous.id}${layerQuery}`}
          className="glass flex flex-col gap-1 rounded-lg p-4 text-sm transition-colors hover:text-accent-strong"
        >
          <span className="flex items-center gap-1 text-2xs text-subtle">
            <ArrowRight className="size-3" aria-hidden /> مقاله پیشین
          </span>
          <span className="font-medium text-ink-2">{previous.title}</span>
        </Link>
      ) : (
        <span aria-hidden />
      )}
      {next && (
        <Link
          to={`/horizon/${next.id}${layerQuery}`}
          className="glass flex flex-col gap-1 rounded-lg p-4 text-sm transition-colors hover:text-accent-strong sm:text-end"
        >
          <span className="flex items-center gap-1 text-2xs text-subtle sm:justify-end">
            مقاله بعدی <ArrowLeft className="size-3" aria-hidden />
          </span>
          <span className="font-medium text-ink-2">{next.title}</span>
        </Link>
      )}
    </nav>
  )
}

function SummaryLayer({
  article,
  links,
  previous,
  next,
  layerQuery,
}: {
  article: HorizonArticle
  links: RelatedLink[]
  previous?: HorizonArticle
  next?: HorizonArticle
  layerQuery: string
}) {
  return (
    <>
      <div className="article-prose mt-9 flex flex-col gap-9">
        {article.sections.map((section, sectionIndex) => (
          <section
            key={section.heading}
            id={`horizon-section-${sectionIndex + 1}`}
            className="scroll-mt-24"
          >
            <h2 className="text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
            <div className="mt-3 flex flex-col gap-3">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <KeyIdeaBox text={article.keyIdea} />

      <div className="article-prose mt-6">
        <p>{article.closing}</p>
      </div>

      <section className="mt-8 rounded-xl border border-accent/40 bg-accent-wash p-5 sm:p-6">
        <h2 className="text-sm font-bold text-accent-strong">بیندیشید</h2>
        <p className="mt-2.5 text-base leading-loose text-ink-2">{article.reflection}</p>
      </section>

      <CrossLinks links={links} />

      <ReferenceList
        references={article.references}
        note="این آثار برای مطالعه بیشتر پیشنهاد شده‌اند و در نوشتن این مقاله از آن‌ها بهره گرفته شده است."
      />

      <ArticleNav previous={previous} next={next} layerQuery={layerQuery} />
    </>
  )
}

function MainLayer({
  article,
  layer: main,
  links,
  previous,
  next,
  layerQuery,
  onShowSummary,
}: {
  article: HorizonArticle
  layer: HorizonMainLayer
  links: RelatedLink[]
  previous?: HorizonArticle
  next?: HorizonArticle
  layerQuery: string
  onShowSummary: () => void
}) {
  const closingIndex = main.sections.length - 1
  const closing = main.sections[closingIndex]
  const body = main.sections.slice(0, closingIndex)
  const references = [...article.references, ...(main.references ?? [])]

  const renderSection = (section: HorizonMainLayer['sections'][number], sectionIndex: number) => {
    const sectionNumber = sectionIndex + 1
    return (
      <section
        key={section.heading}
        id={`horizon-main-section-${sectionNumber}`}
        className="flow-root scroll-mt-24"
      >
        <h2 className="text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
        <div className="mt-3">
          {section.paragraphs.map((paragraph, paragraphIndex) => {
            const figures = main.images.filter(
              (image) =>
                image.section === sectionNumber && image.beforeParagraph === paragraphIndex + 1,
            )
            return (
              <Fragment key={paragraph.slice(0, 40)}>
                {figures.map((figure) => {
                  const image = imageById.get(figure.imageId)
                  if (!image) return null
                  const display = figure.caption ? { ...image, caption: figure.caption } : image
                  return (
                    <ContextFigure
                      key={figure.imageId}
                      image={display}
                      width={1200}
                      height={675}
                      fit={containImageIds.has(figure.imageId) ? 'contain' : 'cover'}
                      className="my-5 lg:float-start lg:mt-1 lg:mb-4 lg:me-7 lg:w-[45%]"
                    />
                  )
                })}
                <p className="mb-3 last:mb-0">{paragraph}</p>
              </Fragment>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <>
      <div className="article-prose mt-8">
        <p className="border-s-2 border-accent/50 ps-4 text-base leading-loose text-ink-2">
          {main.intro}
        </p>
        <button
          type="button"
          onClick={onShowSummary}
          className="mt-4 inline-flex items-center gap-1.5 rounded-pill border border-accent/40 bg-accent-wash px-3 py-1.5 text-xs font-medium text-accent-strong transition-colors hover:border-accent"
        >
          <ArrowRight className="size-3.5" aria-hidden />
          مرور خلاصه و آشنایی
        </button>
      </div>

      <div className="article-prose mt-8 flex flex-col gap-9">
        {body.map((section, sectionIndex) => renderSection(section, sectionIndex))}
      </div>

      <KeyIdeaBox text={article.keyIdea} />

      {closing && (
        <div className="article-prose mt-6">{renderSection(closing, closingIndex)}</div>
      )}

      <CrossLinks links={links} />

      <ReferenceList
        references={references}
        note="همان منابع خلاصه، به‌علاوهٔ منابع تکمیلی این متن."
      />

      <ArticleNav previous={previous} next={next} layerQuery={layerQuery} />
    </>
  )
}
