import { ArrowLeft, ArrowRight, Clock, Link2, RotateCcw, Sparkles } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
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
import { loadHorizonDeepLayer, horizonDeepIds } from '../data/horizonDeep'
import { loadHorizonMainLayer } from '../data/horizonMain'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type {
  HorizonArticle,
  HorizonDeepLayer,
  HorizonDeepParagraph,
  HorizonDeepPerspective,
  HorizonDeepQuestion,
  HorizonDeepReadingGroup,
  HorizonDeepSource,
  HorizonDeepTerm,
  HorizonMainLayer,
  HorizonReference,
} from '../types/horizon'
import { formatCount } from '../utils/dateUtils'
import { horizonDeepReadingTime, horizonMainReadingTime, horizonReadingTime } from '../utils/readingTime'
import { NotFound } from './NotFound'

const courses = [iranShiaCourse, mahdismIranCourse]
const lessonBasePaths: Record<string, string> = {
  'iran-shia': '/learn/iran-shia',
  'mahdism-iran': '/learn/mahdism-iran',
}

type HorizonLayerId = 'summary' | 'main' | 'deep'

const layerOptions: { id: HorizonLayerId; label: string }[] = [
  { id: 'summary', label: 'خلاصه و آشنایی' },
  { id: 'main', label: 'متن اصلی' },
  { id: 'deep', label: 'مطالعه عمیق‌تر' },
]

