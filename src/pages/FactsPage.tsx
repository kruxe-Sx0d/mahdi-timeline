import { useSearchParams } from 'react-router'

import { Container } from '../components/Container'
import { FactCard } from '../components/FactCard'
import { PageHeader } from '../components/PageHeader'
import { counts, facts, sortedPeriods } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

export function FactsPage() {
  useDocumentTitle('دانستنی‌های تاریخی')
  const [searchParams, setSearchParams] = useSearchParams()
  const period = searchParams.get('period') ?? 'all'
  const visible = period === 'all' ? facts : facts.filter((fact) => fact.relatedPeriod === period)

  return (
    <>
      <PageHeader
        eyebrow="دانستنی‌های تاریخی"
        title="پاسخ‌های کوتاه به پرسش‌های رایج"
        lead={
          <>
            {formatCount(counts.facts)} یادداشت کوتاه درباره پرسش‌هایی که بیشتر پرسیده می‌شوند: از مدت
            غیبت صغری تا معنای توقیع و اهمیت سامرا. هر یادداشت به رویدادها و مقاله‌های مرتبط پیوند دارد.
          </>
        }
      />

      <Container className="py-10 sm:py-14">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-subtle">فیلتر دوره:</span>
          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className={`rounded-pill border px-3 py-1.5 text-xs transition-colors ${
              period === 'all'
                ? 'border-accent/50 bg-accent-wash text-accent-strong'
                : 'border-line text-muted hover:text-ink'
            }`}
          >
            همه
          </button>
          {sortedPeriods.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSearchParams({ period: item.id }, { replace: true })}
              className={`rounded-pill border px-3 py-1.5 text-xs transition-colors ${
                period === item.id
                  ? 'border-accent/50 bg-accent-wash text-accent-strong'
                  : 'border-line text-muted hover:text-ink'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 text-sm text-muted">برای این دوره یادداشتی ثبت نشده است.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((fact) => (
              <FactCard key={fact.id} fact={fact} />
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
