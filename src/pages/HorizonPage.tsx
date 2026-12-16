import { ArrowLeft, BookOpen, Clock, Compass } from 'lucide-react'
import { Link } from 'react-router'

import { Container } from '../components/Container'
import {
  axisVisuals,
  HorizonArticleCard,
  HorizonLabel,
} from '../components/HorizonCard'
import { PageHeader } from '../components/PageHeader'
import { SectionHeading } from '../components/SectionHeading'
import {
  horizonArticlesForAxis,
  horizonData,
  horizonWordCount,
  sortedHorizonArticles,
} from '../data/horizon'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'
import { horizonReadingTime } from '../utils/readingTime'

const axisOrdinals = ['محور یکم', 'محور دوم', 'محور سوم', 'محور چهارم']

const historyLinks = [
  { to: '/timeline', label: 'گاه‌شمار رویدادها' },
  { to: '/learn', label: 'آشنایی با مهدویت' },
  { to: '/learn/iran-shia', label: 'تاریخ تشیع در ایران' },
  { to: '/learn/mahdism-iran', label: 'تاریخ اندیشه مهدویت در ایران' },
]

export function HorizonPage() {
  useDocumentTitle(horizonData.title)

  const totalMinutes = sortedHorizonArticles.reduce(
    (sum, article) => sum + horizonReadingTime(article),
    0,
  )

  return (
    <>
      <PageHeader
        eyebrow={horizonData.label}
        title={horizonData.title}
        lead={
          <>
            <p className="text-base font-medium text-gold-strong">{horizonData.subtitle}</p>
            <p className="mt-3">{horizonData.introduction}</p>
            <p className="mt-4 border-s-2 border-gold/60 ps-4 text-ink-2">{horizonData.thesis}</p>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted">
          <HorizonLabel text={`${horizonData.label} · نگاه تحلیلی، نه گزارش تاریخی`} />
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(sortedHorizonArticles.length)}</span> مقاله کوتاه
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-4 text-accent" aria-hidden />
            <span className="numeric">{formatCount(horizonData.axes.length)}</span> محور
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-accent" aria-hidden />
            حدود <span className="numeric">{formatCount(totalMinutes)}</span> دقیقه مطالعه
          </span>
          <span className="numeric text-subtle">حدود {formatCount(horizonWordCount)} واژه</span>
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        {horizonData.axes.map((axis, index) => {
          const articles = horizonArticlesForAxis(axis.id)
          const visual = axisVisuals[axis.id]
          const Icon = visual.icon

          return (
            <section
              key={axis.id}
              aria-labelledby={`horizon-axis-${axis.id}`}
              className="relative overflow-hidden rounded-xl border border-line bg-page-deep/35 p-5 first:mt-0 mt-8 sm:p-7"
            >
              <span aria-hidden className={`absolute inset-x-0 top-0 h-0.5 ${visual.bar}`} />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                <span
                  aria-hidden
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full border ${visual.iconWrap}`}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className={`text-2xs font-medium tracking-[0.16em] uppercase ${visual.badge.split(' ').find((token) => token.startsWith('text-')) ?? ''}`}>
                    {axisOrdinals[index] ?? `محور ${formatCount(axis.order)}`}
                  </p>
                  <h2
                    id={`horizon-axis-${axis.id}`}
                    className="mt-1.5 text-xl leading-snug font-bold text-ink sm:text-2xl"
                  >
                    {axis.title}
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-loose text-muted">{axis.description}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {articles.map((article) => (
                  <HorizonArticleCard key={article.id} article={article} axis={axis} />
                ))}
              </div>
            </section>
          )
        })}
      </Container>

      <section className="border-y border-line/60 bg-page-deep/40 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="پرسش‌ها و اعتراض‌های رایج"
            title="پرسش‌هایی که منتظرشان هستیم"
            description="چهار ایراد رایج به این نگاه، و پاسخ کوتاه و روشن آن‌ها."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {horizonData.objections.map((objection) => (
              <article key={objection.question} className="glass rounded-lg p-5 sm:p-6">
                <h3 className="flex gap-2 text-base leading-snug font-bold text-ink">
                  <span aria-hidden className="text-gold">
                    ؟
                  </span>
                  <span>{objection.question}</span>
                </h3>
                <p className="mt-2.5 border-s-2 border-accent/40 ps-3 text-sm leading-loose text-muted">
                  {objection.answer}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <section className="glass rounded-xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink">این بخش تحلیلی است؛ تاریخ را از اینجا دنبال کنید</h2>
          <p className="mt-3 text-sm leading-loose text-muted">
            مقاله‌های «افق مهدوی» دیدگاه‌اند، نه گزارش رویدادها. برای دیدن داده‌های تاریخی، گاه‌شمار،
            نقشه و درس‌ها را ببینید؛ جاهایی که این مقاله‌ها به تاریخ تکیه می‌کنند، در پایان هر مقاله
            پیوند داده شده است.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {historyLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex items-center gap-1.5 text-sm text-accent-strong underline-offset-4 hover:underline"
              >
                {link.label}
                <ArrowLeft className="size-3.5" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </>
  )
}
