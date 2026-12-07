import { Link } from 'react-router'

import { counts } from '../data/index'
import { formatCount } from '../utils/dateUtils'
import { Container } from './Container'

const sections = [
  { to: '/learn', label: 'آشنایی با مهدویت' },
  { to: '/timeline', label: 'گاه‌شمار رویدادها' },
  { to: '/facts', label: 'دانستنی‌های تاریخی' },
  { to: '/glossary', label: 'واژه‌نامه' },
  { to: '/sources', label: 'کتاب‌شناسی و منابع' },
  { to: '/about', label: 'روش پژوهش' },
]

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-line/60 bg-page-deep/60">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3">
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

      <Container className="flex flex-col gap-2 border-t border-line/60 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          گاه‌شمار مهدویت یک پروژه مستقل پژوهشی و آموزشی است؛ متن‌های فارسی بازنویسی شده‌اند و نقل
          طولانی از منابع ندارند.
        </p>
        <p className="numeric">۱۴۰۵ / 2026</p>
      </Container>
    </footer>
  )
}
