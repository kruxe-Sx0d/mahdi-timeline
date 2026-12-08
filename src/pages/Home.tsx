import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, GraduationCap, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router'

import { ArticleCard } from '../components/ArticleCard'
import { Container } from '../components/Container'
import { EventCard } from '../components/EventCard'
import { FactCard } from '../components/FactCard'
import { LearningPath } from '../components/LearningPath'
import { Ornament } from '../components/Ornament'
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

/** Photographs of the places in this archive, all free-licensed and attributed. */
const gallery = [
  {
    src: '/images/askari-shrine.jpg',
    alt: 'گنبد و گلدسته‌های حرم امام هادی و امام حسن عسکری در سامرا',
    title: 'حرم عسکریین، سامرا',
    caption: 'زیارتگاه امام هادی و امام حسن عسکری؛ شهری که غیبت صغری در آن آغاز شد.',
    credit: 'Toushiro',
    license: 'Public domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Al_Askari_Mosque.jpg',
  },
  {
    src: '/images/samarra-malwiya.jpg',
    alt: 'مناره مارپیچی مالویه در سامرا',
    title: 'مناره مالویه، سامرا',
    caption: 'مناره مسجد جامع سامرا، یادگار معماری دوره عباسی در شهری که پایتخت موقت شد.',
    credit: 'David Stanley',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Malwiya_Minaret_(30553349415).jpg',
  },
  {
    src: '/images/kadhimiya.jpg',
    alt: 'حرم کاظمین در بغداد',
    title: 'حرم کاظمین، بغداد',
    caption: 'آرامگاه امام موسی کاظم و امام جواد در محله کاظمیه؛ زیارتگاهی که شیعیان و سنیان گرامی می‌داشتند.',
    credit: 'سید محمود جوادی',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kadhimiya,_Baghdad,_Iraq_-_panoramio_(7).jpg',
  },
  {
    src: '/images/qom-shrine.jpg',
    alt: 'ایوان حرم حضرت معصومه در قم',
    title: 'حرم حضرت معصومه، قم',
    caption: 'قم از سده سوم کانون حدیث امامیه بود و نایبان با عالمان آن مکاتبه داشتند.',
    credit: 'Diego Delso',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Santuario_de_F%C3%A1tima_bint_Musa,_Qom,_Ir%C3%A1n,_2016-09-19,_DD_14.jpg',
  },
  {
    src: '/images/najaf-1932.jpg',
    alt: 'حرم امام علی در نجف در عکسی از سال ۱۹۳۲',
    title: 'نجف، ۱۹۳۲',
    caption: 'حرم امام علی در نجف، از مجموعه عکس‌های ماتسون در کتابخانه کنگره آمریکا.',
    credit: 'Library of Congress',
    license: 'Public domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Najaf-Iraq_1932.jpg',
  },
  {
    src: '/images/najaf-2023.jpg',
    alt: 'گنبد و گلدسته‌های حرم امام علی در نجف',
    title: 'حرم امام علی، نجف',
    caption: 'کوفه و نجف کانون نخستین جنبش‌های علوی و شیعی بودند؛ زمینه‌ای که آموزه مهدویت در آن بالید.',
    credit: 'Goudarz.memar',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shrine_of_Imam_Ali_Najaf_August_2023.jpg',
  },
]

