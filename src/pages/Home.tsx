import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, GraduationCap, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router'

import { ArticleCard } from '../components/ArticleCard'
import { Container } from '../components/Container'
import { EventCard } from '../components/EventCard'
import { FactCard } from '../components/FactCard'
import { LearningPath } from '../components/LearningPath'
import { SectionHeading } from '../components/SectionHeading'
import {
  chronologicallySortedEvents,
  counts,
  facts,
  sortedArticles,
  sortedPeriods,
} from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

const featured = chronologicallySortedEvents.filter((event) => event.featured).slice(0, 3)
const beginnerArticles = sortedArticles.filter((article) => article.level === 'beginner').slice(0, 3)
const previewFacts = facts.slice(0, 3)

const stats = [
  { label: 'رویداد تاریخی', value: counts.events, icon: CalendarDays },
  { label: 'مقاله آموزشی', value: counts.articles, icon: BookOpen },
  { label: 'واژه در واژه‌نامه', value: counts.glossary, icon: Sparkles },
  { label: 'شخصیت تاریخی', value: counts.people, icon: Users },
]

const methods = [
  {
    title: 'روایت، تاریخ و تفسیر',
    body: 'هر رویداد جدا از باورهای پیرامونش روایت می‌شود. جایی که منابع چند گزارش متفاوت دارند، هر گزارش به منبع خود نسبت داده شده و در بخش «اختلاف منابع» آمده است.',
  },
  {
    title: 'دو ارزیابی جداگانه',
    body: '«اعتبار تاریخ» به دقت سال‌بندی می‌پردازد و «اعتبار تاریخی» به میزان استناد رویداد در منابع. یک رویداد می‌تواند هم‌زمان خوب مستند و در تاریخ‌گذاری مورد اختلاف باشد.',
  },
  {
    title: 'زبان ساده، عمق واقعی',
    body: 'مقاله‌های مقدماتی با زبان روشن شروع می‌شوند و به تدریج به بحث‌های کلامی و پژوهشی می‌رسند. هیچ مفهومی بدون توضیح رها نمی‌شود و هیچ ادعایی برای ساده‌سازی حذف نشده است.',
  },
]

