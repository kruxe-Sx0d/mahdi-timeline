import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'

import { ArticleCard, articleCategoryLabels } from '../components/ArticleCard'
import { Container } from '../components/Container'
import { LearningPath } from '../components/LearningPath'
import { PageHeader } from '../components/PageHeader'
import { SectionHeading } from '../components/SectionHeading'
import { counts, sortedArticles } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { ArticleCategory } from '../types/content'
import { formatCount } from '../utils/dateUtils'

const groups: { category: ArticleCategory; description: string }[] = [
  {
    category: 'foundations',
    description:
      'شروع از صفر: مهدویت، امامت، غیبت، نیابت و انتظار، با زبان ساده و بدون نیاز به دانش پیشین.',
  },
  {
    category: 'background',
    description:
      'جهانی که این رویدادها در آن رخ دادند: خلافت عباسی، سامرا، قم، شبکه وکالت و بحران جانشینی.',
  },
  {
    category: 'scholarship',
    description:
      'برای خوانندگانی که می‌خواهند بدانند پژوهش دانشگاهی چگونه با روایت سنتی روبه‌رو می‌شود.',
  },
]

export function LearnPage() {
  useDocumentTitle('آشنایی با مهدویت')

  return (
    <>
      <PageHeader
        eyebrow="از اینجا شروع کنید"
        title="آشنایی با مهدویت"
        lead={
          <>
            اگر تازه شروع کرده‌اید، از مقاله <Link to="/learn/islam-to-twelver-shia" className="text-accent-strong underline-offset-4 hover:underline">«از اسلام تا تشیع دوازده‌امامی»</Link>{' '}
            آغاز کنید و سپس هفت گام را به‌ترتیب بخوانید. هر گام یک درس کوتاه است با اهداف مشخص، گاه‌شمار،
            نکته‌های کلیدی و منابع. در مجموع{' '}
            <span className="numeric text-ink-2">{formatCount(counts.articles)}</span> مقاله،{' '}
            <span className="numeric text-ink-2">{formatCount(counts.glossary)}</span> واژه و{' '}
            <span className="numeric text-ink-2">{formatCount(counts.facts)}</span> دانستنی در دسترس است.
          </>
        }
      >
        <div className="flex flex-wrap gap-2 text-xs text-muted">
          <span className="rounded-pill border border-line bg-surface-2/60 px-3 py-1">
            مقدماتی
          </span>
          <span className="rounded-pill border border-line bg-surface-2/60 px-3 py-1">متوسط</span>
          <span className="rounded-pill border border-line bg-surface-2/60 px-3 py-1">پیشرفته</span>
          <span className="px-1 py-1 text-subtle">مطالعه هر مقاله چند دقیقه زمان می‌برد.</span>
        </div>
      </PageHeader>

      <Container className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="مسیر یادگیری"
          title="هفت گام تا فهم تاریخ غیبت"
          description="یک دوره کوتاه و پیوسته: از جهان پس از پیامبر تا غیبت کبری. هر گام بر گام پیشین سوار می‌شود و با فهرست اهداف، گاه‌شمار و منابع همراه است."
        />
        <div className="mt-8">
          <LearningPath />
        </div>
      </Container>

      <Container className="pb-16">
        <div className="flex flex-col gap-14">
          {groups.map((group) => {
            const items = sortedArticles.filter((article) => article.category === group.category)
            if (items.length === 0) return null
            return (
              <section key={group.category} aria-labelledby={`articles-${group.category}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                  <div>
                    <h2
                      id={`articles-${group.category}`}
                      className="text-xl font-bold text-ink sm:text-2xl"
                    >
                      {articleCategoryLabels[group.category]}
                    </h2>
                    <p className="mt-1 max-w-3xl text-sm leading-loose text-muted">
                      {group.description}
                    </p>
                  </div>
                  <p className="numeric flex items-center gap-1.5 text-xs text-subtle">
                    <BookOpen className="size-3.5" aria-hidden />
                    {formatCount(items.length)} مقاله
                  </p>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </Container>
    </>
  )
}
