import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Link2 } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Container } from '../components/Container'
import { ContextFigure } from '../components/ContextFigure'
import { SourceList } from '../components/SourceList'
import { articleById, events, imageById, termById } from '../data/index'
import { iranShiaCourse, iranShiaLessonById, sortedIranShiaLessons } from '../data/iranShia'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { eventsForLesson } from '../utils/courseLinks'
import { formatCount } from '../utils/dateUtils'
import { NotFound } from './NotFound'

export function IranShiaLessonPage() {
  const { lessonId } = useParams()
  const lesson = lessonId ? iranShiaLessonById.get(lessonId) : undefined
  useDocumentTitle(lesson ? `${lesson.title} | ${iranShiaCourse.title}` : 'درس پیدا نشد')

  if (!lesson) return <NotFound />

  const index = sortedIranShiaLessons.findIndex((entry) => entry.id === lesson.id)
  const previous = index > 0 ? sortedIranShiaLessons[index - 1] : undefined
  const next =
    index >= 0 && index < sortedIranShiaLessons.length - 1
      ? sortedIranShiaLessons[index + 1]
      : undefined

  const terms = lesson.terms
    .map((id) => termById.get(id))
    .filter((term): term is NonNullable<typeof term> => Boolean(term))
  const articles = lesson.articles
    .map((id) => articleById.get(id))
    .filter((article): article is NonNullable<typeof article> => Boolean(article))
  // Derived from the event records: the events carry the only copy of the link.
  const relatedEvents = eventsForLesson(events, 'iran-shia', lesson.id)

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
        <Link to="/learn/iran-shia" className="hover:text-accent-strong">
          {iranShiaCourse.title}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-muted">درس {formatCount(lesson.order)}</span>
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
                <span className="numeric rounded-pill border border-accent/40 bg-accent-wash px-2.5 py-1 text-accent-strong">
                  درس {formatCount(lesson.order)} از {formatCount(sortedIranShiaLessons.length)}
                </span>
                <span className="numeric inline-flex items-center gap-1 text-subtle">
                  <Clock className="size-3" aria-hidden />
                  {formatCount(lesson.durationMinutes)} دقیقه
                </span>
              </div>
              <h1 className="mt-4 text-3xl leading-[1.35] font-bold text-ink sm:text-4xl">
                {lesson.title}
              </h1>
              <p className="mt-2 text-sm text-accent-strong">{lesson.subtitle}</p>
              <p className="numeric mt-3 text-xs text-subtle">{lesson.period}</p>
              <p className="mt-5 border-s-2 border-accent/50 ps-4 text-base leading-loose text-ink-2">
                {lesson.intro}
              </p>
            </div>
          </header>

          <section className="glass mt-6 rounded-xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-ink">در این درس چه یاد می‌گیرید؟</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {lesson.objectives.map((objective) => (
                <li key={objective} className="flex gap-2 text-sm leading-loose text-ink-2">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="article-prose mt-9 flex flex-col gap-9">
            {lesson.sections.map((section, sectionIndex) => (
              <section
                key={section.heading}
                id={`lesson-section-${sectionIndex + 1}`}
                className="scroll-mt-24"
              >
                <h2 className="text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
                <div className="mt-3 flex flex-col gap-3">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                </div>
                {section.imageId && imageById.get(section.imageId) && (
                  <ContextFigure image={imageById.get(section.imageId)!} className="mt-5" />
                )}
              </section>
            ))}
          </div>

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-lg font-bold text-ink">گاه‌شمار کوتاه این درس</h2>
            <ol className="mt-4 flex flex-col gap-3 border-s border-line ps-5">
              {lesson.chronology.map((entry) => (
                <li key={`${entry.date}-${entry.label}`} className="relative">
                  <span
                    aria-hidden
                    className="absolute -start-[25px] top-1.5 size-2 rounded-full bg-accent"
                  />
                  <p className="numeric text-xs text-accent-strong">{entry.date}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{entry.label}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="glass mt-8 rounded-xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-ink">آنچه باید به یاد بماند</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 ps-5">
              {lesson.takeaways.map((takeaway) => (
                <li key={takeaway} className="text-sm leading-loose text-ink-2">
                  {takeaway}
                </li>
              ))}
            </ul>
          </section>

          {terms.length > 0 && (
            <section className="mt-10 border-t border-line pt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Link2 className="size-4 text-accent" aria-hidden />
                واژه‌های کلیدی
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {terms.map((term) => (
                  <Link
                    key={term.id}
                    to={`/glossary#term-${term.id}`}
                    className="glass rounded-pill px-3 py-1.5 text-xs text-ink-2 transition-colors hover:text-accent-strong"
                    title={term.definition}
                  >
                    {term.term}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {relatedEvents.length > 0 && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="text-lg font-bold text-ink">رویدادهای مرتبط در گاه‌شمار</h2>
              <p className="mt-1 text-xs text-muted">
                این رویدادها در همین درس توضیح داده می‌شوند. برای دیدن متن کامل هر رویداد، روی آن
                بزنید.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {relatedEvents.map((event) => (
                  <li key={event.id}>
                    <Link
                      to={`/timeline/${event.id}`}
                      className="glass group flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm text-ink-2 transition-colors hover:text-accent-strong"
                    >
                      <span>{event.title}</span>
                      <ArrowLeft className="size-4 shrink-0 text-subtle" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {articles.length > 0 && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="text-lg font-bold text-ink">برای مطالعه بیشتر</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {articles.map((article) => (
                  <li key={article.id}>
                    <Link
                      to={`/learn/${article.id}`}
                      className="group flex items-center justify-between gap-4 rounded-sm px-1 py-2 text-sm text-accent-strong hover:underline"
                    >
                      <span>{article.title}</span>
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-lg font-bold text-ink">منابع این درس</h2>
            <p className="mt-1 text-xs text-muted">
              منابع زیر پایه اطلاعات تاریخی این درس هستند. جزئیات کتاب‌شناختی هر یک در بخش{' '}
              <Link to="/sources" className="text-accent-strong hover:underline">
                منابع
              </Link>{' '}
              آمده است.
            </p>
            <div className="mt-4">
              <SourceList sourceIds={lesson.sources} />
            </div>
          </section>

          <nav aria-label="درس‌های دیگر" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                to={`/learn/iran-shia/${previous.id}`}
                className="glass flex flex-col gap-1 rounded-lg p-4 text-sm transition-colors hover:text-accent-strong"
              >
                <span className="flex items-center gap-1 text-2xs text-subtle">
                  <ArrowRight className="size-3" aria-hidden /> درس پیشین
                </span>
                <span className="font-medium text-ink-2">{previous.title}</span>
              </Link>
            ) : (
              <span aria-hidden />
            )}
            {next && (
              <Link
                to={`/learn/iran-shia/${next.id}`}
                className="glass flex flex-col gap-1 rounded-lg p-4 text-sm transition-colors hover:text-accent-strong sm:text-end"
              >
                <span className="flex items-center gap-1 text-2xs text-subtle sm:justify-end">
                  درس بعدی <ArrowLeft className="size-3" aria-hidden />
                </span>
                <span className="font-medium text-ink-2">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <nav aria-label="فهرست این درس" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">در این درس</h2>
            <ol className="mt-3 flex flex-col gap-2">
              {lesson.sections.map((section, sectionIndex) => (
                <li key={section.heading} className="text-xs leading-relaxed">
                  <a
                    href={`#lesson-section-${sectionIndex + 1}`}
                    className="text-muted transition-colors hover:text-accent-strong"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <nav aria-label="فهرست درس‌های تاریخ تشیع در ایران" className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">درس‌های این دوره</h2>
            <ol className="mt-3 flex flex-col gap-2">
              {sortedIranShiaLessons.map((entry) => (
                <li key={entry.id} className="text-xs leading-relaxed">
                  <Link
                    to={`/learn/iran-shia/${entry.id}`}
                    aria-current={entry.id === lesson.id ? 'page' : undefined}
                    className={
                      entry.id === lesson.id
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
