import { Link } from 'react-router'

import { counts } from '../data/index'
import { formatCount } from '../utils/dateUtils'
import { Container } from './Container'

const sections = [
  { to: '/learn', label: 'آشنایی با مهدویت' },
  { to: '/learn/iran-shia', label: 'تاریخ تشیع در ایران' },
  { to: '/learn/mahdism-iran', label: 'تاریخ اندیشه مهدویت در ایران' },
  { to: '/horizon', label: 'افق مهدوی (تحلیلی)' },
  { to: '/timeline', label: 'گاه‌شمار رویدادها' },
  { to: '/facts', label: 'دانستنی‌های تاریخی' },
  { to: '/glossary', label: 'واژه‌نامه' },
  { to: '/sources', label: 'کتاب‌شناسی و منابع' },
  { to: '/about', label: 'روش پژوهش' },
]

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-gold-line/40 bg-page-deep/60">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <figure className="arch-frame relative m-0 hidden aspect-[3/4] lg:block">
          <img
            src="/images/jamkaran-mosque.jpg"
            alt="گنبد فیروزه‌ای و دو گلدسته مسجد جمکران در قم، پس از باران با انعکاس بر سنگ‌فرش صحن"
            className="absolute inset-0 size-full object-cover"
            loading="lazy"
          />
          <span aria-hidden className="arch-ring" />
          <figcaption className="absolute inset-x-0 bottom-0 z-10 px-3 pb-3 text-[10px] leading-relaxed text-white/85">
            مسجد جمکران، قم
            <span className="mt-0.5 block font-latin text-white/55" dir="ltr">
              Photo: Fabien Dany · CC BY-SA 2.5
            </span>
          </figcaption>
        </figure>

        <div>
          <p className="text-base font-bold text-ink">گاه‌شمار مهدویت</p>
          <p className="numeric mt-1 font-latin text-2xs tracking-[0.2em] text-subtle uppercase">
            Mahdi Timeline
          </p>
          <p className="mt-4 max-w-sm text-sm leading-loose text-muted">
            یک آرشیو آموزشی از تاریخ مهدویت در تشیع دوازده‌امامی؛ از پیش‌زمینه‌های فکری سده نخست تا
            غیبت صغری، چهار نایب، و تثبیت کلام امامیه در سده پنجم قمری.
          </p>
        </div>

        <nav aria-label="پیوندهای پانوشت">
          <h2 className="text-sm font-semibold text-ink">بخش‌ها</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
            {sections.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-accent-strong"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-ink">در یک نگاه</h2>
          <dl className="mt-3 space-y-1.5 text-sm text-muted">
            <div className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-1.5">
              <dt>رویداد تاریخی</dt>
              <dd className="numeric text-ink-2">{formatCount(counts.events)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-1.5">
              <dt>مقاله آموزشی</dt>
              <dd className="numeric text-ink-2">{formatCount(counts.articles)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-1.5">
              <dt>واژه در واژه‌نامه</dt>
              <dd className="numeric text-ink-2">{formatCount(counts.glossary)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt>منبع کتاب‌شناختی</dt>
              <dd className="numeric text-ink-2">{formatCount(counts.sources)}</dd>
            </div>
          </dl>
        </div>
      </Container>

      <Container className="border-t border-line/60 py-4 text-center">
        <p className="text-xs tracking-wide text-gold">اللَّهُمَّ صَلِّ عَلَی مُحَمَّدٍ وَ آلِ مُحَمَّد</p>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-line/60 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          این مجموعه با تلاش و ذوق آقایان <span className="text-ink-2">محمدصادق صیامی</span>،{' '}
          <span className="text-ink-2">محمدمهدی عباس‌زاده</span> و خانم{' '}
          <span className="text-ink-2">آیلین زارع‌دوست</span> طراحی و ساخته شده است؛ با آرزوی بهره‌مندی و
          دعای خیر.
        </p>
        <p className="numeric">۱۴۰۵ / 2026</p>
      </Container>
    </footer>
  )
}
