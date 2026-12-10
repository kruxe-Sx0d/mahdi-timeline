import { ArrowLeft, BookOpen, Clock, Compass } from 'lucide-react'
import { Link } from 'react-router'

import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { SectionHeading } from '../components/SectionHeading'
import { iranShiaCourse, iranShiaWordCount, sortedIranShiaLessons } from '../data/iranShia'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

export function IranShiaPage() {
  useDocumentTitle(iranShiaCourse.title)

  const totalMinutes = sortedIranShiaLessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0)
  const sourceCount = new Set(sortedIranShiaLessons.flatMap((lesson) => lesson.sources)).size

  return (
    <>
      <PageHeader
        eyebrow="بخش تازه · تاریخ تشیع در ایران"
        title={iranShiaCourse.title}
        lead={iranShiaCourse.introduction}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(sortedIranShiaLessons.length)}</span> درس
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-accent" aria-hidden />
            حدود <span className="numeric">{formatCount(totalMinutes)}</span> دقیقه مطالعه
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(sourceCount)}</span> منبع
          </span>
          <span className="numeric text-subtle">
            حدود {formatCount(iranShiaWordCount)} واژه
          </span>
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        <section className="glass rounded-xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink">درباره نام، مرزها و شواهد</h2>
          <p className="mt-3 text-sm leading-loose text-ink-2">{iranShiaCourse.scopeNote}</p>
          <p className="mt-3 text-sm leading-loose text-muted">
            این دوره بخشی از پروژه گاه‌شمار مهدویت است، اما موضوع آن گسترده‌تر است: تاریخ تشیع در
            ایران، نه فقط تاریخ مهدویت. برای مطالعه تاریخ باور به امام دوازدهم و جریان‌های مهدوی،
            بخش «آشنایی با مهدویت» و گام‌های هفت‌گانه را ببینید.
          </p>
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
        <SectionHeading
          eyebrow="درس‌ها"
          title="ده درس به ترتیب زمان"
          description="هر درس یک دوره را با زمینه تاریخی، گاه‌شمار کوتاه، نکته‌های کلیدی و منابع جداگانه توضیح می‌دهد. خواندن به ترتیب پیشنهاد می‌شود، اما هر درس جداگانه هم قابل مطالعه است."
        />

        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {sortedIranShiaLessons.map((lesson) => (
            <li key={lesson.id}>
              <Link
                to={`/learn/iran-shia/${lesson.id}`}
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
          <h2 className="text-lg font-bold text-ink">روش این دوره</h2>
          <div className="mt-3 grid gap-4 text-sm leading-loose text-muted sm:grid-cols-2">
            <p>
              هر درس بر منابعی تکیه دارد که در همین نشست باز و خوانده شده‌اند: مدخل‌های دانشنامه
              ایرانیکا و بریتانیکا. ارجاع کتاب‌شناختی هر منبع در بخش{' '}
              <Link to="/sources" className="text-accent-strong hover:underline">
                منابع
              </Link>{' '}
              آمده است.
            </p>
            <p>
              جایی که منابع با هم اختلاف دارند، متن اختلاف را می‌گوید و یک روایت را قطعی نمی‌کند.
              جایی که شواهد کافی نیست، درس کوتاه‌تر است و دلیل آن توضیح داده می‌شود.
            </p>
          </div>
        </section>
      </Container>
    </>
  )
}
