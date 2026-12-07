import { Link } from 'react-router'

import { counts } from '../data/index'
import { formatCount } from '../utils/dateUtils'
import { Container } from './Container'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-page-deep">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-base font-bold text-ink">گاه‌شمار مهدویت</p>
          <p className="mt-1 numeric font-latin text-2xs tracking-[0.2em] text-subtle uppercase">
            Mahdi Timeline
          </p>
          <p className="mt-4 max-w-sm text-sm leading-loose text-muted">
            آرشیوی تاریخی و آموزشی از تطور مهدویت در تشیع دوازده‌امامی؛ با تفکیک روایت سنتی، گزارش
            تاریخی و تفسیر پژوهشی.
          </p>
        </div>

        <nav aria-label="پیوندهای پانوشت">
          <h2 className="text-sm font-semibold text-ink">بخش‌ها</h2>
          <ul className="mt-3 flex flex-col gap-1">
            {[
              { to: '/timeline', label: 'گاه‌شمار رویدادها' },
              { to: '/sources', label: 'کتاب‌شناسی و منابع' },
              { to: '/about', label: 'روش پژوهش' },
            ].map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-gold-bright"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-ink">وضعیت منابع</h2>
          <dl className="mt-3 space-y-1.5 text-sm text-muted">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-1.5">
              <dt>منابع بازبینی‌شده</dt>
              <dd className="numeric text-verified">{formatCount(counts.verifiedSources)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-1.5">
              <dt>منابع نیازمند بازبینی</dt>
              <dd className="numeric text-unverified">{formatCount(counts.unverifiedSources)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt>رویدادهای مستند</dt>
              <dd className="numeric text-ink-2">{formatCount(counts.events)}</dd>
            </div>
          </dl>
        </div>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-line py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          گاه‌شمار مهدویت، پروژه‌ای مستقل برای پژوهش تاریخی است؛ متن فارسی این پروژه بازنویسی شده و
          نقل طولانی از منابع ندارد.
        </p>
        <p className="numeric">۱۴۰۵ / 2026</p>
      </Container>
    </footer>
  )
}