export function Home() {
  useDocumentTitle()

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="aurora pointer-events-none absolute inset-0" />
        <div aria-hidden className="pattern pointer-events-none absolute inset-0" />
        <Container className="relative py-10 sm:py-16">
          <div className="grid items-stretch gap-6 lg:grid-cols-[1.12fr_0.88fr]">
            <div className="glass relative overflow-hidden rounded-xl px-6 py-10 sm:px-10 sm:py-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-32 -end-24 size-96 rounded-full bg-accent/20 blur-3xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-40 -start-20 size-96 rounded-full bg-gold/10 blur-3xl"
              />
              <div className="relative">
                <p className="flex items-center gap-3 text-2xs font-medium tracking-[0.2em] text-gold uppercase">
                  <span aria-hidden className="h-px w-8 bg-gold/60" />
                  آرشیو آموزشی · تاریخ مهدویت در تشیع
                </p>
                <h1 className="mt-5 max-w-3xl text-display leading-[1.3] font-bold text-ink">
                  گاه‌شمار <span className="text-gold-gradient">مهدویت</span>
                </h1>
                <p className="mt-6 max-w-2xl text-base leading-loose text-ink-2 sm:text-lg">
                  داستان یک باور، از نخستین کاربردهای سیاسی لقب «مهدی» در سده نخست تا امامت حسن عسکری
                  علیه‌السلام، غیبت صغری و چهار نایب، و در پایان تثبیت کلام امامیه در سده پنجم قمری.
                  اینجا می‌توانید از ساده‌ترین پرسش‌ها شروع کنید و تا بحث‌های پژوهشی پیش بروید.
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
                    className="inline-flex items-center gap-2 rounded-pill border border-gold-line bg-surface-2/40 px-5 py-3 text-sm text-ink-2 transition-colors hover:border-gold hover:text-ink"
                  >
                    ورود به گاه‌شمار
                    <ArrowLeft className="size-4" aria-hidden />
                  </Link>
                  <Link
                    to="/sources"
                    className="inline-flex items-center gap-1.5 px-2 py-3 text-sm text-muted underline-offset-4 hover:text-gold hover:underline"
                  >
                    کتاب‌شناسی
                    <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>

                <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-gold-line/40 pt-8 sm:grid-cols-4">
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
              </div>
            </div>

            <figure className="arch-frame relative m-0 aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:min-h-full">
              <img
                src="/images/askari-shrine.jpg"
                alt="گنبد و گلدسته‌های حرم امام هادی و امام حسن عسکری در سامرا"
                className="absolute inset-0 size-full object-cover"
              />
              <span aria-hidden className="arch-ring" />
              <figcaption className="absolute inset-x-0 bottom-0 z-10 px-5 pb-5">
                <p className="text-sm font-medium text-white">حرم عسکریین، سامرا</p>
                <p className="mt-1 text-2xs leading-relaxed text-white/75">
                  زیارتگاه امام هادی و امام حسن عسکری علیهماالسلام
                </p>
                <p className="mt-2 font-latin text-2xs text-white/55" dir="ltr">
                  Photo: Toushiro · Public domain, Wikimedia Commons
                </p>
              </figcaption>
            </figure>
          </div>
        </Container>
      </section>

      <Container className="pt-12 sm:pt-16">
        <Ornament className="mx-auto max-w-2xl" />
      </Container>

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
                className="glass group flex flex-col rounded-lg p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-line"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="numeric flex size-9 shrink-0 items-center justify-center rounded-full border border-gold-line/70 bg-gold-wash text-xs text-gold-strong">
                    {formatCount(period.order)}
                  </span>
                  <span className="numeric text-xs text-subtle">
                    {formatCount(periodEvents.length)} رویداد
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink transition-colors group-hover:text-gold-strong">
                  {period.title}
                </h3>
                <p className="mt-1 font-latin text-2xs text-subtle" dir="ltr">
                  {period.englishTitle}
                </p>
                <p className="numeric mt-3 text-xs text-gold">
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
            eyebrow="نگارخانه"
            title="مکان‌های این تاریخ"
            description="عکس‌هایی از زیارتگاه‌ها و شهرهایی که رویدادهای این آرشیو در آن‌ها رخ دادند. همه تصاویر آزاد و با نام عکاس و مجوز آمده‌اند."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <figure key={item.src} className="glass overflow-hidden rounded-lg">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-4">
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.caption}</p>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 font-latin text-2xs text-gold underline-offset-2 hover:underline"
                    dir="ltr"
                  >
                    {item.credit} · {item.license}
                    <ArrowUpRight className="size-3" aria-hidden />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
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

      <Container className="pb-12 sm:pb-16">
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
