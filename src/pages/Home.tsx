import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, Layers, Users } from 'lucide-react'
import { Link } from 'react-router'

import { Container } from '../components/Container'
import { EventCard } from '../components/EventCard'
import { SectionHeading } from '../components/SectionHeading'
import { chronologicallySortedEvents, counts, sortedPeriods } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

const featured = chronologicallySortedEvents.filter((event) => event.featured).slice(0, 3)

const stats = [
  { label: 'رویداد مستند', value: counts.events, icon: CalendarDays },
  { label: 'شخصیت تاریخی', value: counts.people, icon: Users },
  { label: 'منبع کتاب‌شناختی', value: counts.sources, icon: BookOpen },
  { label: 'دوره تاریخی', value: counts.periods, icon: Layers },
]

const methods = [
  {
    title: 'تفکیک روایت از تحلیل',
    body: 'هر رویداد علاوه بر متن، دو ارزیابی جداگانه دارد: اعتبار تاریخ (دقت و اختلاف در سال‌بندی) و اعتبار تاریخی رویداد (میزان استناد در منابع). این دو یکسان نیستند.',
  },
  {
    title: 'منابع قابل پیگیری',
    body: 'برای هر رویداد، منبع یا منابع پشتیبان فهرست می‌شود. منابعی که متنشان در این پژوهش مقابله نشده، با نشان «نیازمند بازبینی» مشخص می‌شوند.',
  },
  {
    title: 'اجتناب از قطعیت ساختگی',
    body: 'آن‌جا که منابع اختلاف دارند، گزارش‌های متفاوت کنار هم آمده و به منبع خود نسبت داده شده‌اند؛ نه اینکه یک روایت به‌عنوان واقعیت قطعی ارائه شود.',
  },
]

export function Home() {
  useDocumentTitle()

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="archive-glow pointer-events-none absolute inset-0" aria-hidden />
        <div className="paper-grid pointer-events-none absolute inset-0" aria-hidden />
        <Container className="relative py-16 sm:py-24">
          <p className="text-xs font-medium tracking-[0.18em] text-gold-bright uppercase">
            آرشیو تاریخی · تشیع دوازده‌امامی
          </p>
          <h1 className="mt-5 max-w-3xl text-display leading-[1.3] font-bold text-ink">
            گاه‌شمار <span className="text-gold-bright">مهدویت</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-loose text-ink-2 sm:text-lg">
            روایتی گام‌به‌گام از شکل‌گیری باور مهدی و غیبت در تشیع دوازده‌امامی؛ از نخستین کاربردهای
            سیاسی لقب «مهدی» در سده نخست، تا امامت کوتاه حسن عسکری، غیبت صغری و چهار نایب، و در
            پایان، تدوین کلام امامیه در سده‌های چهارم و پنجم.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/timeline"
              className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-3 text-sm font-medium text-page transition-colors hover:bg-gold-bright"
            >
              ورود به گاه‌شمار
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-sm border border-line px-5 py-3 text-sm text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
            >
              روش پژوهش
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 sm:grid-cols-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <dt className="flex items-center gap-2 text-xs text-muted">
                  <Icon className="size-4 text-gold" aria-hidden />
                  {label}
                </dt>
                <dd className="numeric mt-2 text-3xl font-bold text-ink">{formatCount(value)}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="py-16">
        <SectionHeading
          eyebrow="ساختار آرشیو"
          title="چهار دوره، یک پیوستار تاریخی"
          description="رویدادها در چهار دوره سازمان یافته‌اند. هر دوره با یک پرسش تاریخی مرکزی آغاز می‌شود و در پایان به دوره بعد می‌رسد."
          actions={
            <Link
              to="/timeline"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm text-gold-bright underline-offset-4 hover:underline"
            >
              همه رویدادها
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          }
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {sortedPeriods.map((period) => {
            const periodEvents = chronologicallySortedEvents.filter((event) => event.period === period.id)
            return (
              <Link
                key={period.id}
                to={`/timeline?period=${period.id}`}
                className="group flex flex-col rounded-lg border border-line bg-surface p-6 shadow-card transition-colors hover:border-line-strong hover:bg-surface-2"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="numeric flex size-8 shrink-0 items-center justify-center rounded-full border border-gold text-xs text-gold-bright">
                    {formatCount(period.order)}
                  </span>
                  <span className="numeric text-xs text-subtle">{formatCount(periodEvents.length)} رویداد</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink transition-colors group-hover:text-gold-bright">
                  {period.title}
                </h3>
                <p className="mt-1 font-latin text-2xs text-subtle" dir="ltr">
                  {period.englishTitle}
                </p>
                <p className="numeric mt-3 text-xs text-gold-bright">
                  {period.hijriRange} / {period.gregorianRange}
                </p>
                <p className="mt-3 text-sm leading-loose text-muted">{period.summary}</p>
              </Link>
            )
          })}
        </div>
      </Container>

      <section className="border-y border-line bg-page-deep py-16">
        <Container>
          <SectionHeading
            eyebrow="رویدادهای شاخص"
            title="نقاط عطف روایت"
            description="رویدادهایی که بیشترین اثر را بر شکل‌گیری و تثبیت آموزه مهدویت داشتند."
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {featured.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <SectionHeading eyebrow="روش و محدودیت‌ها" title="چگونه این آرشیو ساخته شده است" />
            <div className="mt-6 rounded-lg border border-line bg-surface p-5">
              <p className="text-sm leading-loose text-muted">
                در این پروژه{' '}
                <span className="numeric text-ink">{formatCount(counts.sources)}</span> منبع ثبت شده
                است: <span className="numeric text-verified">{formatCount(counts.verifiedSources)}</span>{' '}
                منبع در این پژوهش بازبینی شده و{' '}
                <span className="numeric text-unverified">{formatCount(counts.unverifiedSources)}</span>{' '}
                منبع، تنها از راه اطلاعات کتاب‌شناختی شناسایی شده و نشان «نیازمند بازبینی» دارد.
              </p>
              <p className="mt-3 text-sm leading-loose text-muted">
                این آرشیو ادعای کامل بودن ندارد؛ رویدادها بر پایه اهمیت تاریخی برای موضوع مهدویت
                انتخاب شده‌اند، نه برای پوشش کامل تاریخ اسلام.
              </p>
              <Link
                to="/sources"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-gold-bright underline-offset-4 hover:underline"
              >
                دیدن کتاب‌شناسی
                <ArrowLeft className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-1">
            {methods.map((method) => (
              <div key={method.title} className="rounded-lg border border-line bg-surface p-5">
                <h3 className="text-base font-bold text-ink">{method.title}</h3>
                <p className="mt-2 text-sm leading-loose text-muted">{method.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </>
  )
}