export function Home() {
  useDocumentTitle()

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="aurora pointer-events-none absolute inset-0" />
        <div aria-hidden className="glass-grid pointer-events-none absolute inset-0" />
        <Container className="relative py-12 sm:py-20">
          <div className="glass relative overflow-hidden rounded-xl px-6 py-12 sm:px-12 sm:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-32 -end-24 size-96 rounded-full bg-accent/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-40 -start-20 size-96 rounded-full bg-accent/10 blur-3xl"
            />
            <div className="relative">
              <p className="text-xs font-medium tracking-[0.2em] text-accent-strong uppercase">
                آرشیو آموزشی · تاریخ مهدویت در تشیع
              </p>
              <h1 className="mt-5 max-w-3xl text-display leading-[1.3] font-bold text-ink">
                گاه‌شمار <span className="text-accent-strong">مهدویت</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-loose text-ink-2 sm:text-lg">
                داستان یک باور، از نخستین کاربردهای سیاسی لقب «مهدی» در سده نخست تا امامت حسن عسکری،
                غیبت صغری و چهار نایب، و در پایان تثبیت کلام امامیه در سده پنجم قمری. اینجا می‌توانید
                از ساده‌ترین پرسش‌ها شروع کنید و تا بحث‌های پژوهشی پیش بروید.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 rounded-pill bg-accent px-5 py-3 text-sm font-semibold text-page shadow-raise transition-colors hover:bg-accent-strong"
                >
                  <GraduationCap className="size-4" aria-hidden />
                  از اینجا شروع کنید
                </Link>
                <Link
                  to="/timeline"
                  className="inline-flex items-center gap-2 rounded-pill border border-line-strong/70 bg-surface-2/40 px-5 py-3 text-sm text-ink-2 transition-colors hover:border-accent/50 hover:text-ink"
                >
                  ورود به گاه‌شمار
                  <ArrowLeft className="size-4" aria-hidden />
                </Link>
                <Link
                  to="/sources"
                  className="inline-flex items-center gap-1.5 px-2 py-3 text-sm text-muted underline-offset-4 hover:text-accent-strong hover:underline"
                >
                  کتاب‌شناسی
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>

              <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line/70 pt-8 sm:grid-cols-4">
                {stats.map(({ label, value, icon: Icon }) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2 text-xs text-muted">
                      <Icon className="size-4 text-accent" aria-hidden />
                      {label}
                    </dt>
                    <dd className="numeric mt-2 text-3xl font-bold text-ink">{formatCount(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="مسیر پیشنهادی"
          title="از کجا شروع کنیم؟"
          description="اگر با موضوع آشنا نیستید، این هفت گام را به ترتیب بخوانید. هر گام چند دقیقه بیشتر وقت نمی‌گیرد و شما را به مرحله بعد می‌برد."
          actions={
            <Link
              to="/learn"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm text-accent-strong underline-offset-4 hover:underline"
            >
              همه مقاله‌ها
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          }
        />
        <div className="mt-8">
          <LearningPath compact />
        </div>
      </Container>

      <section className="border-y border-line/60 bg-page-deep/40 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="مقاله‌های تازه‌خواننده"
            title="برای شروع، این سه مقاله"
            description="مقاله‌های کوتاه و مقدماتی که پایه فهم بقیه سایت را می‌سازند."
            actions={
              <Link
                to="/learn"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm text-accent-strong underline-offset-4 hover:underline"
              >
                کتابخانه آموزشی
                <ArrowLeft className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {beginnerArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="ساختار آرشیو"
          title="چهار دوره، یک پیوستار"
          description="رویدادها در چهار دوره سازمان یافته‌اند تا بتوانید تحول یک آموزه را در بستر زمان دنبال کنید."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {sortedPeriods.map((period) => {
            const periodEvents = chronologicallySortedEvents.filter((event) => event.period === period.id)
            return (
              <Link
                key={period.id}
                to={`/timeline?period=${period.id}`}
                className="glass group flex flex-col rounded-lg p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="numeric flex size-9 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent-wash text-xs text-accent-strong">
                    {formatCount(period.order)}
                  </span>
                  <span className="numeric text-xs text-subtle">
                    {formatCount(periodEvents.length)} رویداد
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink transition-colors group-hover:text-accent-strong">
                  {period.title}
                </h3>
                <p className="mt-1 font-latin text-2xs text-subtle" dir="ltr">
                  {period.englishTitle}
                </p>
                <p className="numeric mt-3 text-xs text-accent-strong">
                  {period.hijriRange} / {period.gregorianRange}
                </p>
                <p className="mt-3 text-sm leading-loose text-muted">{period.summary}</p>
              </Link>
            )
          })}
        </div>
      </Container>

      <section className="border-y border-line/60 bg-page-deep/40 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="نقاط عطف"
            title="رویدادهای شاخص"
            description="رویدادهایی که بیشترین اثر را بر شکل‌گیری و تثبیت آموزه مهدویت داشتند."
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {featured.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="دانستنی‌های تاریخی"
          title="پاسخ‌های کوتاه"
          description="پرسش‌هایی که بیشتر پرسیده می‌شوند، با پاسخ کوتاه و ارجاع به رویدادهای مرتبط."
          actions={
            <Link
              to="/facts"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm text-accent-strong underline-offset-4 hover:underline"
            >
              همه دانستنی‌ها
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          }
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {previewFacts.map((fact) => (
            <FactCard key={fact.id} fact={fact} />
          ))}
        </div>
      </Container>

      <section className="border-t border-line/60 bg-page-deep/40 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="روش و محدودیت‌ها"
            title="این آرشیو چگونه ساخته شده است"
            description={`${formatCount(counts.sources)} منبع کتاب‌شناختی، ${formatCount(counts.events)} رویداد و ${formatCount(counts.articles)} مقاله؛ همه بر پایه داده‌های محلی و قابل بازبینی.`}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {methods.map((method) => (
              <div key={method.title} className="glass rounded-lg p-5">
                <h3 className="text-base font-bold text-ink">{method.title}</h3>
                <p className="mt-2 text-sm leading-loose text-muted">{method.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-loose text-muted">
            این آرشیو ادعای کامل بودن ندارد؛ رویدادها بر پایه اهمیت تاریخی برای موضوع مهدویت انتخاب
            شده‌اند. متن‌های فارسی بازنویسی شده‌اند و نقل طولانی از منابع ندارند.
          </p>
        </Container>
      </section>
    </>
  )
}
