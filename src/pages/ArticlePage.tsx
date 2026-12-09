import { ArrowLeft, ArrowRight, Clock, Link2, Users } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { LevelBadge } from '../components/Badge'
import { articleCategoryLabels } from '../components/ArticleCard'
import { Container } from '../components/Container'
import { ContextFigure } from '../components/ContextFigure'
import { SourceList } from '../components/SourceList'
import { articleById, eventById, imageById, personById, termById } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'
import { articleReadingTime } from '../utils/readingTime'
import { NotFound } from './NotFound'

export function ArticlePage() {
  const { articleId } = useParams()
  const article = articleId ? articleById.get(articleId) : undefined
  useDocumentTitle(article?.title ?? 'مقاله پیدا نشد')

  if (!article) return <NotFound />

  const relatedEvents = article.relatedEvents
    .map((id) => eventById.get(id))
    .filter((event): event is NonNullable<typeof event> => Boolean(event))
  const relatedTerms = article.relatedTerms
    .map((id) => termById.get(id))
    .filter((term): term is NonNullable<typeof term> => Boolean(term))
  const relatedPeople = article.relatedPeople
    .map((id) => personById.get(id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person))
  const relatedArticles = article.relatedArticles
    .map((id) => articleById.get(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
  const heroImage = article.imageId ? imageById.get(article.imageId) : undefined

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <Link to="/" className="hover:text-accent-strong">
          خانه
        </Link>
        <span aria-hidden>/</span>
        <Link to="/learn" className="hover:text-accent-strong">
          آشنایی با مهدویت
        </Link>
        <span aria-hidden>/</span>
        <span className="text-muted">{article.title}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article>
          <header className="glass relative overflow-hidden rounded-xl px-6 py-8 sm:px-9 sm:py-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -end-16 size-64 rounded-full bg-accent/20 blur-3xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge level={article.level} />
                <span className="rounded-pill border border-line px-2.5 py-1 text-2xs text-muted">
                  {articleCategoryLabels[article.category]}
                </span>
                <span className="numeric inline-flex items-center gap-1 text-2xs text-subtle">
                  <Clock className="size-3" aria-hidden />
                  {formatCount(articleReadingTime(article))} دقیقه مطالعه
                </span>
              </div>
              <h1 className="mt-4 text-3xl leading-[1.35] font-bold text-ink sm:text-4xl">
                {article.title}
              </h1>
              {article.subtitle && (
                <p className="mt-2 text-sm text-accent-strong">{article.subtitle}</p>
              )}
              <p className="mt-5 border-s-2 border-accent/50 ps-4 text-base leading-loose text-ink-2">
                {article.introduction}
              </p>
            </div>
          </header>

          {heroImage && <ContextFigure image={heroImage} className="mt-6" />}

          <div className="article-prose mt-8 flex flex-col gap-9">
            {article.sections.map((section, index) => (
              <section key={section.heading} id={`section-${index + 1}`} className="scroll-mt-24">
                <h2 className="text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
                <div className="mt-3 flex flex-col gap-3">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {relatedTerms.length > 0 && (
            <section className="mt-10 border-t border-line pt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Link2 className="size-4 text-accent" aria-hidden />
                واژه‌های کلیدی این مقاله
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedTerms.map((term) => (
                  <Link
                    key={term.id}
                    to={`/glossary#term-${term.id}`}
                    className="glass rounded-pill px-3 py-1.5 text-xs text-ink-2 transition-colors hover:text-accent-strong"
                  >
                    {term.term}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {relatedPeople.length > 0 && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Users className="size-4 text-accent" aria-hidden />
                افراد مرتبط
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {relatedPeople.map((person) => (
                  <li
                    key={person.id}
                    className="glass rounded-pill px-3 py-1.5 text-xs text-ink-2"
                    title={person.role}
                  >
                    {person.name}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedEvents.length > 0 && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="text-lg font-bold text-ink">رویدادهای مرتبط در گاه‌شمار</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {relatedEvents.map((event) => (
                  <li key={event.id}>
                    <Link
                      to={`/timeline/${event.id}`}
                      className="glass group flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm text-ink-2 transition-colors hover:text-accent-strong"
                    >
                      <span>{event.title}</span>
                      <ArrowLeft
                        className="size-4 shrink-0 text-subtle transition-colors group-hover:text-accent-strong"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedArticles.length > 0 && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="text-lg font-bold text-ink">ادامه مطالعه</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {relatedArticles.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      to={`/learn/${entry.id}`}
                      className="group flex items-center justify-between gap-4 rounded-sm px-1 py-2 text-sm text-accent-strong hover:underline"
                    >
                      <span>{entry.title}</span>
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-lg font-bold text-ink">منابع این مقاله</h2>
            <p className="mt-1 text-xs text-muted">
              منابع زیر پایه اطلاعات تاریخی این مقاله هستند؛ جزئیات کتاب‌شناختی هر یک در بخش{' '}
              <Link to="/sources" className="text-accent-strong hover:underline">
                منابع
              </Link>{' '}
              آمده است.
            </p>
            <div className="mt-4">
              <SourceList sourceIds={article.sourceIds} />
            </div>
          </section>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <nav aria-label="فهرست بخش‌ها" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">در این مقاله</h2>
            <ol className="mt-3 flex flex-col gap-2">
              {article.sections.map((section, index) => (
                <li key={section.heading} className="text-xs leading-relaxed">
                  <a
                    href={`#section-${index + 1}`}
                    className="text-muted transition-colors hover:text-accent-strong"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <section className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">سطح و زمان</h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-subtle">سطح</dt>
                <dd>
                  <LevelBadge level={article.level} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-subtle">زمان مطالعه</dt>
                <dd className="numeric text-ink-2">
                  {formatCount(articleReadingTime(article))} دقیقه
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-subtle">منابع</dt>
                <dd className="numeric text-ink-2">
                  {formatCount(article.sourceIds.length)} منبع
                </dd>
              </div>
            </dl>
          </section>

          <section className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">از اینجا شروع کنید</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              اگر تازه شروع کرده‌اید، مسیر پیشنهادی هفت‌گامی، ترتیب مناسب مطالعه را نشان می‌دهد.
            </p>
            <Link
              to="/learn"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent-strong underline-offset-4 hover:underline"
            >
              دیدن مسیر یادگیری
              <ArrowLeft className="size-3.5" aria-hidden />
            </Link>
          </section>
        </aside>
      </div>
    </Container>
  )
}
