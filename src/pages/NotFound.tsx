import { Link } from 'react-router'

import { Container } from '../components/Container'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('صفحه پیدا نشد')

  return (
    <Container size="md" className="py-24">
      <p className="numeric text-sm tracking-[0.2em] text-accent-strong">404</p>
      <h1 className="mt-3 text-3xl font-bold text-ink">این صفحه در آرشیو نیست</h1>
      <p className="mt-4 max-w-lg text-base leading-loose text-muted">
        نشانی واردشده به هیچ رویداد یا بخشی از این پروژه اشاره نمی‌کند. می‌توانید از گاه‌شمار شروع
        کنید یا به صفحه اصلی بازگردید.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/timeline"
          className="rounded-sm bg-accent px-5 py-2.5 text-sm font-medium text-page transition-colors hover:bg-accent-strong"
        >
          گاه‌شمار رویدادها
        </Link>
        <Link
          to="/"
          className="rounded-sm border border-line px-5 py-2.5 text-sm text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
        >
          صفحه اصلی
        </Link>
      </div>
    </Container>
  )
}