const deepCategoryLabels: Record<HorizonDeepSource['category'], string> = {
  primary: 'منبع اولیه',
  secondary: 'پژوهش ثانویه',
  reference: 'منبع مرجع',
  archival: 'سند آرشیوی',
}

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
  const canDeep = horizonDeepIds.includes(article.id)
  const availableLayers = canDeep ? layerOptions : layerOptions.filter((option) => option.id !== 'deep')
  const requestedLayer = searchParams.get('layer')
  const layer: HorizonLayerId =
    requestedLayer === 'main'
      ? 'main'
      : requestedLayer === 'deep' && canDeep
        ? 'deep'
        : 'summary'
  const [mainState, setMainState] = useState<{
    status: 'idle' | 'ready' | 'error'
    data?: HorizonMainLayer
  }>({ status: 'idle' })
  const [deepState, setDeepState] = useState<{
    status: 'idle' | 'ready' | 'error'
    data?: HorizonDeepLayer
  }>({ status: 'idle' })
  const tabsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (layer !== 'main' || mainState.status !== 'idle') return
    loadHorizonMainLayer(article.id)
      .then((data) => setMainState(data ? { status: 'ready', data } : { status: 'error' }))
      .catch(() => setMainState({ status: 'error' }))
  }, [layer, article.id, mainState.status])

  useEffect(() => {
    if (layer !== 'deep' || deepState.status !== 'idle') return
    loadHorizonDeepLayer(article.id)
      .then((data) => setDeepState(data ? { status: 'ready', data } : { status: 'error' }))
      .catch(() => setDeepState({ status: 'error' }))
  }, [layer, article.id, deepState.status])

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
  const deepLayer = deepState.status === 'ready' ? deepState.data : undefined
  const readingMinutes =
    layer === 'main'
      ? mainLayer
        ? horizonMainReadingTime(mainLayer)
        : null
      : layer === 'deep'
        ? deepLayer
          ? horizonDeepReadingTime(deepLayer)
          : null
        : horizonReadingTime(article)
  const layerQuery = layer === 'summary' ? '' : `?layer=${layer}`

  const selectLayer = (nextLayer: HorizonLayerId) => {
    if (nextLayer === layer) return
    const nextParams = new URLSearchParams(searchParams)
    if (nextLayer === 'main' || nextLayer === 'deep') nextParams.set('layer', nextLayer)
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
    if (event.key === 'ArrowLeft') nextIndex = (tabIndex + 1) % availableLayers.length
    else if (event.key === 'ArrowRight') {
      nextIndex = (tabIndex - 1 + availableLayers.length) % availableLayers.length
    } else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = availableLayers.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    selectLayer(availableLayers[nextIndex].id)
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
            {availableLayers.map((option, tabIndex) => {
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
                      ? 'flex-1 rounded-lg border border-accent/60 bg-accent-wash px-2.5 py-2 text-xs font-bold whitespace-nowrap text-accent-strong shadow-sm sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm'
                      : 'flex-1 rounded-lg border border-transparent px-2.5 py-2 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:text-accent-strong sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm'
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
            ) : layer === 'main' ? (
              mainLayer ? (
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
              )
            ) : deepLayer ? (
              <DeepLayer
                layer={deepLayer}
                links={links}
                previous={previous}
                next={next}
                layerQuery={layerQuery}
                onShowSummary={() => selectLayer('summary')}
              />
            ) : deepState.status === 'error' ? (
              <div className="glass mt-8 rounded-lg p-5 text-sm text-muted">
                <p role="alert">بارگذاری مطالعهٔ عمیق‌تر ممکن نشد.</p>
                <button
                  type="button"
                  onClick={() => setDeepState({ status: 'idle' })}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-pill border border-accent/40 bg-accent-wash px-3 py-1.5 text-xs font-medium text-accent-strong transition-colors hover:border-accent"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  تلاش دوباره
                </button>
              </div>
            ) : (
              <p role="status" className="glass mt-8 rounded-lg p-5 text-sm text-muted">
                در حال بارگذاری مطالعهٔ عمیق‌تر…
              </p>
            )}
          </div>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <nav aria-label="فهرست این مقاله" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">
              {layer === 'summary'
                ? 'در این مقاله'
                : layer === 'main'
                  ? 'در متن اصلی'
                  : 'در این مطالعه'}
            </h2>
            {layer === 'deep' ? (
              deepLayer ? (
                <ol className="mt-3 flex flex-col gap-1.5">
                  {deepLayer.sections.map((section, sectionIndex) => (
                    <li key={section.heading} className="text-xs leading-relaxed">
                      <a
                        href={`#horizon-deep-section-${sectionIndex + 1}`}
                        className="text-muted transition-colors hover:text-accent-strong"
                      >
                        {section.heading}
                      </a>
                    </li>
                  ))}
                  {[
                    ['#horizon-deep-terms', 'اصطلاح‌نامهٔ پژوهش'],
                    ['#horizon-deep-perspectives', 'دیدگاه‌های پژوهشگران'],
                    ['#horizon-deep-critical', 'ارزیابی انتقادی'],
                    ['#horizon-deep-questions', 'پرسش‌های پژوهشی باز'],
                    ['#horizon-deep-guided', 'مسیر مطالعهٔ پیشنهادی'],
                    ['#horizon-deep-bibliography', 'کتاب‌شناسی'],
                  ].map(([href, label]) => (
                    <li key={href} className="text-xs leading-relaxed">
                      <a
                        href={href}
                        className="text-muted transition-colors hover:text-accent-strong"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-xs text-subtle">در حال بارگذاری…</p>
              )
            ) : layer === 'main' ? (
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

/** Renders Layer 3 prose, turning `{{source-id}}` markers into linked citations. */
function CitedText({
  text,
  sourceNumbers,
}: {
  text: string
  sourceNumbers: Map<string, number>
}) {
  const parts: ReactNode[] = []
  const pattern = /\{\{([a-z0-9-]+)\}\}/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index))
    const sourceId = match[1]
    const number = sourceNumbers.get(sourceId)
    parts.push(
      <a
        key={`${sourceId}-${match.index}`}
        href={`#horizon-deep-source-${sourceId}`}
        aria-label={number ? `ارجاع به منبع ${formatCount(number)}` : 'ارجاع به منبع'}
        className="mx-0.5 align-super text-[0.7em] font-bold text-accent-strong no-underline transition-colors hover:text-gold-strong"
      >
        〔{formatCount(number ?? 0)}〕
      </a>,
    )
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex))
  return <>{parts}</>
}

function SourceMarkers({
  sourceIds,
  sourceNumbers,
}: {
  sourceIds: string[]
  sourceNumbers: Map<string, number>
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {sourceIds.map((sourceId) => (
        <a
          key={sourceId}
          href={`#horizon-deep-source-${sourceId}`}
          aria-label={`ارجاع به منبع ${formatCount(sourceNumbers.get(sourceId) ?? 0)}`}
          className="rounded-pill border border-accent/30 bg-accent-wash px-1.5 py-0.5 text-[0.7rem] font-bold text-accent-strong transition-colors hover:border-accent"
        >
          〔{formatCount(sourceNumbers.get(sourceId) ?? 0)}〕
        </a>
      ))}
    </span>
  )
}

function DeepTerms({ terms }: { terms: HorizonDeepTerm[] }) {
  return (
    <section id="horizon-deep-terms" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">اصطلاح‌نامهٔ پژوهش</h2>
      <p className="mt-1 text-xs text-muted">
        هر واژه با صورت اصلی، تعریف، کاربرد آن در این مطالعه و تفاوتش با واژه‌های نزدیک آمده است.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {terms.map((term) => (
          <article key={term.term} className="glass rounded-lg p-4">
            <h3 className="flex flex-wrap items-baseline gap-2 text-base font-bold text-ink">
              {term.term}
              <span className="text-xs font-normal text-subtle" dir="ltr">
                {term.original}
              </span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{term.definition}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              <span className="font-bold text-ink-2">در این مطالعه: </span>
              {term.usage}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              <span className="font-bold text-ink-2">تفاوت با واژه‌های نزدیک: </span>
              {term.contrast}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

function DeepPerspectives({
  perspectives,
  sourceNumbers,
}: {
  perspectives: HorizonDeepPerspective[]
  sourceNumbers: Map<string, number>
}) {
  return (
    <section id="horizon-deep-perspectives" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">دیدگاه‌های پژوهشگران</h2>
      <p className="mt-1 text-xs text-muted">
        هر دیدگاه با استدلال، شواهد، نقد و ارجاع به منابع آمده است؛ هیچ‌کدام به‌عنوان نظر نهایی مقاله معرفی نمی‌شود.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {perspectives.map((perspective) => (
          <article key={perspective.name} className="glass rounded-lg p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-ink">{perspective.name}</h3>
              {perspective.label && (
                <span className="rounded-pill border border-gold-line bg-gold-wash px-2.5 py-0.5 text-2xs text-gold-strong">
                  {perspective.label}
                </span>
              )}
            </div>
            <dl className="mt-3 flex flex-col gap-2 text-sm leading-relaxed">
              <div>
                <dt className="text-xs font-bold text-accent-strong">استدلال</dt>
                <dd className="mt-0.5 text-ink-2">{perspective.argument}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-accent-strong">شواهد</dt>
                <dd className="mt-0.5 text-ink-2">{perspective.evidence}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-accent-strong">نقد</dt>
                <dd className="mt-0.5 text-ink-2">{perspective.criticism}</dd>
              </div>
            </dl>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-subtle">
              منابع:
              <SourceMarkers sourceIds={perspective.sourceIds} sourceNumbers={sourceNumbers} />
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

function DeepQuestions({ questions }: { questions: HorizonDeepQuestion[] }) {
  return (
    <section id="horizon-deep-questions" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">پرسش‌های پژوهشی باز</h2>
      <p className="mt-1 text-xs text-muted">
        این پرسش‌ها پاسخ قطعی ندارند و می‌توانند آغاز پژوهش‌های بعدی باشند.
      </p>
      <ol className="mt-4 flex flex-col gap-3">
        {questions.map((question, questionIndex) => (
          <li key={question.question} className="glass rounded-lg px-4 py-3.5">
            <div className="flex items-start gap-3">
              <span className="numeric mt-0.5 shrink-0 rounded-pill border border-accent/40 bg-accent-wash px-2 py-0.5 text-2xs font-bold text-accent-strong">
                {formatCount(questionIndex + 1)}
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-relaxed font-medium text-ink">
                  {question.question}
                </p>
                {question.note && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">{question.note}</p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function DeepGuidedReading({
  groups,
  sources,
  sourceNumbers,
}: {
  groups: HorizonDeepReadingGroup[]
  sources: HorizonDeepSource[]
  sourceNumbers: Map<string, number>
}) {
  const sourceById = new Map(sources.map((source) => [source.id, source]))
  return (
    <section id="horizon-deep-guided" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">مسیر مطالعهٔ پیشنهادی</h2>
      <p className="mt-1 text-xs text-muted">
        ترتیب پیشنهادی خواندن در سه گروهِ منابع اولیه، پژوهش‌های دانشگاهی و ثانویه، و منابع مرجع و مطالعات تکمیلی.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {groups.map((group) => (
          <article key={group.key} className="glass rounded-lg p-4 sm:p-5">
            <h3 className="text-base font-bold text-ink">{group.heading}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{group.note}</p>
            <ol className="mt-3 flex flex-col gap-2">
              {group.sourceIds.map((sourceId, index) => {
                const source = sourceById.get(sourceId)
                if (!source) return null
                return (
                  <li key={sourceId} className="flex items-start gap-2 text-sm leading-relaxed">
                    <span className="numeric mt-0.5 shrink-0 text-2xs font-bold text-accent-strong">
                      {formatCount(index + 1)}.
                    </span>
                    <a
                      href={`#horizon-deep-source-${sourceId}`}
                      className="text-ink-2 transition-colors hover:text-accent-strong"
                    >
                      <span className="font-medium">{source.title}</span>
                      <span className="text-subtle"> — {source.author} </span>
                      <span className="text-2xs text-subtle">
                        〔{formatCount(sourceNumbers.get(sourceId) ?? 0)}〕
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </article>
        ))}
      </div>
    </section>
  )
}

function DeepBibliography({
  sources,
  sourceNumbers,
  firstAnchor,
}: {
  sources: HorizonDeepSource[]
  sourceNumbers: Map<string, number>
  firstAnchor: Map<string, string>
}) {
  return (
    <section id="horizon-deep-bibliography" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">کتاب‌شناسی</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        شماره‌های درون متن به همین فهرست پیوند دارند. جای ارجاع در سطح کتاب، فصل یا آیه آمده است و از ذکر شمارهٔ صفحه‌ای که با اطمینان بررسی نشده پرهیز شده است.
      </p>
      <ol className="mt-4 flex flex-col gap-3">
        {sources.map((source, index) => (
          <li
            key={source.id}
            id={`horizon-deep-source-${source.id}`}
            className="glass scroll-mt-24 rounded-lg px-4 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="numeric text-xs font-bold text-accent-strong">
                〔{formatCount(index + 1)}〕
              </span>
              <span className="rounded-pill border border-line px-2 py-0.5 text-2xs text-subtle">
                {deepCategoryLabels[source.category]}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-ink">{source.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {source.author}
              {source.publication ? ` · ${source.publication}` : ''}
            </p>
            {source.locator && (
              <p className="mt-1 text-xs leading-relaxed text-muted">
                <span className="font-bold text-ink-2">جای ارجاع: </span>
                {source.locator}
              </p>
            )}
            <p className="mt-1.5 text-xs leading-relaxed text-ink-2">{source.note}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              {firstAnchor.has(source.id) && (
                <a
                  href={`#${firstAnchor.get(source.id)}`}
                  className="text-accent-strong transition-colors hover:text-gold-strong"
                >
                  بازگشت به نخستین ارجاع در متن
                </a>
              )}
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-accent-strong transition-colors hover:text-gold-strong"
                >
                  پیوند منبع
                  <ArrowLeft className="size-3" aria-hidden />
                </a>
              )}
              <span className="numeric text-2xs text-subtle">
                ارجاع {formatCount(sourceNumbers.get(source.id) ?? 0)}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function DeepLayer({
  layer: study,
  links,
  previous,
  next,
  layerQuery,
  onShowSummary,
}: {
  layer: HorizonDeepLayer
  links: RelatedLink[]
  previous?: HorizonArticle
  next?: HorizonArticle
  layerQuery: string
  onShowSummary: () => void
}) {
  const sourceNumbers = new Map(study.sources.map((source, index) => [source.id, index + 1]))
  const firstAnchor = new Map<string, string>()
  const collectFirst = (paragraphs: HorizonDeepParagraph[], anchor: string) => {
    for (const paragraph of paragraphs) {
      for (const match of paragraph.text.matchAll(/\{\{([a-z0-9-]+)\}\}/g)) {
        if (!firstAnchor.has(match[1])) firstAnchor.set(match[1], anchor)
      }
    }
  }
  study.sections.forEach((section, sectionIndex) => {
    collectFirst(section.paragraphs, `horizon-deep-section-${sectionIndex + 1}`)
  })
  collectFirst(study.criticalEvaluation, 'horizon-deep-critical')

  const renderParagraphs = (paragraphs: HorizonDeepParagraph[]) => (
    <div className="mt-3 flex flex-col gap-3">
      {paragraphs.map((paragraph, paragraphIndex) => (
        <p key={paragraphIndex}>
          <CitedText text={paragraph.text} sourceNumbers={sourceNumbers} />
        </p>
      ))}
    </div>
  )

  return (
    <>
      <div className="article-prose mt-8">
        <div className="glass rounded-xl border-accent/30 p-5 sm:p-6">
          <p className="text-2xs font-bold text-accent-strong">سؤال محوری پژوهش</p>
          <p className="mt-2 text-base leading-loose font-bold text-ink sm:text-lg">
            {study.centralQuestion}
          </p>
          <p className="mt-3 text-sm leading-loose text-muted">
            <span className="font-bold text-ink-2">دامنهٔ مطالعه: </span>
            {study.scope}
          </p>
        </div>
        <p className="mt-5 border-s-2 border-accent/50 ps-4 text-base leading-loose text-ink-2">
          {study.intro}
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
        {study.sections.map((section, sectionIndex) => (
          <section
            key={section.heading}
            id={`horizon-deep-section-${sectionIndex + 1}`}
            className="scroll-mt-24"
          >
            <h2 className="text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
            {renderParagraphs(section.paragraphs)}
          </section>
        ))}
      </div>

      <DeepTerms terms={study.terms} />

      <DeepPerspectives perspectives={study.perspectives} sourceNumbers={sourceNumbers} />

      <section id="horizon-deep-critical" className="article-prose mt-10 scroll-mt-24">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">ارزیابی انتقادی</h2>
        <p className="mt-1 text-xs text-muted">
          سنجش شواهد، محدودیت منابع، خطر زمان‌پریشی و موضع استدلالی این مقاله.
        </p>
        {renderParagraphs(study.criticalEvaluation)}
      </section>

      <DeepQuestions questions={study.questions} />

      <DeepGuidedReading
        groups={study.guidedReading}
        sources={study.sources}
        sourceNumbers={sourceNumbers}
      />

      <DeepBibliography
        sources={study.sources}
        sourceNumbers={sourceNumbers}
        firstAnchor={firstAnchor}
      />

      <CrossLinks links={links} />

      <ArticleNav previous={previous} next={next} layerQuery={layerQuery} />
    </>
  )
}
