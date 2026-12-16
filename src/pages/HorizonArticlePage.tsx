import { ArrowLeft, ArrowRight, Clock, Link2, Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Container } from '../components/Container'
import { HorizonLabel, axisVisuals } from '../components/HorizonCard'
import { articleById, eventById } from '../data/index'
import {
  horizonArticleById,
  horizonAxisById,
  horizonData,
  sortedHorizonArticles,
} from '../data/horizon'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { HorizonArticle } from '../types/horizon'
import { formatCount } from '../utils/dateUtils'
import { horizonReadingTime } from '../utils/readingTime'
import { NotFound } from './NotFound'

const courses = [iranShiaCourse, mahdismIranCourse]
const lessonBasePaths: Record<string, string> = {
  'iran-shia': '/learn/iran-shia',
  'mahdism-iran': '/learn/mahdism-iran',
}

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

  return <HorizonArticleView article={article} />
}

function HorizonArticleView({ article }: { article: HorizonArticle }) {
  useDocumentTitle(`${article.title} | ${horizonData.title}`)

  const axis = horizonAxisById.get(article.axis)
  if (!axis) return <NotFound />
  const visual = axisVisuals[axis.id]

  const index = sortedHorizonArticles.findIndex((entry) => entry.id === article.id)
  const previous = index > 0 ? sortedHorizonArticles[index - 1] : undefined
  const next =
    index >= 0 && index < sortedHorizonArticles.length - 1 ? sortedHorizonArticles[index + 1] : undefined
  const links = relatedLinks(article)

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
                <span className="numeric inline-flex items-center gap-1 text-subtle">
                  <Clock className="size-3" aria-hidden />
                  {formatCount(horizonReadingTime(article))} دقیقه مطالعه
                </span>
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

          <section className="glass mt-9 rounded-xl border-gold-line p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gold-strong">
              <Sparkles className="size-4" aria-hidden />
              ایدهٔ کلیدی
            </h2>
            <p className="mt-2.5 text-base leading-loose font-medium text-ink sm:text-lg">
              {article.keyIdea}
            </p>
          </section>

          <div className="article-prose mt-6">
            <p>{article.closing}</p>
          </div>

          <section className="mt-8 rounded-xl border border-accent/40 bg-accent-wash p-5 sm:p-6">
            <h2 className="text-sm font-bold text-accent-strong">بیندیشید</h2>
            <p className="mt-2.5 text-base leading-loose text-ink-2">{article.reflection}</p>
          </section>

          {links.length > 0 && (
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
          )}

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-lg font-bold text-ink">منابع و مطالعه بیشتر</h2>
            <p className="mt-1 text-xs text-muted">
              این آثار برای مطالعه بیشتر پیشنهاد شده‌اند و در نوشتن این مقاله از آن‌ها بهره گرفته شده
              است.
            </p>
            <ol className="mt-4 flex flex-col gap-3">
              {article.references.map((reference) => (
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

          <nav aria-label="مقاله‌های دیگر" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                to={`/horizon/${previous.id}`}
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
                to={`/horizon/${next.id}`}
                className="glass flex flex-col gap-1 rounded-lg p-4 text-sm transition-colors hover:text-accent-strong sm:text-end"
              >
                <span className="flex items-center gap-1 text-2xs text-subtle sm:justify-end">
                  مقاله بعدی <ArrowLeft className="size-3" aria-hidden />
                </span>
                <span className="font-medium text-ink-2">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <nav aria-label="فهرست این مقاله" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">در این مقاله</h2>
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
          </nav>

          <nav aria-label={`فهرست مقاله‌های ${horizonData.title}`} className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">{horizonData.label}</h2>
            <p className="mt-1 text-2xs text-subtle">{horizonData.title} · هشت مقاله</p>
            <ol className="mt-3 flex flex-col gap-2">
              {sortedHorizonArticles.map((entry) => (
                <li key={entry.id} className="text-xs leading-relaxed">
                  <Link
                    to={`/horizon/${entry.id}`}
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
