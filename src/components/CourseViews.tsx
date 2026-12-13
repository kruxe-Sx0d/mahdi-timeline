import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Compass, Link2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { articleById, events, imageById, termById } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { Course, CourseId, CourseLesson } from '../types/course'
import { eventsForLesson } from '../utils/courseLinks'
import { formatCount } from '../utils/dateUtils'
import { Container } from './Container'
import { ContextFigure } from './ContextFigure'
import { PageHeader } from './PageHeader'
import { SectionHeading } from './SectionHeading'
import { SourceList } from './SourceList'

interface CourseLandingProps {
  course: Course
  lessons: CourseLesson[]
  wordCount: number
  /** Route prefix, e.g. `/learn/iran-shia`. */
  basePath: string
  eyebrow: string
  aboutTitle: string
  aboutExtra?: ReactNode
  lessonsTitle: string
  lessonsDescription: string
  methodTitle: string
  methodParagraphs: string[]
  methodExtra?: ReactNode
}

/** Landing page for a multi-lesson course. Shared by the C1 and C2 courses. */
export function CourseLandingView({
  course,
  lessons,
  wordCount,
  basePath,
  eyebrow,
  aboutTitle,
  aboutExtra,
  lessonsTitle,
  lessonsDescription,
  methodTitle,
  methodParagraphs,
  methodExtra,
}: CourseLandingProps) {
  useDocumentTitle(course.title)

  const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0)
  const sourceCount = new Set(lessons.flatMap((lesson) => lesson.sources)).size

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={course.title} lead={course.introduction}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(lessons.length)}</span> درس
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-accent" aria-hidden />
            حدود <span className="numeric">{formatCount(totalMinutes)}</span> دقیقه مطالعه
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(sourceCount)}</span> منبع
          </span>
          <span className="numeric text-subtle">حدود {formatCount(wordCount)} واژه</span>
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        <section className="glass rounded-xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink">{aboutTitle}</h2>
          <p className="mt-3 text-sm leading-loose text-ink-2">{course.scopeNote}</p>
          {aboutExtra && <div className="mt-3 text-sm leading-loose text-muted">{aboutExtra}</div>}
          <Link
            to="/learn"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent-strong underline-offset-4 hover:underline"
          >
            بازگشت به آشنایی با مهدویت
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
        </section>
      </Container>

      <Container className="pb-16">
        <SectionHeading eyebrow="درس‌ها" title={lessonsTitle} description={lessonsDescription} />

        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <Link
                to={`${basePath}/${lesson.id}`}
                className="glass group flex h-full flex-col rounded-xl p-5 transition-colors hover:border-accent/50 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="numeric rounded-pill border border-accent/40 bg-accent-wash px-2.5 py-1 text-2xs text-accent-strong">
                    درس {formatCount(lesson.order)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-2xs text-subtle">
                    <Clock className="size-3" aria-hidden />
                    {formatCount(lesson.durationMinutes)} دقیقه
                  </span>
                </div>
                <h3 className="mt-4 text-lg leading-snug font-bold text-ink group-hover:text-accent-strong">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 text-xs text-accent-strong">{lesson.subtitle}</p>
                <p className="numeric mt-3 text-2xs text-subtle">{lesson.period}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted group-hover:text-accent-strong">
                  خواندن درس
                  <ArrowLeft className="size-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <section className="mt-12 border-t border-line pt-8">
          <h2 className="text-lg font-bold text-ink">{methodTitle}</h2>
          <div className="mt-3 grid gap-4 text-sm leading-loose text-muted sm:grid-cols-2">
            {methodParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          {methodExtra && <div className="mt-3 text-sm leading-loose text-muted">{methodExtra}</div>}
        </section>
      </Container>
    </>
  )
}

interface CourseLessonProps {
  course: Course
  lesson: CourseLesson
  lessons: CourseLesson[]
  basePath: string
}

/** A single lesson page with table of contents, sources and previous/next links. */
export function CourseLessonView({ course, lesson, lessons, basePath }: CourseLessonProps) {
  useDocumentTitle(`${lesson.title} | ${course.title}`)

  const index = lessons.findIndex((entry) => entry.id === lesson.id)
  const previous = index > 0 ? lessons[index - 1] : undefined
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : undefined

  const terms = lesson.terms
    .map((id) => termById.get(id))
    .filter((term): term is NonNullable<typeof term> => Boolean(term))
  const articles = lesson.articles
    .map((id) => articleById.get(id))
    .filter((article): article is NonNullable<typeof article> => Boolean(article))
  // Derived from the event records: the events carry the only copy of the link.
  const relatedEvents = eventsForLesson(events, course.id as CourseId, lesson.id)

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
        <Link to={basePath} className="hover:text-accent-strong">
          {course.title}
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
                  درس {formatCount(lesson.order)} از {formatCount(lessons.length)}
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
                to={`${basePath}/${previous.id}`}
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
                to={`${basePath}/${next.id}`}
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

          <nav aria-label={`فهرست درس‌های ${course.title}`} className="glass rounded-lg p-5">
            <h2 className="text-sm font-bold text-ink">درس‌های این دوره</h2>
            <ol className="mt-3 flex flex-col gap-2">
              {lessons.map((entry) => (
                <li key={entry.id} className="text-xs leading-relaxed">
                  <Link
                    to={`${basePath}/${entry.id}`}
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
