import { Search, X } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { TermCard } from '../components/TermCard'
import { counts, sortedGlossary } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'
import { matchesQuery } from '../utils/searchUtils'

export function GlossaryPage() {
  useDocumentTitle('واژه‌نامه')
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''

  const visible = useMemo(() => {
    if (query.trim() === '') return sortedGlossary
    return sortedGlossary.filter((term) =>
      matchesQuery(
        [term.term, term.englishTerm ?? '', term.definition, term.historicalContext].join(' '),
        query,
      ),
    )
  }, [query])

  const updateQuery = (value: string) => {
    const params = new URLSearchParams()
    if (value.trim() !== '') params.set('q', value)
    setSearchParams(params, { replace: true })
  }

  return (
    <>
      <PageHeader
        eyebrow="واژه‌نامه"
        title="اصطلاحات تاریخ مهدویت"
        lead={
          <>
            {formatCount(counts.glossary)} اصطلاح پرکاربرد در تاریخ و کلام تشیع، با تعریفی ساده و توضیح
            اینکه چرا این واژه در تاریخ مهدویت اهمیت دارد. جست‌وجو در متن تعریف‌ها نیز انجام می‌شود.
          </>
        }
      />

      <Container className="py-10 sm:py-14">
        <div className="glass rounded-lg p-4 sm:p-5">
          <label htmlFor="glossary-search" className="mb-1.5 block text-2xs font-medium text-subtle">
            جست‌وجو در واژه‌نامه
          </label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
            />
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="مثلاً «توقیع» یا «نیابت»"
              autoComplete="off"
              className="h-11 w-full glass rounded-sm-2/70 ps-10 pe-9 text-sm text-ink placeholder:text-subtle"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => updateQuery('')}
                aria-label="پاک کردن جست‌وجو"
                className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-muted" aria-live="polite">
            <span className="numeric text-ink-2">{formatCount(visible.length)}</span> واژه از{' '}
            <span className="numeric">{formatCount(counts.glossary)}</span> واژه نمایش داده می‌شود.
          </p>
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 text-sm text-muted">
            واژه‌ای با این عبارت پیدا نشد. عبارت کوتاه‌تری امتحان کنید.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {visible.map((term) => (
              <TermCard key={term.id} term={term} />
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
